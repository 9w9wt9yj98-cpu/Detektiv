// Gemensamma hjälpfunktioner för vyerna.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const stycken = (text) => String(text || '').split(/\n\s*\n/).map((p) => `<p>${esc(p)}</p>`).join('');

export function html(str) {
  const t = document.createElement('template');
  t.innerHTML = str.trim();
  return t.content.firstElementChild;
}
export const $ = (sel, rot = document) => rot.querySelector(sel);
export const $$ = (sel, rot = document) => [...rot.querySelectorAll(sel)];

export function lupp(fylld = true, storlek = 26) {
  return `<svg class="lupp ${fylld ? 'fylld' : 'tom'}" width="${storlek}" height="${storlek}" viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="13" cy="13" r="9" fill="${fylld ? 'rgba(230,194,122,.35)' : 'none'}" stroke="currentColor" stroke-width="3"/>
    <path d="M20 20 L29 29" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/></svg>`;
}
export function glasRad(antal, max = 3, storlek = 26) {
  const m = Math.max(0, Math.floor(Number(max) || 0));
  const n = Math.max(0, Math.min(m, Math.floor(Number(antal) || 0)));
  return `<span class="glasrad" aria-label="${n} av ${m} förstoringsglas">${Array.from({ length: m }, (_, i) => lupp(i < n, storlek)).join('')}</span>`;
}
export function lampa() {
  return `<svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3c-5 0-8 3.6-8 8 0 3.4 2.2 5.2 3.4 7.2.8 1.3.9 2.6.9 3.8h7.4c0-1.2.1-2.5.9-3.8C21.8 16.2 24 14.4 24 11c0-4.4-3-8-8-8z" fill="rgba(255,214,130,.35)" stroke="currentColor" stroke-width="2"/><path d="M12.5 25h7M13.5 28.5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
}
export function bokIkon() {
  return `<svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 6.5C9 5 13 5.5 16 8c3-2.5 7-3 11-1.5V26c-4-1.5-8-1-11 1.5C13 25 9 24.5 5 26z" fill="rgba(230,194,122,.25)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16 8v19" stroke="currentColor" stroke-width="2"/></svg>`;
}
export function hemIkon() {
  return `<svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 15 16 5l12 10M8 13v13h6v-7h4v7h6V13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
}
export function ljudIkon(pa = true, storlek = 20) {
  return `<svg width="${storlek}" height="${storlek}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M11 5L6 9H2v6h4l5 4V5z"/>
    ${pa ? '<path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>' : '<path d="M22 9l-6 6M16 9l6 6"/>'}</svg>`;
}
export function sokIkon(storlek = 18) {
  return `<svg width="${storlek}" height="${storlek}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/></svg>`;
}
export function dorrIkon(storlek = 18) {
  return `<svg width="${storlek}" height="${storlek}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M13 4h6v16h-6M5 20V4l8-2v20l-8-2z"/><circle cx="10.5" cy="12" r=".8" fill="currentColor"/></svg>`;
}
export function lasIkon(storlek = 16) {
  return `<svg width="${storlek}" height="${storlek}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`;
}
export function kartaIkon(storlek = 15) {
  return `<svg class="ui-ikon" width="${storlek}" height="${storlek}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/></svg>`;
}
export function klockaIkon(storlek = 15) {
  return `<svg class="ui-ikon" width="${storlek}" height="${storlek}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.8M9 2h6M12 2v3"/></svg>`;
}
export function dokIkon(storlek = 14) {
  return `<svg class="ui-ikon" width="${storlek}" height="${storlek}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M6 3h9l4 4v14H6V3z"/><path d="M14 3v5h5M9 12h6M9 16h6"/></svg>`;
}
export function fyndIkon(x, storlek = 18) {
  const s = `${x?.ikon || ''} ${x?.titel || ''} ${x?.id || ''}`.toLowerCase();
  let path;
  if (x?.typ === 'nyckel' || /nyckel|🔑|🗝|lås|kedja|regel|sigill|spärr/.test(s)) {
    path = '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M18.5 4.5l2.5 2.5"/>';
  } else if (/klocka|tid|timme|minut|ur\b|pendyl|⏰|⌚|🕰|📅|dag/.test(s)) {
    path = '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.8M9 2h6"/>';
  } else if (/fot|spår|sko|stövel|känga|👣|🥾/.test(s)) {
    path = '<ellipse cx="9" cy="9" rx="2.5" ry="4"/><path d="M7.5 15c0 1.4 3 1.4 3 0"/><ellipse cx="15" cy="14" rx="2.5" ry="4"/><path d="M13.5 20c0 1.2 3 1.2 3 0"/>';
  } else if (/glas|vin|flaska|dryck|gift|mugg|skål|tallrik|mat|buffé|brud|🍷|🍸|🍽|🥂|🍾/.test(s)) {
    path = '<path d="M7 3h10l-1 6a4 4 0 0 1-8 0L7 3zM12 13v7M8 20h8"/>';
  } else if (/foto|bild|kamera|repro|film|negative|📷|📸/.test(s)) {
    path = '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l1.5-2.5h5L16 7"/><circle cx="12" cy="13.5" r="3.5"/>';
  } else if (/brev|bok|dagbok|logg|papper|not|journal|protokoll|lapp|skuldsedel|utkast|penna|bläck|blyerts|📄|📜|📝|✉|📔|📓|✒|🖋|✍/.test(s)) {
    path = '<path d="M6 3h9l4 4v14H6V3z"/><path d="M14 3v5h5M9 12h6M9 16h6"/>';
  } else if (/person|vittne|utsaga|säger|alibi|hör|röst|👤|🗣|👂/.test(s)) {
    path = '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>';
  } else if (/kniv|blod|slag|blåmärke|död|kropp|mord|vapen|ben|spjäl|skada|⚠|🩸|☠/.test(s)) {
    path = '<path d="M12 3l9 16H3L12 3z"/><path d="M12 10v4M12 17h.01"/>';
  } else if (/dörr|trappa|fönster|lucka|karta|🚪|🪟|🗺/.test(s)) {
    path = '<path d="M13 4h6v16h-6M5 20V4l8-2v20l-8-2z"/><circle cx="10.5" cy="12" r=".8" fill="currentColor"/>';
  } else {
    path = '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.4-4.4"/>';
  }
  return `<svg class="ui-ikon" width="${storlek}" height="${storlek}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

const MEDALJONG_TONER = [
  ['#6a4728', '#2b1a0a'], // varm umbra
  ['#6c2f27', '#2e100c'], // djup bordeaux
  ['#2f4c36', '#122116'], // skogsgrön
  ['#2d425a', '#111b29'], // marinblå
  ['#563954', '#221322'], // antik plommon
  ['#5c4f28', '#251f0d'], // olivbrons
  ['#2c5150', '#102323'], // mörk petroleum
  ['#6f4328', '#2f190c'], // bränd ockra
];
export function medaljong(p) {
  const namn = String(p?.namn || '?').trim();
  const init = namn.split(/\s+/).map((d) => d[0]).slice(0, 2).join('');
  const nyckel = String(p?.id || namn);
  let h = 0;
  for (let i = 0; i < nyckel.length; i++) h = (h * 31 + nyckel.charCodeAt(i)) >>> 0;
  const [ljus, mork] = MEDALJONG_TONER[h % MEDALJONG_TONER.length];
  return `<span class="medaljong" style="--med-ljus:${ljus};--med-mork:${mork}" aria-hidden="true">${esc(init)}</span>`;
}

let toastTimer;
export function toast(text) {
  let el = document.getElementById('toast');
  if (!el) { el = html('<div id="toast" role="status"></div>'); document.body.appendChild(el); }
  el.textContent = text; el.classList.add('synlig');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('synlig'), 2600);
}
/** Döljer meddelandet direkt (t.ex. när det man uppmanades göra redan är gjort). */
export function doljToast() {
  clearTimeout(toastTimer); document.getElementById('toast')?.classList.remove('synlig');
}

/** Visar ett modalt kort i #lager. Returnerar { el, stang }. */
export function modal(inner, { klass = '', onStang } = {}) {
  const lager = document.getElementById('lager');
  const el = html(`<div class="modal-bakgrund ${klass}"><div class="modal" role="dialog" aria-modal="true">${inner}</div></div>`);
  lager.appendChild(el);
  requestAnimationFrame(() => el.classList.add('oppen'));
  let stangd = false;
  const stang = () => { if (stangd) return; stangd = true; el.classList.remove('oppen'); setTimeout(() => el.remove(), 180); onStang?.(); };
  const skapad = performance.now();
  // Ignorera "spökklick" från trycket som öppnade kortet (även när en tung bildruta fördröjer click)
  let nedPa = false;
  el.addEventListener('pointerdown', (e) => { nedPa = e.target === el; });
  el.addEventListener('click', (e) => { if (nedPa && e.target === el && performance.now() - skapad > 450) stang(); nedPa = false; });
  $$('[data-stang]', el).forEach((b) => b.addEventListener('click', stang));
  return { el, stang };
}
export function stangAllaModaler() { document.getElementById('lager').innerHTML = ''; }

export function bekrafta(fraga, { ja = 'Ja', nej = 'Avbryt' } = {}) {
  return new Promise((res) => {
    const m = modal(`<p class="modal-text">${esc(fraga)}</p><div class="knapprad"><button class="knapp sekundar" data-nej>${esc(nej)}</button><button class="knapp massing" data-ja>${esc(ja)}</button></div>`, { onStang: () => res(false) });
    $('[data-nej]', m.el).onclick = () => m.stang();
    $('[data-ja]', m.el).onclick = () => { res(true); m.el.remove(); };
  });
}

/** Deterministisk blandning (FNV-1a + Fisher-Yates) så ordningen är stabil per fråga/fall utan att alltid lägga rätt svar på samma plats. */
export function blanda(lista, nyckel) {
  const ut = [...lista];
  const s = String(nyckel ?? '');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const nasta = () => {
    h = (Math.imul(h, 1664525) + 1013904223) >>> 0;
    return h / 4294967296;
  };
  for (let i = ut.length - 1; i > 0; i--) {
    const j = Math.floor(nasta() * (i + 1));
    [ut[i], ut[j]] = [ut[j], ut[i]];
  }
  return ut;
}
