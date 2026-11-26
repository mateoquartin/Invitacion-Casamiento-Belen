/**
 * Recibe las confirmaciones de la invitación y las guarda en esta planilla.
 * Pegá este código en Extensiones → Apps Script de tu planilla de Google
 * y seguí los pasos de INSTRUCCIONES.md.
 */

const NOMBRE_HOJA = 'Confirmaciones';
const COLUMNAS = [
  'Fecha de envío',
  'Nombre y apellido',
  '¿Asiste?',
  'Acompañantes',
  'Nombres de acompañantes',
  'Total de personas',
  'Restricciones alimentarias',
  'Canción',
  'Mensaje',
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const p = (e && e.parameter) || {};
    const hoja = obtenerHoja_();
    const asiste = p.asiste === 'Sí' ? 'Sí' : 'No';
    const acompanantes = asiste === 'Sí' ? Math.max(0, Math.min(10, parseInt(p.cantidad_acompanantes, 10) || 0)) : 0;

    hoja.appendRow([
      new Date(),
      limpiar_(p.nombre, 120),
      asiste,
      acompanantes,
      limpiar_(p.acompanantes, 600),
      asiste === 'Sí' ? 1 + acompanantes : 0,
      limpiar_(p.restricciones, 300),
      limpiar_(p.cancion, 150),
      limpiar_(p.mensaje, 800),
    ]);

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Para comprobar en el navegador que la implementación responde.
function doGet() {
  return ContentService.createTextOutput('La planilla de confirmaciones está funcionando.');
}

function obtenerHoja_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(NOMBRE_HOJA);
  if (!hoja) hoja = libro.insertSheet(NOMBRE_HOJA);
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(COLUMNAS);
    hoja.setFrozenRows(1);
    hoja.getRange(1, 1, 1, COLUMNAS.length).setFontWeight('bold');
  }
  return hoja;
}

// Recorta el texto y evita que se interprete como fórmula (=, +, -, @).
function limpiar_(valor, maximo) {
  let t = String(valor || '').trim().slice(0, maximo);
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}
