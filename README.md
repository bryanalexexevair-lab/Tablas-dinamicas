# ChatCenter Report Builder

Office Add-in para Excel que crea tablas dinámicas, gráficos nativos y segmentaciones directamente desde una tabla o rango del libro abierto.

## Estado

Prototipo inicial. La creación, actualización y persistencia de objetos se hace con Excel JavaScript API; no usa funciones personalizadas en las celdas. Los objetos guardados pertenecen al libro y siguen visibles al cerrar o desactivar el complemento. El comando **Actualizar reportes** queda en la cinta para refrescar las tablas dinámicas sin abrir el panel.

## Publicar como complemento personal

1. Sube el contenido de esta carpeta a un repositorio de GitHub.
2. En GitHub, activa **Settings → Pages** y publica desde la rama/carpeta que contiene `manifest.xml`.
3. En **Settings → Pages**, publica desde la rama principal y carpeta raíz. Espera a que GitHub Pages despliegue el sitio.
4. Abre `https://bryanalexexevair-lab.github.io/Tablas-dinamicas/taskpane.html`. Si aparece el panel, los archivos del complemento están alojados correctamente.
5. En Excel Online, ve a **Insertar → Complementos → Mis complementos → Cargar mi complemento** y selecciona el `manifest.xml` actualizado de este paquete.

El manifiesto ya está configurado para `bryanalexexevair-lab/Tablas-dinamicas`. Si renombras el repositorio, actualiza las URL del manifiesto y vuelve a cargarlo.

## Uso

1. Abre el libro en Excel Online y selecciona una tabla existente en **Fuente de datos**. Si todavía no hay una tabla, selecciona el rango completo con encabezados y registros y pulsa **Convertir selección en tabla**. Esta conversión modifica la fuente al crear una tabla de Excel; no crea una segunda tabla auxiliar.
2. Asigna campos a filas, columnas, valores y filtros. Elige agregación, tipo de gráfico y, opcionalmente, un campo para crear una segmentación.
3. Pulsa **Crear reporte**. Se crea una hoja nueva con una tabla dinámica y un gráfico nativo conectados a la fuente. La segmentación se conecta a la tabla dinámica.
4. Para actualizar después de cambiar los datos, usa **Actualizar reportes** en la cinta o el botón del panel. También puedes configurar la tabla dinámica para refrescar al abrir desde las opciones de Excel si la versión del host ofrece esa opción.

### Reporte por día

La fuente de diciembre usa una columna de fecha con hora. Una tabla dinámica agrupará marcas de fecha y hora distintas como elementos distintos. Para el reporte diario, agrega a la misma tabla fuente una columna de fecha sin hora (por ejemplo, `DIA` con `=INT([@[FECHA]])`) y usa esa columna en filas. Esto no requiere otra tabla base. El prototipo no agrega esa columna automáticamente para evitar modificar la fuente sin una elección explícita.

### Cambios de año

El complemento no busca hojas llamadas `CONSOLIDADO 2026` ni tiene el año codificado. Encuentra las tablas de origen del libro por sus nombres de tabla y crea hojas de reporte con un nombre libre. Renombrar la hoja de reporte no afecta el código del complemento; la fuente de cada tabla dinámica queda guardada en el libro.

## Límites conocidos

- Necesita una tabla/rango rectangular con encabezados no vacíos y únicos. Si hay encabezados vacíos o repetidos, corrígelos antes de crear la tabla fuente.
- Los PivotTables OLAP / Power Pivot no están soportados por la API usada.
- El refresco no ocurre en segundo plano: el usuario lo inicia con el botón de cinta/panel, o al abrir el libro si se configura esa opción en Excel.
- El gráfico es un gráfico nativo que usa el rango visible de la tabla dinámica. Excel Online puede variar el soporte de opciones de formato según la versión.
- Para validar con el libro CHATCENTER, primero guarda una copia del XLSX. La conversión de rango a tabla y la creación de reportes escriben en el libro activo.

## Desarrollo local

Sirve la carpeta desde HTTPS, o usa un túnel HTTPS durante desarrollo. Reemplaza las URLs del manifiesto por la URL del servidor y carga `manifest.xml` en Excel Online. Los archivos son estáticos y no requieren un backend ni guardar datos fuera del libro.

