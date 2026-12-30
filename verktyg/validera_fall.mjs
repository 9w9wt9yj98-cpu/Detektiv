// Validerar alla fall i fall/index.json: referenser, nåbarhet, logik och (för logikrutnät) unik lösning.
// Kör: node verktyg/validera_fall.mjs
import { readFileSync } from 'node:fs';
import { verifiera } from '../js/motor/losare.js';
import { materialMap } from '../js/motor/fall.js';
import { bedom } from '../js/mekaniker/bildjamforelse.js';
import { analysera } from '../js/mekaniker/tidslinje.js';
import { LJUDTYPER } from '../js/ljud.js';

const rot = new URL('../fall/', import.meta.url);
const index = JSON.parse(readFileSync(new URL('index.json', rot)));
let fel = 0;
const varna = (fall, msg) => { fel++; console.log(`  ✗ ${fall}: ${msg}`); };
const lista = (x) => [].concat(x || []);

/** Saker i mekanikernas payload som ger fynd: { ger_fynd, kraver?, par? } (motsägelser, markörer, upptäckter …). */
function mekanikKallor(m) {
  const ut = [];
  const p = m.payload || {};
  for (const [nyckel, v] of Object.entries(p)) {
    if (!Array.isArray(v) || ['utsagor', 'dokument', 'bilder', 'kort'].includes(nyckel)) continue;
    for (const x of v) if (x && typeof x === 'object' && x.ger_fynd) ut.push({ ...x, _var: `${m.id}.${nyckel}.${x.id || '?'}` });
  }
  return ut;
}

for (const kap of index.kapitel) for (const post of kap.fall) {
  if (post.kommer) continue;
  const f = JSON.parse(readFileSync(new URL(post.fil, rot)));
  console.log(`• ${f.meta.titel} (${f.id})`);
  for (const k of ['id', 'version', 'meta', 'intro', 'personer', 'moment', 'fynd', 'losning', 'ledtradar', 'aterkoppling'])
    if (!(k in f)) varna(f.id, `saknar fältet ${k}`);
  if (f.id !== post.id) varna(f.id, `id skiljer sig från index (${post.id})`);
  if (post.meta) {
    for (const [k, v] of Object.entries(post.meta)) {
      if (JSON.stringify(v) !== JSON.stringify(f.meta[k])) varna(f.id, `index.json meta.${k} skiljer sig från ${post.fil}`);
    }
  }
  const mat = materialMap(f);
  const fyndId = new Set(f.fynd.map((x) => x.id));
  // Dokumentstycken med id räknas som tillgängliga när deras dokument är hittat.
  const styckeDok = {};
  for (const m of f.moment) for (const d of m.payload?.dokument || []) for (const s of d.stycken || []) if (s.id) styckeDok[s.id] = d.id;
  const allaId = new Set([...fyndId, ...Object.keys(mat)]);
  const kanValjas = new Set([...allaId, ...Object.keys(styckeDok)]);
  const personId = new Set(f.personer.map((p) => p.id));
  const kollaFynd = (id, var_) => { if (!fyndId.has(id)) varna(f.id, `okänt fynd ${id} i ${var_}`); };
  const kollaId = (id, var_) => { if (!kanValjas.has(id)) varna(f.id, `okänt fynd/material ${id} i ${var_}`); };
  const dubbletter = f.fynd.map((x) => x.id).filter((id, i, a) => a.indexOf(id) !== i);
  if (dubbletter.length) varna(f.id, `dubbla fynd-id: ${dubbletter}`);
  for (const id of Object.keys(mat)) if (fyndId.has(id)) varna(f.id, `${id} är både fynd och material`);
  if (!personId.has(f.losning.skyldig)) varna(f.id, 'skyldig finns inte bland personerna');
  for (const p of f.personer.filter((p) => p.misstankt && p.id !== f.losning.skyldig)) {
    if (!(f.losning.uteslutningar?.[p.id]?.length)) varna(f.id, `oskyldig ${p.id} saknar uteslutning`);
    if (!f.aterkoppling.fel?.[p.id]) varna(f.id, `oskyldig ${p.id} saknar feltext`);
  }
  for (const [p, ids] of Object.entries(f.losning.uteslutningar || {})) ids.forEach((i) => kollaFynd(i, `uteslutning ${p}`));
  for (const g of f.losning.bevisgrupper) g.forEach((i) => kollaFynd(i, 'bevisgrupp'));
  for (const x of f.fynd) for (const p of lista(x.galler)) if (!personId.has(p)) varna(f.id, `fynd ${x.id} gäller okänd person ${p}`);
  (f.start_fynd || []).forEach((i) => kollaFynd(i, 'start_fynd'));
  if (f.ledtradar.length !== 3) varna(f.id, 'ska ha exakt 3 ledtrådar');
  f.ledtradar.forEach((l, i) => lista(l.kraver).forEach((k) => kollaId(k, `ledtråd ${i + 1}`)));
  for (const s of f.aterkoppling.forklaring_steg || []) (s.fynd || []).forEach((i) => kollaFynd(i, 'förklaringssteg'));
  if (f.anklagelse && !f.anklagelse.hur_alternativ.some((a) => a.id === f.losning.hur)) varna(f.id, 'losning.hur saknas bland alternativen');
  const sIds = new Set((f.slutsatser || []).map((s) => s.id));
  for (const s of f.slutsatser || []) {
    lista(s.kraver).forEach((k) => kollaId(k, `slutsats ${s.id}`));
    lista(s.efter).forEach((k) => { if (!sIds.has(k)) varna(f.id, `slutsats ${s.id} väntar på okänd ${k}`); });
    if (s.ger_fynd) kollaFynd(s.ger_fynd, `slutsats ${s.id}`);
    if ((s.alternativ || []).filter((a) => a.ratt).length !== 1) varna(f.id, `slutsats ${s.id} ska ha exakt ett rätt svar`);
    for (const a of s.alternativ || []) if (!a.ratt && !a.svar) varna(f.id, `slutsats ${s.id}: fel alternativ saknar svar`);
  }
  for (const [id, x] of Object.entries(mat)) {
    lista(x.kraver).forEach((k) => kollaId(k, `material ${id}`));
    if (x.person && !personId.has(x.person)) varna(f.id, `material ${id} har okänd person ${x.person}`);
  }

  // Simulera ett genomspel: vad går att få tag på, i vilken ordning?
  const har = new Set(f.start_fynd || []);
  const besvarade = new Set();
  const mek = f.moment.flatMap(mekanikKallor);
  for (const k of mek) {
    if (k.ger_fynd) lista(k.ger_fynd).forEach((i) => kollaFynd(i, k._var));
    lista(k.kraver).forEach((i) => kollaId(i, k._var));
    for (const par of k.par || []) par.forEach((i) => kollaId(i, `${k._var} par`));
  }
  // Ledtrådarna får aldrig ge den skyldiges namn (CLAUDE.md)
  const skyldigNamn = (f.personer.find((p) => p.id === f.losning.skyldig)?.namn || '').split(/\s+/).filter((w) => w.length > 2 && /^[A-ZÅÄÖ]/.test(w));
  for (const l of f.ledtradar || []) for (const w of skyldigNamn) {
    if (new RegExp(`(^|[^\\p{L}])${w}(?!\\p{L})|(^|[^\\p{L}])${w}s(?!\\p{L})`, 'u').test(l.text)) varna(f.id, `ledtråd nivå ${l.niva} nämner den skyldige (${w})`);
  }
  for (const m of f.moment) {
    (m.last_upp_av || []).forEach((i) => kollaId(i, `last_upp_av ${m.id}`));
    for (const l of m.payload?.rum?.ljud || []) {
      const typ = typeof l === 'string' ? l : l?.typ;
      if (!LJUDTYPER.includes(typ)) varna(f.id, `${m.id} har okänt ljud ${JSON.stringify(l)} (finns: ${LJUDTYPER.join(', ')})`);
    }
    for (const o of m.payload?.rum?.objekt || []) {
      lista(o.interaktiv?.kraver).forEach((i) => kollaId(i, `${m.id}/${o.id} kraver`));
      if (o.interaktiv?.kraver && !o.interaktiv.last_text) varna(f.id, `${m.id}/${o.id} har kraver men saknar last_text`);
      lista(o.interaktiv?.ger_fynd).forEach((i) => kollaFynd(i, `${m.id}/${o.id}`));
      lista(o.interaktiv?.ger_material).forEach((i) => { if (!mat[i]) varna(f.id, `${m.id}/${o.id} ger okänt material ${i}`); });
      const fh = o.interaktiv?.forhor;
      if (fh) {
        const var_ = `${m.id}/${o.id} förhör`;
        if (!personId.has(o.id)) varna(f.id, `${var_}: ${o.id} finns inte bland personerna`);
        if (new Set(fh.fragor.map((q) => q.id)).size !== fh.fragor.length) varna(f.id, `${var_}: dubbla fråge-id:n`);
        for (const q of fh.fragor) {
          if (!q.text) varna(f.id, `${var_}: frågan ${q.id} saknar text`);
          if (!q.svar && !lista(q.ger_material).length) varna(f.id, `${var_}: frågan ${q.id} får inget svar`);
          lista(q.kraver).forEach((i) => kollaId(i, `${var_} ${q.id} kraver`));
          lista(q.ger_fynd).forEach((i) => kollaFynd(i, `${var_} ${q.id}`));
          lista(q.ger_material).forEach((i) => { if (mat[i]?.person !== o.id) varna(f.id, `${var_}: ${q.id} ger ${i}, som inte är en utsaga av ${o.id}`); });
        }
        Object.keys(fh.visa || {}).forEach((i) => kollaFynd(i, `${var_} visa`));
        if (!fh.annars?.length) varna(f.id, `${var_} saknar svar i annars`);
        // Förhöret måste veta vem som motsägs: varje par börjar med den personens utsaga.
        const utsagor = f.moment.flatMap((x) => (x.payload?.motsagelser || []).filter((y) => y.par.flat().some((i) => mat[i]?.person === o.id)));
        for (const x of utsagor) if (!personId.has(x.person) || !x.par.every((p) => mat[p[0]]?.person === x.person)) varna(f.id, `${var_}: motsägelsen ${x.id} ska ha person, och varje par ska börja med den personens utsaga`);
      }
      if (o.gar_till && !f.moment.some((x) => x.id === o.gar_till)) varna(f.id, `${m.id}/${o.id} går till okänt rum ${o.gar_till}`);
    }
  }
  const alla = (ids) => lista(ids).every((i) => har.has(styckeDok[i] || i));
  for (let varv = 0, andrat = true; andrat && varv < 100; varv++) {
    andrat = false;
    const lagg = (id) => { if (id && !har.has(id)) { har.add(id); andrat = true; } };
    for (const m of f.moment) {
      if (!alla(m.last_upp_av)) continue;
      for (const o of m.payload?.rum?.objekt || []) { if (!alla(o.interaktiv?.kraver)) continue; for (const d of [o.interaktiv, ...(o.interaktiv?.forhor?.fragor || [])]) if (alla(d?.kraver)) { lista(d?.ger_fynd).forEach(lagg); lista(d?.ger_material).forEach(lagg); } }
      if (m.payload?.ger_fynd_nar_lost) lagg(m.payload.ger_fynd_nar_lost);
    }
    for (const [id, x] of Object.entries(mat)) if (x.kraver && alla(x.kraver)) lagg(id);
    for (const k of mek) {
      const ok = k.par ? k.par.some((p) => alla(p)) : alla(k.kraver);
      if (ok) lista(k.ger_fynd).forEach(lagg);
    }
    for (const s of f.slutsatser || []) if (!besvarade.has(s.id) && alla(s.kraver) && lista(s.efter).every((e) => besvarade.has(e))) {
      besvarade.add(s.id); andrat = true; if (s.ger_fynd) lagg(s.ger_fynd);
    }
  }
  for (const id of allaId) if (!har.has(id)) varna(f.id, `${fyndId.has(id) ? 'fyndet' : 'materialet'} ${id} kan aldrig hittas`);
  for (const s of f.slutsatser || []) if (!besvarade.has(s.id)) varna(f.id, `slutsatsen ${s.id} kan aldrig besvaras`);
  for (const m of f.moment) if (!alla(m.last_upp_av)) varna(f.id, `momentet ${m.id} låses aldrig upp`);

  for (const m of f.moment) {
    if (m.mekanik === 'bildjamforelse') {
      // Varje upptäckt måste gå att göra med två av bilderna, och oviktiga skillnader får inte råka ge fynd.
      const B = m.payload.bilder;
      const regioner = new Set(B.flatMap((b) => Object.keys(b.varden)));
      for (const u of m.payload.upptackter) {
        let ok = false;
        for (const X of B) for (const Y of B) if (X !== Y) { const r = bedom(m.payload, X, Y, u.region); if (r.typ === 'upptackt' && r.u.ger_fynd === u.ger_fynd) ok = true; }
        if (!ok) varna(f.id, `upptäckten ${u.id} går inte att göra med bilderna`);
      }
      let antal = 0;
      for (const X of B) for (const Y of B) if (X !== Y) for (const r of regioner) if (bedom(m.payload, X, Y, r).typ === 'upptackt') antal++;
      console.log(`  bildjämförelse: ${B.length} bilder, ${m.payload.upptackter.length} upptäckter, ${antal} träffande (bild, bild, region)-tryck`);
    }
    if (m.mekanik === 'tidslinje') {
      // Med alla kort på plats: exakt de angivna motsägelserna uppstår, och prövningen mot brottstiden ger väntat utfall.
      const p = m.payload, kort = p.kort || [];
      const mojliga = [];
      for (const pid of p.personer) {
        const ids = kort.filter((k) => k.person === pid).map((k) => k.id);
        const a = analysera(p, ids);
        for (const c of a.konflikter) if (!(p.konflikter || []).some((d) => d.kraver.includes(c.pastaende) && d.kraver.includes(c.fakta))) varna(f.id, `oväntad motsägelse ${c.pastaende} ↔ ${c.fakta}`);
        for (const d of (p.konflikter || []).filter((d) => d.kraver.some((id) => ids.includes(id)))) if (!a.konflikter.some((c) => d.kraver.includes(c.pastaende) && d.kraver.includes(c.fakta))) varna(f.id, `motsägelsen ${d.id} uppstår aldrig`);
        for (const r of a.resor) if (r.ok === false) varna(f.id, `${pid}: omöjlig resa ${r.fran.id} → ${r.till.id} redan utan hypotes`);
        for (const r of a.resor) if (r.behov === null && r.fran.plats !== r.till.plats) varna(f.id, `${pid}: gångtid saknas ${r.fran.plats} → ${r.till.plats}`);
        const pr = (p.prov || []).find((x) => x.person === pid);
        if (pr) {
          const h = analysera(p, ids.filter((id) => kort.find((k) => k.id === id).typ !== 'pastaende'), { hypotes: p.brott });
          if (h.resor.some((r) => r.behov === null && r.fran.plats !== r.till.plats)) varna(f.id, `${pid}: gångtid saknas i prövningen`);
          const utfall = h.mojlig ? 'mojlig' : 'omojlig';
          if (pr.vantat && pr.vantat !== utfall) varna(f.id, `prövningen av ${pid} gav ${utfall}, väntat ${pr.vantat}`);
          if (h.mojlig) mojliga.push(pid);
        }
      }
      const misst = f.personer.filter((x) => x.misstankt).map((x) => x.id);
      for (const pid of misst) if (!(p.prov || []).some((x) => x.person === pid)) varna(f.id, `misstänkt ${pid} prövas inte mot brottstiden`);
      console.log(`  tidslinje: ${kort.length} kort, ${(p.konflikter || []).length} motsägelser; kan ha varit på platsen: ${mojliga.join(', ') || 'ingen'}`);
      if (mojliga.length !== 1 || mojliga[0] !== f.losning.skyldig) varna(f.id, `tidslinjen ska lämna exakt den skyldige (${f.losning.skyldig}) – lämnar ${mojliga.join(', ') || 'ingen'}`);
    }
    if (m.mekanik === 'logikrutnat') {
      const r = verifiera(m.payload);
      console.log(`  logikrutnät: ${r.antal} lösning(ar); överflödiga ledtrådar: ${r.overflodiga.join(', ') || 'inga'}`);
      r.fel.forEach((e) => varna(f.id, e));
      if (r.overflodiga.length) varna(f.id, `ledtrådar som inte behövs: ${r.overflodiga.join(', ')}`);
    }
  }
  if (f.planritning) {
    const scenMap = new Map(f.moment.filter((m) => m.payload?.visning === '3d').map((m) => [m.id, m]));
    for (const rid of Object.keys(f.planritning.rum || {})) {
      if (!scenMap.has(rid)) varna(f.id, `planritning.rum pekar på okänd 3D-scen ${rid}`);
    }
    for (const [ki, k] of (f.planritning.kopplingar || []).entries()) {
      for (const sida of ['fran', 'till']) {
        const ref = k[sida];
        const m = ref && scenMap.get(ref.rum);
        if (!ref || !f.planritning.rum?.[ref.rum] || !m) { varna(f.id, `planritning.kopplingar[${ki}].${sida} pekar på okänt rum ${ref?.rum}`); continue; }
        if (!m.payload.rum.objekt?.some((o) => o.id === ref.dorr)) varna(f.id, `planritning.kopplingar[${ki}].${sida} saknar dörren ${ref.dorr} i ${ref.rum}`);
      }
    }
  }
  console.log(`  ${fyndId.size} fynd, ${Object.keys(mat).length} material, ${(f.slutsatser || []).length} slutsatser – allt nåbart: ${[...allaId].every((i) => har.has(i)) ? 'ja' : 'nej'}`);
}
console.log(fel ? `\n${fel} fel.` : '\nAlla fall är giltiga ✓');
process.exit(fel ? 1 : 0);
