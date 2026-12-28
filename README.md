# ChatCenter Report Builder — archivos planos

Esta variante pone todos los archivos en la raíz para subirlos juntos desde el navegador de GitHub. No subas el ZIP dentro del repositorio; descomprímelo y selecciona todos estos archivos para cargarlos en la raíz.

## Subir y volver a cargar

1. En GitHub abre `bryanalexexevair-lab/Tablas-dinamicas` → **Add file → Upload files**.
2. Selecciona los archivos de esta carpeta en una sola carga, reemplazando los archivos con el mismo nombre. Deben quedar juntos en la raíz: `manifest.xml`, `taskpane.html`, `commands.html`, `taskpane.js`, `commands.js`, `taskpane.css`, `icon-16.png`, `icon-32.png`, `icon-80.png`, `index.html` y `README.md`.
3. Confirma el commit y espera el despliegue de GitHub Pages desde la rama principal y carpeta raíz.
4. Comprueba que carguen estas direcciones: `/taskpane.html`, `/icon-16.png`, `/icon-32.png` y `/icon-80.png` bajo `https://bryanalexexevair-lab.github.io/Tablas-dinamicas/`.
5. En Excel, carga este `manifest.xml` actualizado (versión 1.0.0.2). Si ya está instalado, quita la copia anterior y vuelve a cargar el manifiesto nuevo.

El manifiesto ahora apunta a íconos en la raíz. Las páginas HTML también cargan CSS y JavaScript desde la raíz. No necesita las carpetas `assets` ni `src`.

