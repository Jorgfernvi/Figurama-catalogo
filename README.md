# Figurama Studio · Catálogo

Catálogo web de figuras y piezas impresas en 3D, con pedidos por WhatsApp.

- `index.html`: el catálogo. Si la constante `API` tiene la URL `/exec` del script de Google, lee precios, stock y colores en vivo desde la hoja "Impresiones"; si está vacía, usa los datos incluidos en la página.
- `pedido.html`: hoja de pedido imprimible. Pega el mensaje de WhatsApp y presiona Imprimir.
- `Codigo.gs`: script de Google Apps Script (Extensiones → Apps Script en la hoja). Entrega el catálogo público y anota los pedidos en la pestaña "Pedidos Web".

## Reutilizar esta web para otra tienda

1. Crea un repositorio nuevo en GitHub y copia `index.html`, `pedido.html` y la carpeta `photos/` (con las fotos de esa tienda).
2. En `index.html`, edita el bloque **CONFIGURACIÓN DE LA TIENDA**: nombre, texto del pie, y qué categorías mostrar (`onlyCats`) u ocultar (`hideCats`, `hideWords`).
3. Cambia `WSP` (número de WhatsApp) y `API` (URL `/exec` del script) si la otra tienda usa otro número u otro Excel.
4. Activa GitHub Pages en Settings → Pages (main, / root).
