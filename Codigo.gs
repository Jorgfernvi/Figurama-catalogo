/**
 * Figurama Studio · conexión entre el Excel "Impresiones" y la web.
 * Pegar en: Extensiones → Apps Script (desde la hoja "Impresiones").
 * Implementar → Nueva implementación → Tipo: Aplicación web
 *   Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario
 *
 * GET  → devuelve el catálogo público (sin costos ni márgenes).
 * POST → anota cada pedido de la web en la pestaña "Pedidos Web".
 */

const FIX = {"Muñeco de Nievo":"Muñeco de Nieve","Charizar":"Charizard","Mewtoo":"Mewtwo","Eeve":"Eevee","Duente":"Duende","celcular":"celular","cABAÑLA":"Cabaña","Charmander Pedido":"Charmander","gOKU":"Goku","bILLS":"Bills","pIKACHU LUFFY":"Pikachu Luffy","LLAVERO":"Llavero","LLaveros":"Llaveros","gATOS PERSONALIZADOS":"Gatos personalizados","8 COLGANTES PERSONALIZADOS":"8 colgantes personalizados","p chan":"P-chan","Posa Vasos":"Posavasos","Navideño":"navideño"};

function clean_(n) {
  n = String(n).trim();
  Object.keys(FIX).forEach(function (a) { n = n.split(a).join(FIX[a]); });
  n = n.replace(/\s+/g, " ");
  return n.charAt(0).toUpperCase() + n.slice(1);
}

function categ_(n) {
  var l = n.toLowerCase(), has = function (ks) { return ks.some(function (k) { return l.indexOf(k) >= 0; }); };
  if (has(["navid","noel","reno","grinch","nieve","gnom","natal","paneton","copos","esferas","arbol","cascanueces","sagrada","adornos","colgantes","corona","personalizado 1","casa con nombre","galleta","pinguino","trio"])) return "Navidad";
  if (has(["comedero","perro","gato","pata","mascota","perrito"]) && !has(["sudoku","dispensador"])) return "Mascotas";
  if (has(["llavero"])) return "Llaveros";
  if (has(["pokeball","pikachu","charmander","gengar","bulbasaur","raichu","lucario","oshawott","charizard","squirtle","hexadex","mewtwo","piccolo","goku","bills","dbz","luffy","gomu","blastoise","p-chan","hunter","snoopy","gary","patricio","funko","lizzy","mickey","bts","dota","yoshi","batman","rayquaza","freezer","eevee"])) return "Figuras y coleccionables";
  if (has(["porta mando","gta","reloj","clicker"])) return "Gamer";
  return "Hogar y regalos";
}

function rows_(ss, name) {
  var sh = ss.getSheetByName(name);
  return sh ? sh.getDataRange().getValues().slice(1) : [];
}
function num_(v) { return typeof v === "number" ? v : parseFloat(String(v || "").replace(",", ".")) || 0; }

function catalogo_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var cat = {}; rows_(ss, "Catalogo").forEach(function (r) { if (r[0] && r[1]) cat[r[0]] = r; });
  var stock = {}; rows_(ss, "Stock Figuras").forEach(function (r) { if (r[0]) stock[r[0]] = num_(r[3]); });
  var q = {};
  rows_(ss, "Cotizador").forEach(function (r) {
    if (!r[3] || r[22] === "" || r[22] === null || r[23] === "Ejemplo") return;
    q[r[3]] = { price: num_(r[22]), hours: num_(r[11]), post: num_(r[12]), arm: num_(r[13]) };
  });
  var items = [];
  Object.keys(q).forEach(function (sku) {
    var c = cat[sku]; if (!c) return;
    var name = clean_(c[1]), p = q[sku];
    var h = p.hours + (p.post + p.arm) / 60;
    var tipo = String(c[3] || "").toLowerCase();
    items.push({
      sku: sku, name: name, cat: categ_(name), price: p.price,
      days: Math.max(1, Math.ceil(h / 10)) + 1,
      stock: Math.round(stock[sku] || 0),
      cus: tipo === "personalizado" || /nombre|personaliz/i.test(name),
      note: String(c[17] || "")
    });
  });
  items.sort(function (a, b) { return a.sku < b.sku ? -1 : 1; });

  var cfg = {}; rows_(ss, "Configuracion").forEach(function (r) { if (r[0]) cfg[r[0]] = r[1]; });
  var low = num_(cfg["Stock bajo filamento"]) || 250, cols = {}, order = [];
  rows_(ss, "Filamentos").forEach(function (r) {
    if (!r[0] || (r[11] || "OK") !== "OK" || num_(r[8]) < low) return;
    var nm = (r[3] && String(r[3]).toLowerCase() !== String(r[2]).toLowerCase() && r[3] !== "Verde") ? r[3] : r[2];
    nm = String(nm).trim(); nm = nm.charAt(0).toUpperCase() + nm.slice(1);
    if (!cols[nm]) { cols[nm] = true; order.push(nm); }
  });
  return { items: items, colors: order.map(function (n) { return { n: n }; }),
           updated: Utilities.formatDate(new Date(), "America/Lima", "dd/MM/yyyy HH:mm") };
}

function doGet() {
  var cache = CacheService.getScriptCache(), hit = cache.get("cat");
  var body = hit || JSON.stringify(catalogo_());
  if (!hit) cache.put("cat", body, 300); // 5 minutos
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

var HEAD = ["Fecha","Pedido","Cliente","Celular","Entrega","Dirección","Distrito","Referencia","Lo necesita para","Productos","Total S/","Estado","Notas"];

function doPost(e) {
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName("Pedidos Web") || ss.insertSheet("Pedidos Web");
    if (sh.getLastRow() === 0) { sh.appendRow(HEAD); sh.setFrozenRows(1); sh.getRange(1, 1, 1, HEAD.length).setFontWeight("bold"); }
    var s = function (v, n) { return String(v || "").slice(0, n || 200).replace(/^[=+\-@]/, "'$&"); };
    var prods = (d.items || []).slice(0, 50).map(function (i) {
      return s(i.q, 4) + " x " + s(i.name, 80) + " (" + s(i.sku, 12) + ")" + (i.col ? " · " + s(i.col, 30) : "") + (i.txt ? ' · "' + s(i.txt, 40) + '"' : "");
    }).join("\n");
    sh.appendRow([new Date(), s(d.code, 30), s(d.name, 60), s(d.phone, 20), s(d.del, 20), s(d.addr, 120), s(d.dist, 40), s(d.ref, 100), s(d.date, 20), prods, num_(d.total), "Recibido", s(d.note, 300)]);
    return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
  } finally { lock.releaseLock(); }
}

/** Ejecuta esta función una vez desde el editor para dar permisos y probar. */
function probar() { Logger.log(JSON.stringify(catalogo_()).slice(0, 500)); }
