# Productos e iniciativas de la portada

Edita **data/productos.json** y ejecuta desde la raíz del sitio:

    node scripts/build-productos.mjs

El generador no necesita dependencias. Reemplaza los bloques entre los marcadores PRODUCTOS de index.html, incluidos la sección y el acceso de CheatCode1k del menú. Todos los textos, traducciones, estados, imágenes y ligas de esos bloques salen del archivo de datos.

Las imágenes son WebP de 960 x 600 px, guardadas en assets/productos/. Si cambias css/productos.css o js/productos.js, actualiza su parámetro ?v= en index.html.
