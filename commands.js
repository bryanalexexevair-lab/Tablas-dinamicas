/* global Office, Excel */
"use strict";

Office.onReady(() => {
  Office.actions.associate("refreshReports", refreshReports);
});

async function refreshReports(event) {
  try {
    await Excel.run(async (context) => {
      context.workbook.pivotTables.refreshAll();
      await context.sync();
    });
  } catch (error) {
    console.error("No se pudieron actualizar las tablas dinámicas", error);
  } finally {
    event.completed();
  }
}
