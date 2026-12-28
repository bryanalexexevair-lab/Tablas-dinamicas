/* global Office, Excel */
"use strict";

const byId = (id) => document.getElementById(id);
let sources = [];

Office.onReady((info) => {
  if (info.host !== Office.HostType.Excel) {
    setStatus("Abre este complemento dentro de Excel.", true);
    return;
  }
  byId("reloadSources").addEventListener("click", loadSources);
  byId("makeTable").addEventListener("click", makeSourceTable);
  byId("source").addEventListener("change", loadFields);
  byId("createReport").addEventListener("click", createReport);
  byId("refresh").addEventListener("click", refreshPivots);
  loadSources();
});

function setStatus(message, isError = false) {
  const element = byId("status");
  element.textContent = message;
  element.className = isError ? "error" : "";
}

function setSourceInfo(message, isError = false) {
  const element = byId("sourceInfo");
  element.textContent = message;
  element.className = isError ? "source-info error" : "source-info";
}

function safeId(text) {
  return String(text || "").replace(/[^A-Za-z0-9_]/g, "_").replace(/^\d/, "_$&").slice(0, 220) || "Reporte";
}

async function loadSources() {
  setStatus("Leyendo tablas del libro…");
  try {
    sources = await Excel.run(async (context) => {
      const tables = context.workbook.tables;
      tables.load("items/name");
      await context.sync();
      const result = [];
      for (const table of tables.items) {
        table.load("name,showHeaders");
        table.getHeaderRowRange().load("values");
        table.worksheet.load("name");
        result.push({ table, name: table.name });
      }
      await context.sync();
      return result.map((item) => ({
        kind: "table",
        key: item.name,
        name: item.name,
        sheet: item.table.worksheet.name,
        headers: item.table.getHeaderRowRange().values[0].map((v) => String(v ?? "").trim())
      }));
    });
    const select = byId("source");
    select.replaceChildren();
    if (!sources.length) {
      select.add(new Option("No hay tablas. Selecciona y convierte un rango.", ""));
      setSourceInfo("El complemento usa la tabla original como fuente; no crea una tabla de resumen intermedia.");
      setStatus("Selecciona el rango de origen y pulsa “Convertir la selección en tabla fuente”.");
      clearFields();
      return;
    }
    for (const source of sources) {
      select.add(new Option(`${source.name} — ${source.sheet}`, source.key));
    }
    setSourceInfo(`${sources.length} tabla(s) encontrada(s). El nombre de la hoja del reporte no afecta la fuente.`);
    await loadFields();
    setStatus("");
  } catch (error) {
    setStatus(error.message || String(error), true);
  }
}

function clearFields() {
  for (const id of ["rows", "columns", "values", "filters", "slicer"]) byId(id).replaceChildren();
  byId("slicer").add(new Option("Sin segmentación", ""));
}

async function loadFields() {
  const selected = byId("source").value;
  const source = sources.find((item) => item.key === selected);
  clearFields();
  if (!source) return;
  for (const id of ["rows", "columns", "values", "filters"]) {
    for (const header of source.headers) byId(id).add(new Option(header, header));
  }
  byId("slicer").add(new Option("Sin segmentación", ""));
  for (const header of source.headers) byId("slicer").add(new Option(header, header));
  setSourceInfo(`Fuente directa: ${source.name} en “${source.sheet}”. ${source.headers.length} campos.`);
}

async function makeSourceTable() {
  setStatus("Convirtiendo la selección en tabla fuente…");
  try {
    const newSource = await Excel.run(async (context) => {
      const selected = context.workbook.getSelectedRange();
      selected.load("address,rowCount,columnCount");
      const selectedHeader = selected.getRow(0);
      selectedHeader.load("values");
      await context.sync();
      if (selected.rowCount < 2 || selected.columnCount < 1) throw new Error("Selecciona encabezados y al menos una fila de datos.");
      const headers = selectedHeader.values[0].slice(0, selected.columnCount).map((value) => String(value ?? "").trim());
      while (headers.length && !headers[headers.length - 1]) headers.pop();
      if (!headers.length) throw new Error("No encontré encabezados en la primera fila de la selección.");
      const seen = new Map();
      const normalized = headers.map((header, i) => {
        let name = header || `Campo_${i + 1}`;
        const count = seen.get(name.toLocaleLowerCase()) || 0;
        seen.set(name.toLocaleLowerCase(), count + 1);
        if (count) name = `${name}_${count + 1}`;
        return name;
      });
      const hasChanges = normalized.some((name, i) => name !== headers[i]);
      if (hasChanges) {
        const headerRange = selected.getRow(0).getCell(0, 0).getResizedRange(0, normalized.length - 1);
        headerRange.values = [normalized];
      }
      const tableRange = selected.getCell(0, 0).getResizedRange(selected.rowCount - 1, normalized.length - 1);
      const table = context.workbook.tables.add(tableRange, true);
      table.name = await uniqueTableName(context, "CC_Datos");
      table.load("name");
      await context.sync();
      return table.name;
    });
    setStatus(`Tabla fuente “${newSource}” creada. Encabezados vacíos o repetidos se hicieron únicos.`);
    await loadSources();
    byId("source").value = newSource;
    await loadFields();
  } catch (error) {
    setStatus(error.message || String(error), true);
  }
}

async function uniqueTableName(context, base) {
  const tables = context.workbook.tables;
  tables.load("items/name");
  await context.sync();
  const names = new Set(tables.items.map((table) => table.name.toLowerCase()));
  let candidate = base;
  let index = 2;
  while (names.has(candidate.toLowerCase())) candidate = `${base}_${index++}`;
  return candidate;
}

function selectedValues(id) {
  return Array.from(byId(id).selectedOptions).map((option) => option.value).filter(Boolean);
}

async function createReport() {
  const sourceName = byId("source").value;
  const rowFields = selectedValues("rows");
  const columnFields = selectedValues("columns");
  const valueFields = selectedValues("values");
  const filterFields = selectedValues("filters");
  const slicerField = byId("slicer").value;
  if (!sourceName) return setStatus("Elige una tabla fuente.", true);
  if (!rowFields.length && !columnFields.length) return setStatus("Agrega al menos un campo a Filas o Columnas.", true);
  if (!valueFields.length) return setStatus("Agrega al menos un campo a Valores.", true);
  const assigned = [...rowFields, ...columnFields, ...valueFields, ...filterFields];
  if (new Set(assigned).size !== assigned.length) return setStatus("Cada campo puede ocupar una sola zona de la tabla dinámica.", true);
  setStatus("Creando tabla dinámica y gráfico…");
  try {
    const reportName = await Excel.run(async (context) => {
      const source = context.workbook.tables.getItem(sourceName);
      const worksheets = context.workbook.worksheets;
      worksheets.load("items/name");
      await context.sync();
      const existing = new Set(worksheets.items.map((sheet) => sheet.name.toLowerCase()));
      let sheetName = "Reporte";
      let index = 2;
      while (existing.has(sheetName.toLowerCase())) sheetName = `Reporte ${index++}`;
      const sheet = worksheets.add(sheetName);
      sheet.showGridlines = false;
      const title = sheet.getRange("A1");
      title.values = [["Reporte dinámico"]];
      title.format.font.bold = true;
      title.format.font.size = 16;
      const pivotName = safeId(`CCPivot_${Date.now()}`);
      const pivot = sheet.pivotTables.add(pivotName, source, "A3");
      for (const field of rowFields) pivot.rowHierarchies.add(pivot.hierarchies.getItem(field));
      for (const field of columnFields) pivot.columnHierarchies.add(pivot.hierarchies.getItem(field));
      for (const field of filterFields) pivot.filterHierarchies.add(pivot.hierarchies.getItem(field));
      const aggregation = byId("aggregation").value;
      for (const field of valueFields) {
        const data = pivot.dataHierarchies.add(pivot.hierarchies.getItem(field));
        data.summarizeBy = aggregation;
      }
      if (slicerField) sheet.slicers.add(pivot, slicerField);
      pivot.refreshOnOpen = true;
      await context.sync();
      const pivotRange = pivot.getLayout().getRange();
      pivotRange.load("address");
      await context.sync();
      const chart = sheet.charts.add(byId("chartType").value, pivotRange, Excel.ChartSeriesBy.columns);
      chart.title.text = "Reporte dinámico";
      chart.name = safeId(`CCChart_${Date.now()}`);
      chart.setPosition("J3", "R20");
      chart.legend.position = "right";
      chart.title.visible = true;
      await context.sync();
      sheet.activate();
      return sheetName;
    });
    setStatus(`Listo: “${reportName}” contiene una tabla dinámica y un gráfico nativos. Usa la segmentación para filtrar.`);
  } catch (error) {
    setStatus(error.message || String(error), true);
  }
}

async function refreshPivots() {
  setStatus("Actualizando tablas dinámicas…");
  try {
    await Excel.run(async (context) => {
      context.workbook.pivotTables.refreshAll();
      await context.sync();
    });
    setStatus("Tablas dinámicas actualizadas.");
  } catch (error) {
    setStatus(error.message || String(error), true);
  }
}
