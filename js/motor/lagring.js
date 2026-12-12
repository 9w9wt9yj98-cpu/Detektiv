// Sparar progression, poäng och pågående utredningar i localStorage.
const NYCKEL = 'detektiv:v1';
let data = null;

function tomt() { return { fall: {}, installningar: { autofyll: true, visatStyrhjalp: false, handledningKlar: false } }; }

export function las() {
  if (data) return data;
  try { data = JSON.parse(localStorage.getItem(NYCKEL)) || tomt(); } catch { data = tomt(); }
  data.fall ||= {}; data.installningar ||= tomt().installningar;
  return data;
}
export function spara() { try { localStorage.setItem(NYCKEL, JSON.stringify(las())); } catch (e) { console.warn('Kunde inte spara', e); } }

export function nyUtredning() {
  return { status: 'ny', fynd: [], material: [], slutsatser: {}, mek: {}, inspekterade: [], ledtradar: 0, fel: [], rutnat: {}, anteckningar: '', tid: 0, rum: null, position: null, resultat: null };
}
export function fallData(id) {
  const d = las();
  d.fall[id] ||= { ...nyUtredning(), basta: null };
  const f = d.fall[id];
  f.material ||= []; f.slutsatser ||= {}; f.mek ||= {}; f.fynd ||= []; f.inspekterade ||= []; f.fel ||= [];
  return f;
}
export function borjaOm(id) {
  const gammal = fallData(id);
  las().fall[id] = { ...nyUtredning(), basta: gammal.basta };
  spara();
  return las().fall[id];
}
export function installningar() { return las().installningar; }
export function nollstallAllt() { data = tomt(); spara(); }

const SPAR_PREFIX = 'DETEKTIV1:';

function kodaBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function avkodaBase64(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

function tolkaSparning(kod) {
  const text = String(kod ?? '').trim();
  if (!text) throw new Error('Klistra in en sparkod först.');
  let jsonStr;
  if (text.slice(0, SPAR_PREFIX.length).toUpperCase() === SPAR_PREFIX) {
    const ren = text.slice(SPAR_PREFIX.length).replace(/\s+/g, '');
    if (!ren) throw new Error('Sparkoden är ofullständig.');
    try { jsonStr = avkodaBase64(ren); } catch { throw new Error('Kunde inte läsa sparkoden. Kontrollera att hela koden kom med.'); }
  } else if (text.startsWith('{')) {
    jsonStr = text;
  } else {
    throw new Error('Sparkoden känns inte igen. Den ska börja med DETEKTIV1:.');
  }
  let obj;
  try { obj = JSON.parse(jsonStr); } catch { throw new Error('Kunde inte läsa sparkoden. Kontrollera att hela koden kom med.'); }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || !obj.fall || typeof obj.fall !== 'object' || Array.isArray(obj.fall)) {
    throw new Error('Sparkoden saknar giltig speldata.');
  }
  const nytt = tomt();
  for (const [id, v] of Object.entries(obj.fall)) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('Sparkoden har ogiltigt format.');
    nytt.fall[id] = { ...nyUtredning(), basta: null, ...v };
  }
  if (obj.installningar && typeof obj.installningar === 'object' && !Array.isArray(obj.installningar)) {
    nytt.installningar = { ...nytt.installningar, ...obj.installningar };
  }
  const varden = Object.values(nytt.fall);
  const antalFall = varden.filter((f) => f.status !== 'ny' || f.basta).length;
  const losta = varden.filter((f) => !!f.basta).length;
  const glas = varden.reduce((s, f) => s + (f.basta?.glas || 0), 0);
  return { nytt, sammanfattning: { antalFall, losta, glas } };
}

/** Returnerar en portabel textkod (DETEKTIV1:…) med alla sparade fall och inställningar. */
export function exporteraSparning() {
  const d = las();
  return SPAR_PREFIX + kodaBase64(JSON.stringify({ v: 1, fall: d.fall, installningar: d.installningar }));
}

/** Validerar en sparkod utan att ändra nuvarande lagring. Returnerar { antalFall, losta, glas }. */
export function granskaSparning(kod) {
  return tolkaSparning(kod).sammanfattning;
}

/** Läser in en sparkod och ersätter nuvarande lagring. Returnerar { antalFall, losta, glas }. */
export function importeraSparning(kod) {
  const { nytt, sammanfattning } = tolkaSparning(kod);
  data = nytt;
  spara();
  return sammanfattning;
}
