// Förhörskortet: ställ frågor till en person i rummet, läs svaren och invänd mot dem. Personen syns ovanför (eller bredvid) kortet.
import { har, fyndMap, personMap, materialMap } from '../motor/fall.js';
import { spara } from '../motor/lagring.js';
import { samtal, kvarFragor, forhorMoment, provaInvandning, mekLage, fragaGer } from '../motor/forhor.js';
import { esc, modal, medaljong, fyndIkon, $, $$ } from './gemensamt.js';

const lista = (x) => [].concat(x || []);

/**
 * onSvar({ nytt, genombrott }) anropas efter varje svar, sedan läget är sparat. `ge(fynd, material)` lägger till det i utredningen
 * och returnerar id:n som var nya, med följdutsagor.
 */
export function oppnaForhor(f, st, def, { ge, onSvar, onStang }) {
  const i = def.interaktiv, fh = i.forhor;
  const m = forhorMoment(f, def), ms = mekLage(m, st);
  const fynd = fyndMap(f), material = materialMap(f), personer = personMap(f);
  const person = personer[def.id] || { id: def.id, namn: i.namn, roll: '' };
  const s = samtal(f, st, def);
  const utsagor = (m.payload.utsagor || []);
  const motsagelser = (m.payload.motsagelser || []);
  let valjer = null;     // utsagan spelaren vill invända mot
  let tillfalligt = null; // senaste invändningen som inte gav något – sparas inte
  let nyFran = Infinity;  // poster från detta index tonas in
  let missar = 0;

  const motsagd = (uid) => motsagelser.some((x) => x.person === def.id && ms.hittade.includes(x.id) && x.par.some((p) => p[0] === uid));
  const bubbla = (uid) => `<div class="fh-svar"><blockquote>${esc(material[uid].text)}</blockquote>${motsagd(uid)
    ? '<span class="fh-motsagd">Motsagt</span>' : `<button class="fh-invand" data-invand="${uid}" aria-label="Invänd mot: ${esc(material[uid].titel)}">Invänd</button>`}</div>`;
  const fyndRader = (ids) => ids.map((id) => `<p class="fh-fynd">${fyndIkon(fynd[id], 15)} Nytt fynd: <strong>${esc(fynd[id].titel)}</strong></p>`).join('');
  const namnPa = (id) => (fynd[id] ? fynd[id].titel : material[id].titel);
  const jag = (text) => `<p class="fh-jag">${esc(text)}</p>`;

  function post(x) {
    if (x.typ === 'fraga') {
      const q = fh.fragor.find((y) => y.id === x.id); if (!q) return '';
      return jag(q.text) + lista(q.ger_material).map(bubbla).join('') + (q.svar ? `<div class="fh-svar"><blockquote>${esc(q.svar)}</blockquote></div>` : '') + fyndRader(lista(q.ger_fynd));
    }
    if (x.typ === 'visa') return fh.visa?.[x.id] ? `${jag(`Lägger fram: ${namnPa(x.id)}`)}<div class="fh-svar"><blockquote>${esc(fh.visa[x.id])}</blockquote></div>` : '';
    const t = motsagelser.find((y) => y.id === x.id); if (!t) return '';
    const foljd = utsagor.filter((u) => u.person === def.id && lista(u.kraver).includes(t.ger_fynd) && har(st, u.id));
    return `<div class="fh-genombrott"><p><strong>Invändning!</strong> ${esc(t.text)}</p></div>${t.reaktion ? `<p class="fh-berattare">${esc(t.reaktion)}</p>` : ''}${foljd.map((u) => bubbla(u.id)).join('')}${fyndRader([t.ger_fynd])}`;
  }

  function samtalet() {
    const fragor = kvarFragor(f, st, def);
    return `<div class="fh-logg" aria-live="polite">
        <p class="fh-berattare">${esc(i.text)}</p>
        ${s.map((x, n) => `<div class="fh-post ${n >= nyFran ? 'ny' : ''}">${post(x)}</div>`).join('')}
        ${tillfalligt ? `<div class="fh-post ny">${jag(`Lägger fram: ${tillfalligt.namn}`)}${tillfalligt.svar ? `<div class="fh-svar"><blockquote>${esc(tillfalligt.svar)}</blockquote></div>` : ''}<p class="fh-berattare">${esc(tillfalligt.not)}</p></div>` : ''}
      </div>
      <div class="fh-fragor">${fragor.length
        ? fragor.map((q) => `<button class="fh-fraga" data-fraga="${q.id}">${esc(q.text)}</button>`).join('')
        : '<p class="fh-tomt">Inga fler frågor just nu. Går något av svaren inte ihop med det du vet? Tryck på Invänd.</p>'}</div>`;
  }
  function valjaren() {
    const u = material[valjer];
    const kanda = utsagor.filter((x) => x.id !== valjer && har(st, x.id));
    const knapp = (id, titel, text, ikon) => `<button class="fh-val" data-mot="${id}"><strong>${ikon} ${esc(titel)}</strong><span>${esc(text)}</span></button>`;
    return `<div class="fh-logg valjer"><div class="fh-svar"><blockquote>${esc(u.text)}</blockquote></div>
        <p class="fh-rubrik">Vad går det inte ihop med?</p>
        ${st.fynd.filter((id) => fynd[id]).map((id) => knapp(id, fynd[id].titel, fynd[id].text, fyndIkon(fynd[id], 15))).join('')}
        ${kanda.length ? `<p class="fh-rubrik">Det som har sagts</p>${kanda.map((x) => knapp(x.id, x.titel, `”${x.text}”`, '')).join('')}` : ''}
      </div><div class="fh-fragor"><button class="knapp liten sekundar" data-avbryt>Ångra invändningen</button></div>`;
  }

  const kort = modal(`<div class="fh"><header class="fh-topp">${medaljong(person)}<div><h3>${esc(i.namn || person.namn)}</h3>${person.roll ? `<p class="person-roll">${esc(person.roll)}</p>` : ''}</div>
      <button class="knapp liten sekundar" data-stang>Avsluta</button></header><div class="fh-kropp"></div></div>`, { klass: 'forhorskort', onStang });
  const kropp = $('.fh-kropp', kort.el);

  function rita({ rulla = true } = {}) {
    kropp.innerHTML = valjer ? valjaren() : samtalet();
    const logg = $('.fh-logg', kropp);
    if (valjer) logg.scrollTop = 0;
    else if (rulla) { // visa början av det senaste svaret, även när det är långt
      const sista = $$('.fh-post', logg).at(-1);
      logg.scrollTop = sista ? Math.min(logg.scrollHeight, sista.offsetTop - logg.offsetTop - 6) : 0;
    }
    $$('[data-fraga]', kropp).forEach((b) => b.onclick = () => stall(b.dataset.fraga));
    $$('[data-invand]', kropp).forEach((b) => b.onclick = () => { valjer = b.dataset.invand; rita(); });
    $$('[data-mot]', kropp).forEach((b) => b.onclick = () => laggFram(valjer, b.dataset.mot));
    const av = $('[data-avbryt]', kropp); if (av) av.onclick = () => { valjer = null; nyFran = Infinity; rita(); };
  }
  function klart(nytt, genombrott = false) { spara(); rita(); onSvar?.({ nytt, genombrott }); }

  function stall(qid) {
    const q = fh.fragor.find((x) => x.id === qid);
    if (!q || s.some((x) => x.typ === 'fraga' && x.id === qid)) return;
    tillfalligt = null; nyFran = s.length;
    s.push({ typ: 'fraga', id: qid });
    klart(fragaGer(q).length ? ge(lista(q.ger_fynd), lista(q.ger_material)) : []);
  }
  function laggFram(uid, id) {
    const r = provaInvandning(m, st, uid, id);
    valjer = null; tillfalligt = null; nyFran = s.length;
    if (r.typ === 'traff' && r.traff.person === def.id) {
      ms.hittade.push(r.traff.id);
      s.push({ typ: 'motsagelse', id: r.traff.id });
      klart(ge(lista(r.traff.ger_fynd), []), true);
      return;
    }
    const namn = namnPa(id);
    if (r.typ === 'redan') tillfalligt = { namn, not: 'Den motsägelsen har du redan rett ut.' };
    else if (r.typ === 'traff') tillfalligt = { namn, not: 'Det går verkligen inte ihop. Men frågan är vem som har fel – ta upp det med den andra.' };
    else if (fh.visa?.[id]) { if (!s.some((x) => x.typ === 'visa' && x.id === id)) s.push({ typ: 'visa', id }); else tillfalligt = { namn, svar: fh.visa[id], not: 'Ingen motsägelse.' }; }
    else tillfalligt = { namn, svar: fh.annars[missar++ % fh.annars.length], not: 'Ingen motsägelse. Det kostar ingenting att försöka igen.' };
    klart([]);
  }
  rita();
  return kort;
}
