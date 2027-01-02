# ChatCenter Report Builder — archivos planos

Esta variante pone todos los archivos en la raíz para subirlos juntos desde el navegador de GitHub. No subas el ZIP dentro del repositorio; descomprímelo y selecciona todos estos archivos para cargarlos en la raíz.

## Subir y volver a cargar

1. En GitHub abre `bryanalexexevair-lab/Tablas-dinamicas` → **Add file → Upload files**.
2. Selecciona los archivos de esta carpeta en una sola carga, reemplazando los archivos con el mismo nombre. Deben quedar juntos en la raíz: `manifest.xml`, `taskpane.html`, `commands.html`, `icon-16.png`, `icon-32.png`, `icon-80.png`, `index.html` y `README.md`.
3. Confirma el commit y espera el despliegue de GitHub Pages desde la rama principal y carpeta raíz.
4. Comprueba que carguen estas direcciones: `/taskpane.html`, `/icon-16.png`, `/icon-32.png` y `/icon-80.png` bajo `https://bryanalexexevair-lab.github.io/Tablas-dinamicas/`.
5. En Excel, carga este `manifest.xml` actualizado (versión 1.0.0.12). Si ya está instalado, quita la copia anterior y vuelve a cargar el manifiesto nuevo.

El manifiesto apunta a íconos en la raíz. El panel incluye su CSS y JavaScript dentro de `taskpane.html`; el comando de actualización incluye su código dentro de `commands.html`. Así no depende de archivos dentro de carpetas `assets` ni `src`.


## Fuente para la tabla dinámica

En el panel puedes elegir una tabla de Excel existente o indicar una hoja y un rango directo (por ejemplo A1:M19654). Al pulsar Usar rango de la hoja, el complemento lee los encabezados y crea una tabla dinámica nativa con ese rango como origen. No convierte el rango en una tabla normal ni escribe en la hoja fuente. También puedes usar Usar selección actual si Excel permite seleccionar las celdas. La tabla dinámica, gráfico y segmentación se crean en la misma hoja de origen por defecto; puedes elegir una hoja nueva desde el panel.




## Reporte por usuario y día

Selecciona como fuente la tabla base original y carga el rango si aún no está seleccionado. En la sección **Reporte con segmentación de usuario**, confirma `MES` como campo de día, `TIPO` como filtro de filas y `PRODUCTIVIDAD DIARIA` como valor. Selecciona las columnas cuyos encabezados son usuarios y conserva o cambia los nombres de salida `DIA`, `USUARIO` y `PRODUCTIVIDAD`. El botón **Crear reporte por usuario y día** prepara una fuente auxiliar oculta y crea un segundo reporte con segmentaciones nativas de día y usuario. Puedes colocarlo en la misma hoja de origen indicando una celda inicial vacía, o mandarlo a una hoja nueva. No reemplaza las tablas dinámicas anteriores. Para reflejar cambios posteriores en la tabla base, vuelve a crear el reporte.



## Actualización en otra computadora

El comando de actualización revisa el origen de cada tabla dinámica por separado. Omite las que guardan una ruta a un archivo externo y evita que una falla de esa ruta detenga los reportes locales. Para actualizar una tabla que depende de `C:\Users\...` en otra PC, vuelve a crearla desde una tabla que esté dentro del libro actual o vuelve a vincular el archivo fuente en Excel. Los reportes por usuario usan una fuente auxiliar local oculta.

## Reporte por día, mes y usuario

Selecciona la tabla base original. Usa `MES` como el campo del período, `TIPO` como tipo y deja `PRODUCTIVIDAD` como texto incluido. Selecciona las columnas de usuarios. El complemento crea una fuente local con las columnas `SECCION`, `PERIODO`, `USUARIO` y `PRODUCTIVIDAD`: separa datos diarios y mensuales, y calcula la sección anual sumando los meses por usuario. El reporte trae segmentaciones para sección, período y usuario.

Al pulsar **Actualizar tablas dinámicas ahora** se vuelve a leer la tabla base y se reconstruye la fuente auxiliar antes de actualizar las tablas dinámicas que no estén en hojas protegidas ni dependan de archivos externos. Para actualizar una tabla que Excel omite por protección, desprotege las hojas que contengan tablas dinámicas basadas en ese mismo origen y usa el botón del complemento.


El botón de actualización reconstruye las fuentes de usuario desde la tabla base y omite tablas dinámicas cuyo origen sea externo o que estén en hojas protegidas. Para actualizar una tabla que Excel bloquea por protección, desprotege todas las hojas que tengan tablas dinámicas con ese mismo origen y vuelve a usar el botón del complemento.

