// Slutsatser: guidade frågor som kopplar ihop fynd steg för steg. Spelaren markerar ett svar och
// bekräftar det; fel svar kostar poäng (motor/poang.js) utom i övningsfallet.
import { har } from '../motor/fall.js';
import { vagTill } from '../motor/vagledning.js';
import { aktuellPoang, gissningKostnad, noteraFelsvar } from '../motor/poang.js';
import { esc, blanda, $$ } from './gemensamt.js';

export function renderaSlutsatser(sida, f, st, { geFynd, onAndrat } = {}) {
  const lista = f.slutsatser || [];
  st.slutsatser ||= {};
  const fel = {};
  const kostnad = gissningKostnad(f);
  let vald = null; // { sid, j } – markerat men inte bekräftat svar
  const rita = () => {
    let foreLast = false;
    const rader = lista.map((s, i) => {
      const klar = !!st.slutsatser[s.id];
      const saknas = (s.kraver || []).filter((id) => !har(st, id));
      const vantar = (s.efter || []).some((x) => !st.slutsatser[x]);
      if (klar) return `<li class="slutsats klar"><span class="snr">${i + 1}</span><div><p class="sfraga">${esc(s.fraga)}</p><p class="ssvar">✓ ${esc(s.slutsats)}</p></div></li>`;
      if (saknas.length || vantar) {
        if (foreLast) return '';
        foreLast = true;
        const v = saknas.length ? vagTill(f, st, saknas[0]) : null;
        const var_ = v?.rumI ? ` Leta vidare ${esc(v.rumI)}.` : v?.flik ? ` Arbeta vidare under ”${esc(v.flik)}”.` : '';
        return `<li class="slutsats last"><span class="snr">${i + 1}</span><div><p class="sfraga">🔒 ${vantar && !saknas.length ? 'Besvara frågan ovanför först.' : `Nästa fråga kräver mer underlag – ${saknas.length} ${saknas.length === 1 ? 'fynd' : 'fynd'} till.${var_}`}</p></div></li>`;
      }
      const blandade = blanda(s.alternativ.map((a, j) => ({ a, j })), `${f.id}:${s.id}`);
      return `<li class="slutsats redo" data-s="${s.id}"><span class="snr">${i + 1}</span><div><p class="sfraga">${esc(s.fraga)}</p>
        <div class="alternativ">${blandade.map(({ a, j }) => `<button class="alt${vald?.sid === s.id && vald.j === j ? ' vald' : ''}" data-j="${j}" aria-pressed="${vald?.sid === s.id && vald.j === j}"${st.felsvar?.[s.id]?.includes(String(j)) ? ' disabled' : ''}>${esc(a.text)}</button>`).join('')}</div>
        ${vald?.sid === s.id ? `<button class="knapp massing svara" data-svara>Svara${kostnad ? ` <small>fel kostar ${kostnad} poäng</small>` : ''}</button>` : ''}
        ${fel[s.id] ? `<p class="sfel">${esc(fel[s.id])}</p>` : ''}</div></li>`;
    }).join('');
    const antalKlara = lista.filter((s) => st.slutsatser[s.id]).length;
    sida.innerHTML = `<div class="slutsatser">
      <p class="bok-not">Här kopplar du ihop dina fynd. En fråga öppnas när du har hittat det som behövs. ${kostnad ? `<strong>Fel svar kostar ${kostnad} poäng</strong> – du har ${aktuellPoang(f, st)} av 100.` : 'Det här är ett övningsfall: fel svar kostar inget här, men i nästa fall gör de det.'} <strong>${antalKlara} av ${lista.length}</strong> klara.</p>
      <ol class="kedja">${rader}</ol>
      ${antalKlara === lista.length && lista.length ? '<p class="slutsats-klar">Kedjan är komplett. Vem den pekar på får du avgöra själv: lägg ihop svaren med dina fynd, och anklaga när du är säker.</p>' : ''}
    </div>`;
    $$('.slutsats.redo', sida).forEach((li) => {
      const s = lista.find((x) => x.id === li.dataset.s);
      $$('.alt', li).forEach((b) => b.onclick = () => {
        const j = +b.dataset.j;
        vald = vald?.sid === s.id && vald.j === j ? null : { sid: s.id, j };
        rita();
        sida.querySelector('[data-svara]')?.scrollIntoView({ block: 'nearest' });
      });
      const svara = li.querySelector('[data-svara]');
      if (svara) svara.onclick = () => {
        const { j } = vald;
        const a = s.alternativ[j];
        vald = null;
        if (a.ratt) {
          st.slutsatser[s.id] = true; delete fel[s.id];
          if (s.ger_fynd) geFynd?.(s.ger_fynd);
        } else {
          noteraFelsvar(st, s.id, j);
          fel[s.id] = `${kostnad ? `−${kostnad} poäng. ` : ''}${a.svar || 'Det stämmer inte med fynden. Läs dem igen.'}`;
        }
        onAndrat?.(); rita();
        const ny = sida.querySelector('.slutsats.redo, .slutsats-klar');
        if (a.ratt && ny) ny.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      };
    });
  };
  rita();
}
