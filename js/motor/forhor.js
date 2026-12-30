// Förhör ansikte mot ansikte: frågor och svar ur `interaktiv.forhor`, och invändningar som delar läge med fliken Förhör i boken.
import { har, materialMap } from './fall.js';

const lista = (x) => [].concat(x || []);
const nyckel = (a, b) => [a, b].sort().join('|');

/** En mekaniks sparade läge i utredningen (motsägelser, markeringar och samtal). */
export function mekLage(m, st) {
  st.mek[m.id] ||= {};
  const ms = st.mek[m.id];
  ms.hittade ||= []; ms.markerade ||= []; ms.dok ??= null;
  return ms;
}

/** Vad en fråga ger, som id:n. */
export const fragaGer = (q) => [...lista(q.ger_fynd), ...lista(q.ger_material)];
export const fragaOppen = (q, st) => lista(q.kraver).every((id) => har(st, id));

/** Prövar en invändning mot fallets motsägelser: { typ: 'fel' | 'redan' | 'traff', traff }. Ändrar ingenting. */
export function provaInvandning(m, st, a, b) {
  const k = nyckel(a, b);
  const traff = (m.payload.motsagelser || []).find((x) => x.par.some(([c, d]) => nyckel(c, d) === k));
  if (!traff) return { typ: 'fel' };
  return { typ: mekLage(m, st).hittade.includes(traff.id) ? 'redan' : 'traff', traff };
}

/** Momentet i boken som personens utsagor hör till. */
export function forhorMoment(fall, def) {
  const id = def.interaktiv.forhor.fragor.flatMap((q) => lista(q.ger_material))[0];
  return fall.moment.find((m) => m.id === materialMap(fall)[id]?.moment);
}

/** Samtalet hittills: [{ typ: 'fraga' | 'visa' | 'motsagelse', id }]. Fylls på med det som redan är känt (äldre sparningar, boken). */
export function samtal(fall, st, def) {
  const m = forhorMoment(fall, def), ms = mekLage(m, st);
  ms.samtal ||= {};
  const s = (ms.samtal[def.id] ||= []);
  const finns = (typ, id) => s.some((x) => x.typ === typ && x.id === id);
  for (const q of def.interaktiv.forhor.fragor) {
    const ger = fragaGer(q);
    if (ger.length && ger.every((id) => har(st, id)) && !finns('fraga', q.id)) s.push({ typ: 'fraga', id: q.id });
  }
  for (const x of m.payload.motsagelser || []) if (x.person === def.id && ms.hittade.includes(x.id) && !finns('motsagelse', x.id)) s.push({ typ: 'motsagelse', id: x.id });
  return s;
}
/** Frågorna som går att ställa just nu. */
export function kvarFragor(fall, st, def) {
  const s = samtal(fall, st, def);
  return def.interaktiv.forhor.fragor.filter((q) => fragaOppen(q, st) && !s.some((x) => x.typ === 'fraga' && x.id === q.id));
}
/** Har personen inget nytt att ge just nu? (Markören ovanför släcks, och tänds igen när en ny fråga öppnas.) */
export function forhorKlart(def, st) {
  return def.interaktiv.forhor.fragor.every((q) => !fragaOppen(q, st) || fragaGer(q).every((id) => har(st, id)));
}
