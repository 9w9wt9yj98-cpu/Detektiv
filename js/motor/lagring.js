// Sparar progression, poäng och pågående utredningar i localStorage.
const NYCKEL = 'detektiv:v1';
const FORBUDNA_NYCKLAR = new Set(['__proto__', 'constructor', 'prototype']);
const GILTIGA_STATUS = new Set(['ny', 'pagaende', 'lost', 'misslyckad']);
const INSTALLNING_NYCKLAR = ['autofyll', 'visatStyrhjalp', 'handledningKlar', 'settBokBanner', 'saLoserDuSett', 'ljud'];
let data = null;

function tomt() { return { fall: {}, installningar: { autofyll: true, visatStyrhjalp: false, handledningKlar: false } }; }
function arEnkeltObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
function klampHeltal(v, min, max, fallback = 0) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(n)));
}
function strLista(v) {
  return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
}
function saneraJson(v, djup = 0) {
  if (djup > 6) return null;
  if (v === null || typeof v === 'boolean' || typeof v === 'string') return v;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (Array.isArray(v)) return v.map((x) => saneraJson(x, djup + 1));
  if (arEnkeltObj(v)) {
    const ut = {};
    for (const [k, x] of Object.entries(v)) {
      if (FORBUDNA_NYCKLAR.has(k)) continue;
      ut[k] = saneraJson(x, djup + 1);
    }
    return ut;
  }
  return null;
}
function saneraInstallningar(obj) {
  const ut = tomt().installningar;
  if (!arEnkeltObj(obj)) return ut;
  for (const k of INSTALLNING_NYCKLAR) {
    if (typeof obj[k] === 'boolean') ut[k] = obj[k];
  }
  return ut;
}
function saneraFall(v) {
  const ut = { ...nyUtredning(), basta: null };
  if (!arEnkeltObj(v)) return ut;
  ut.status = GILTIGA_STATUS.has(v.status) ? v.status : 'ny';
  ut.fynd = strLista(v.fynd);
  ut.material = strLista(v.material);
  ut.inspekterade = strLista(v.inspekterade);
  ut.fel = strLista(v.fel);
  if (v.rutnatLedtradar !== undefined) ut.rutnatLedtradar = strLista(v.rutnatLedtradar);
  if (v.besoktaFlikar !== undefined) ut.besoktaFlikar = strLista(v.besoktaFlikar);
  if (arEnkeltObj(v.slutsatser)) {
    for (const [k, val] of Object.entries(v.slutsatser)) {
      if (!FORBUDNA_NYCKLAR.has(k) && typeof val === 'boolean') ut.slutsatser[k] = val;
    }
  }
  if (arEnkeltObj(v.rutnat)) {
    for (const [k, val] of Object.entries(v.rutnat)) {
      if (!FORBUDNA_NYCKLAR.has(k) && (val === 1 || val === 2)) ut.rutnat[k] = val;
    }
  }
  if (arEnkeltObj(v.kopplingar)) {
    ut.kopplingar = {};
    for (const [k, val] of Object.entries(v.kopplingar)) {
      if (!FORBUDNA_NYCKLAR.has(k)) ut.kopplingar[k] = strLista(val);
    }
  }
  ut.mek = arEnkeltObj(v.mek) ? saneraJson(v.mek) : {};
  ut.anteckningar = typeof v.anteckningar === 'string' ? v.anteckningar : '';
  ut.ledtradar = klampHeltal(v.ledtradar, 0, 3, 0);
  ut.tid = klampHeltal(v.tid, 0, 1e9, 0);
  ut.rum = typeof v.rum === 'string' ? v.rum : null;
  if (arEnkeltObj(v.position) && Array.isArray(v.position.pos) && v.position.pos.length === 2) {
    const x = Number(v.position.pos[0]), z = Number(v.position.pos[1]), t = Number(v.position.titta ?? 0);
    if (Number.isFinite(x) && Number.isFinite(z) && Number.isFinite(t)) {
      ut.position = { pos: [x, z], titta: t };
    }
  }
  if (arEnkeltObj(v.basta)) {
    ut.basta = {
      glas: klampHeltal(v.basta.glas, 0, 3, 0),
      poang: klampHeltal(v.basta.poang, 0, 100, 0),
    };
  }
  if (arEnkeltObj(v.resultat)) {
    const r = v.resultat;
    ut.resultat = {
      losta: !!r.losta,
      poang: klampHeltal(r.poang, 0, 100, 0),
      glas: klampHeltal(r.glas, 0, 3, 0),
      bevisRatt: !!r.bevisRatt,
      hurRatt: r.hurRatt === null || r.hurRatt === undefined ? null : !!r.hurRatt,
      bevis: strLista(r.bevis),
      hur: typeof r.hur === 'string' ? r.hur : null,
      ledtradar: klampHeltal(r.ledtradar, 0, 3, 0),
      felsvar: klampHeltal(r.felsvar, 0, 999, 0),
      fel: strLista(r.fel),
      tid: klampHeltal(r.tid, 0, 1e9, 0),
      visad: !!r.visad,
    };
  }
  if (v.rutnatLost !== undefined) ut.rutnatLost = !!v.rutnatLost;
  if (arEnkeltObj(v.felsvar)) {
    for (const [k, val] of Object.entries(v.felsvar)) {
      if (!FORBUDNA_NYCKLAR.has(k)) ut.felsvar[k] = [...new Set(strLista(val))];
    }
  }
  return ut;
}

export function las() {
  if (data) return data;
  let rad = null;
  try { rad = JSON.parse(localStorage.getItem(NYCKEL)); } catch { rad = null; }
  const nytt = tomt();
  if (arEnkeltObj(rad)) {
    if (arEnkeltObj(rad.fall)) {
      for (const [id, v] of Object.entries(rad.fall)) {
        if (FORBUDNA_NYCKLAR.has(id) || !arEnkeltObj(v)) continue;
        nytt.fall[id] = saneraFall(v);
      }
    }
    nytt.installningar = saneraInstallningar(rad.installningar);
  }
  data = nytt;
  return data;
}
export function spara() { try { localStorage.setItem(NYCKEL, JSON.stringify(las())); } catch (e) { console.warn('Kunde inte spara', e); } }

export function nyUtredning() {
  return { status: 'ny', fynd: [], material: [], slutsatser: {}, felsvar: {}, mek: {}, inspekterade: [], ledtradar: 0, fel: [], rutnat: {}, anteckningar: '', tid: 0, rum: null, position: null, resultat: null };
}
export function fallData(id) {
  const d = las();
  d.fall[id] ||= { ...nyUtredning(), basta: null };
  const f = d.fall[id];
  if (!Array.isArray(f.material)) f.material = [];
  if (!arEnkeltObj(f.slutsatser)) f.slutsatser = {};
  if (!arEnkeltObj(f.felsvar)) f.felsvar = {};
  if (!arEnkeltObj(f.mek)) f.mek = {};
  if (!Array.isArray(f.fynd)) f.fynd = [];
  if (!Array.isArray(f.inspekterade)) f.inspekterade = [];
  if (!Array.isArray(f.fel)) f.fel = [];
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
  if (!arEnkeltObj(obj) || !arEnkeltObj(obj.fall)) {
    throw new Error('Sparkoden saknar giltig speldata.');
  }
  const nytt = tomt();
  for (const [id, v] of Object.entries(obj.fall)) {
    if (FORBUDNA_NYCKLAR.has(id) || !arEnkeltObj(v)) throw new Error('Sparkoden har ogiltigt format.');
    nytt.fall[id] = saneraFall(v);
  }
  nytt.installningar = saneraInstallningar(obj.installningar);
  const varden = Object.values(nytt.fall);
  const antalFall = varden.filter((f) => f.status !== 'ny' || f.basta).length;
  const losta = varden.filter((f) => !!f.basta).length;
  const glas = varden.reduce((s, f) => s + klampHeltal(f.basta?.glas, 0, 3, 0), 0);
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
