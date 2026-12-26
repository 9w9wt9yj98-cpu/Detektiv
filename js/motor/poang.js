// Poäng och förstoringsglas enligt designförslaget (avsnitt 1.2 och 5.4).
export const FEL_KOSTNAD = 30;
export const MAX_FEL = 2;
// Varje felaktigt svar under Slutsatser, och varje felbedömning när någon prövas på tidslinjen.
export const GISSNING_KOSTNAD = 10;
// Kraven är satta för tolv fall (högst 36 förstoringsglas).
// Höj dem när fler fall kommer till – Mästerdetektiv ska kräva nästan fullt på alla fall.
export const RANGER = [
  { namn: 'Aspirant', krav: 0 }, { namn: 'Konstapel', krav: 6 }, { namn: 'Kriminalassistent', krav: 15 },
  { namn: 'Kommissarie', krav: 24 }, { namn: 'Mästerdetektiv', krav: 32 },
];

export function ledtradKostnad(fall, antal) {
  return fall.ledtradar.slice(0, antal).reduce((s, l, i) => s + (l.kostnad ?? [10, 25, 50][i]), 0);
}
/** Vad en felgissning kostar i det här fallet. Fall 1 är övning: `meta.fria_gissningar`. */
export function gissningKostnad(fall) { return fall.meta?.fria_gissningar ? 0 : GISSNING_KOSTNAD; }
/** Antal felgissningar. `st.felsvar` = { frågans id: [felaktiga svar] }, så samma svar räknas bara en gång. */
export function antalFelsvar(st) { return Object.values(st.felsvar || {}).reduce((s, l) => s + l.length, 0); }
/** Skriver in en felgissning. Returnerar false om just det svaret redan är prövat. */
export function noteraFelsvar(st, id, svar) {
  const lista = ((st.felsvar ||= {})[id] ||= []);
  if (lista.includes(String(svar))) return false;
  lista.push(String(svar));
  return true;
}
export function aktuellPoang(fall, st) {
  return Math.max(0, 100 - ledtradKostnad(fall, st.ledtradar) - FEL_KOSTNAD * st.fel.length - gissningKostnad(fall) * antalFelsvar(st));
}
export function bevisRatt(fall, bevis) {
  if (!bevis?.length) return false;
  const typ = Object.fromEntries(fall.fynd.map((f) => [f.id, f.typ]));
  if (bevis.some((b) => typ[b] === 'avledande')) return false;
  return fall.losning.bevisgrupper.some((g) => g.every((id) => bevis.includes(id)));
}
/** Slutresultat. `losta` = rätt person utpekad. */
export function resultat(fall, st, { losta, hur, bevis }) {
  const poang = aktuellPoang(fall, st);
  const bRatt = bevisRatt(fall, bevis);
  const hRatt = hur ? hur === fall.losning.hur : null;
  let glas = 0;
  if (losta) {
    glas = poang >= 75 ? 2 : 1;
    if (bRatt && hRatt !== false) glas += 1;
    glas = Math.min(3, glas);
  }
  return { losta, poang: losta ? poang : 0, glas, bevisRatt: bRatt, hurRatt: hRatt, bevis: bevis || [], hur: hur || null, ledtradar: st.ledtradar, felsvar: antalFelsvar(st), fel: st.fel.slice(), tid: st.tid };
}
/** Är fallet avslutat – löst, eller avslutat med upplösningen visad? */
export function arAvslutat(data, id) {
  const s = data.fall[id];
  return !!(s?.basta || s?.status === 'lost' || s?.status === 'misslyckad');
}
/**
 * Vilka kapitel är öppna? Kapitel 1 är alltid öppet. Ett senare kapitel öppnas när kapitlet före är öppet
 * och antingen avslutat (lösta eller med visad lösning) eller när spelaren når rangen i `lases_upp_av_rang`.
 * Returnerar per kapitel { oppet, krav, foregaende } där krav är rangen som också låser upp det.
 */
export function kapitelStatus(idx, data) {
  const glas = totalGlas(data);
  let foregaendeOppet = true;
  let foregaendeKlart = true;
  return idx.kapitel.map((kap, i) => {
    const krav = kap.lases_upp_av_rang ? RANGER.find((x) => x.namn === kap.lases_upp_av_rang) : null;
    const oppet = i === 0 || (foregaendeOppet && (foregaendeKlart || (!!krav && glas >= krav.krav)));
    foregaendeOppet = oppet;
    foregaendeKlart = kap.fall.filter((p) => !p.kommer).every((p) => arAvslutat(data, p.id));
    return { oppet, krav, foregaende: i > 0 ? idx.kapitel[i - 1] : null };
  });
}
export function totalGlas(data) {
  return Object.values(data.fall || {}).reduce((s, f) => {
    const n = Number(f?.basta?.glas);
    return s + (Number.isFinite(n) ? Math.max(0, Math.min(3, Math.floor(n))) : 0);
  }, 0);
}
export function rang(glas) {
  let r = RANGER[0];
  for (const x of RANGER) if (glas >= x.krav) r = x;
  const nasta = RANGER.find((x) => x.krav > glas);
  return { ...r, nasta };
}
export function formatTid(ms) {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
}
