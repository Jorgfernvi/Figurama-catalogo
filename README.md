# Figurama Studio · Catálogo

Catálogo web de figuras y piezas impresas en 3D, con pedidos por WhatsApp.

- `index.html`: el catálogo. Si la constante `API` tiene la URL `/exec` del script de Google, lee precios, stock y colores en vivo desde la hoja "Impresiones"; si está vacía, usa los datos incluidos en la página.
- `pedido.html`: hoja de pedido imprimible. Pega el mensaje de WhatsApp y presiona Imprimir.
- `Codigo.gs`: script de Google Apps Script (Extensiones → Apps Script en la hoja). Entrega el catálogo público y anota los pedidos en la pestaña "Pedidos Web".
