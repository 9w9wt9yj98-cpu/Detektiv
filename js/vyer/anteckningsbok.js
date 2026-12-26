// Anteckningsboken: fynd, slutsatser, platser, mekaniker (deduktionstavla, förhör …), personer och egna anteckningar.
import { fyndMap, arUpplast, kallor, rakning, rumMoment } from '../motor/fall.js';
import { spara } from '../motor/lagring.js';
import { aktuellPoang, ledtradKostnad } from '../motor/poang.js';
import { MEKANIKER, bokMoment } from '../mekaniker/index.js';
import { ledtradPekare, pekarText, nastaSteg as nastaStegBas, redoSlutsatser } from '../motor/vagledning.js';
import { visaSaLoserDu } from './salosdu.js';
import { renderaSlutsatser } from './slutsatser.js';
import { esc, html, modal, medaljong, lampa, lasIkon, fyndIkon, bekrafta, toast, $, $$ } from './gemensamt.js';

/** Planritningen. Får något rumsnamn inte plats i läsbar storlek visas nummer i stället (samma som i listan under). Returnerar { svg, nummer }. */
function byggPlanritningSvg(f, r, aktuelltRumId) {
  const pr = f.planritning;
  if (!pr?.rum) return { svg: '', nummer: null };
  const rumMap = new Map(rumMoment(f).map((m) => [m.id, m]));
  const rotPt = (lx, lz, deg) => {
    const rad = ((deg || 0) * Math.PI) / 180;
    return [lx * Math.cos(rad) + lz * Math.sin(rad), -lx * Math.sin(rad) + lz * Math.cos(rad)];
  };
  const raPoster = [];
  let rawMinX = Infinity, rawMaxX = -Infinity, rawMinZ = Infinity, rawMaxZ = -Infinity;
  for (const [id, plac] of Object.entries(pr.rum)) {
    const m = rumMap.get(id);
    if (!m) continue;
    const W = m.payload.rum.bredd || 6, D = m.payload.rum.djup || 6;
    const [px, , pz] = plac.pos || [0, 0, 0];
    const deg = plac.rot || 0;
    const h = [[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2]].map(([lx, lz]) => {
      const [rx, rz] = rotPt(lx, lz, deg);
      return [px + rx, pz + rz];
    });
    for (const [hx, hz] of h) {
      rawMinX = Math.min(rawMinX, hx); rawMaxX = Math.max(rawMaxX, hx);
      rawMinZ = Math.min(rawMinZ, hz); rawMaxZ = Math.max(rawMaxZ, hz);
    }
    raPoster.push({ id, m, h, pos: plac.pos || [0, 0, 0], rot: deg });
  }
  if (!raPoster.length) return { svg: '', nummer: null };

  const rotera = (rawMaxZ - rawMinZ) > (rawMaxX - rawMinX) * 1.35;
  const mapPt = (x, z) => (rotera ? [z, -x] : [x, z]);
  const boxar = [];
  const infoMap = new Map();
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const { id, m, h, pos, rot } of raPoster) {
    const mh = h.map(([hx, hz]) => mapPt(hx, hz));
    const bx0 = Math.min(...mh.map((p) => p[0])), bx1 = Math.max(...mh.map((p) => p[0]));
    const bz0 = Math.min(...mh.map((p) => p[1])), bz1 = Math.max(...mh.map((p) => p[1]));
    minX = Math.min(minX, bx0); maxX = Math.max(maxX, bx1);
    minZ = Math.min(minZ, bz0); maxZ = Math.max(maxZ, bz1);
    const stat = r.perRum[id] || { namn: m.namn, hittat: 0, total: 0, upplast: true };
    const item = { id, m, stat, cx: (bx0 + bx1) / 2, cz: (bz0 + bz1) / 2, w: bx1 - bx0, d: bz1 - bz0, x0: bx0, z0: bz0, pos, rot };
    boxar.push(item);
    infoMap.set(id, item);
  }
  const pad = Math.max(maxX - minX, maxZ - minZ, 4) * 0.08;
  minX -= pad; maxX += pad; minZ -= pad; maxZ += pad;
  const vbW = Math.max(4, maxX - minX), vbH = Math.max(4, maxZ - minZ);
  const skala = Math.max(vbW, vbH) / 14;
  const dorrPos = (ref) => {
    const it = infoMap.get(ref.rum);
    const def = it?.m?.payload?.rum?.objekt?.find((o) => o.id === ref.dorr);
    if (!it || !def) return it ? [it.cx, it.cz] : null;
    const [lx, , lz] = def.pos || [0, 0, 0];
    const [rx, rz] = rotPt(lx, lz, it.rot);
    return mapPt(it.pos[0] + rx, it.pos[2] + rz);
  };
  const koppSvg = (pr.kopplingar || []).map((k) => {
    const a = dorrPos(k.fran), b = dorrPos(k.till);
    if (!a || !b) return '';
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    if (k.typ === 'trappa') {
      return `<line x1="${a[0].toFixed(2)}" y1="${a[1].toFixed(2)}" x2="${b[0].toFixed(2)}" y2="${b[1].toFixed(2)}" class="pk-trappa"/>
        <circle cx="${mx.toFixed(2)}" cy="${mz.toFixed(2)}" r="${(0.24 * skala).toFixed(2)}" class="pk-dorr"/>`;
    }
    return `<line x1="${a[0].toFixed(2)}" y1="${a[1].toFixed(2)}" x2="${b[0].toFixed(2)}" y2="${b[1].toFixed(2)}" class="pk-passage"/>
      <circle cx="${mx.toFixed(2)}" cy="${mz.toFixed(2)}" r="${(0.18 * skala).toFixed(2)}" class="pk-dorr"/>`;
  }).join('');
  // Kartan är som minst cirka 300 × 260 px (mobil): minsta läsbara text räknat i kartans enheter.
  const px = Math.min(300 / vbW, 260 / vbH);
  const minNamn = 11 / px, minStat = 9.5 / px;
  const ryms = (s, w, fs) => s.length * 0.56 * fs <= w * 0.92;
  const nummer = boxar.every((b) => ryms(b.stat.namn, b.w, minNamn) && b.d >= minNamn * 2.6) ? null : new Map(rumMoment(f).map((m, i) => [m.id, i + 1]));
  const rumSvg = boxar.map(({ id, stat, x0, z0, w, d, cx, cz }) => {
    const arHar = id === aktuelltRumId;
    const kvar = Math.max(0, stat.total - stat.hittat);
    const klass = ['pk-rum', arHar ? 'har' : '', !stat.upplast ? 'last' : kvar === 0 ? 'klar' : 'kvar'].filter(Boolean).join(' ');
    const sub = !stat.upplast ? 'Låst' : kvar === 0 ? '✓ Klar' : `${kvar} kvar`;
    const etikett = nummer ? String(nummer.get(id)) : stat.namn;
    const fsBredd = (w * 0.86) / Math.max(nummer ? 1 : 4, etikett.length * 0.56);
    const fsNamn = Math.max(minNamn, Math.min(fsBredd, d * (nummer ? 0.36 : 0.28), (nummer ? 1.3 : 0.72) * skala));
    const fsStat = Math.max(minStat, Math.min(fsNamn * 0.78, 0.56 * skala));
    const visaStat = ryms(sub, w, fsStat) && d >= (fsNamn + fsStat) * 1.45;
    const namnY = cz + (arHar ? fsNamn * 0.08 : visaStat ? -fsNamn * 0.30 : 0);
    const statY = namnY + fsNamn * 0.5 + fsStat * 0.85;
    const prickR = Math.min(0.20 * skala, Math.max(0.10 * skala, d * 0.08));
    const prickY = Math.max(z0 + prickR * 1.65, namnY - fsNamn * 1.05);
    return `<g class="${klass}" role="button" tabindex="0" data-karta-rum="${esc(id)}" aria-label="${esc(stat.namn)} (${esc(sub)})">
      <rect x="${x0.toFixed(2)}" y="${z0.toFixed(2)}" width="${w.toFixed(2)}" height="${d.toFixed(2)}" rx="${(0.22 * skala).toFixed(2)}"/>
      ${arHar ? `<circle cx="${cx.toFixed(2)}" cy="${prickY.toFixed(2)}" r="${prickR.toFixed(2)}" class="pk-har-prick"/>` : ''}
      <text x="${cx.toFixed(2)}" y="${namnY.toFixed(2)}" class="pk-namn" style="font-size:${fsNamn.toFixed(3)}px">${esc(etikett)}</text>
      ${visaStat ? `<text x="${cx.toFixed(2)}" y="${statY.toFixed(2)}" class="pk-status" style="font-size:${fsStat.toFixed(3)}px">${esc(sub)}</text>` : ''}
    </g>`;
  }).join('');
  return { nummer, svg: `<div class="platskarta">
    <p class="pk-rubrik">Karta – tryck på ett rum för att gå dit</p>
    <svg viewBox="${minX.toFixed(2)} ${minZ.toFixed(2)} ${vbW.toFixed(2)} ${vbH.toFixed(2)}" class="pk-svg" style="--pk-s:${skala.toFixed(3)}" role="img" aria-label="Planritning över rummen">
      ${koppSvg}
      ${rumSvg}
    </svg>
  </div>` };
}

export function oppnaAnteckningsbok(f, st, { flik = 'fynd', aktuelltRumId = null, onBytRum, onAnklaga, onStang, onNyttFynd, onVisaLosning, onGuide, banner } = {}) {
  const fynd = fyndMap(f);
  const mek = bokMoment(f);
  st.kopplingar ||= {};
  const flikar = [['fynd', 'Fynd']];
  if (f.slutsatser?.length) flikar.push(['slutsatser', 'Slutsatser']);
  flikar.push(['platser', 'Platser']);
  for (const m of mek) flikar.push(['mek:' + m.id, m.namn || 'Deduktion']);
  flikar.push(['personer', 'Personer'], ['anteckningar', 'Anteckningar']);
  const lager = document.getElementById('lager');
  const el = html(`<div class="bok-bakgrund"><section class="bok" role="dialog" aria-modal="true" aria-label="Anteckningsbok">
    <header class="bok-huvud"><h2>Anteckningsbok</h2><button class="ikonknapp" data-stang aria-label="Stäng boken">✕</button></header>
    <nav class="bok-flikar" role="tablist">${flikar.map(([id, namn]) => `<button role="tab" data-flik="${id}">${esc(namn)}<i class="prick" hidden></i></button>`).join('')}</nav>
    <div class="bok-sida"></div>
    <footer class="bok-fot">
      <button class="knapp sekundar" data-ledtrad>${lampa()} Ledtråd <span class="bricka">${f.ledtradar.length - st.ledtradar}</span></button>
      <button class="knapp massing" data-anklaga>Anklaga</button>
    </footer>
  </section></div>`);
  lager.appendChild(el);
  requestAnimationFrame(() => el.classList.add('oppen'));
  const sida = $('.bok-sida', el);
  let aktiv = null;

  let stangd = false;
  const stang = () => { if (stangd) return; stangd = true; el.classList.remove('oppen'); setTimeout(() => el.remove(), 180); spara(); onStang?.(); };
  $('[data-stang]', el).onclick = stang;
  $('[data-anklaga]', el).onclick = () => { if (stangd) return; stangd = true; el.remove(); spara(); onAnklaga?.(); };
  $('[data-ledtrad]', el).onclick = () => oppnaLedtradar(f, st, {
    onAndrat: () => { $('[data-ledtrad] .bricka', el).textContent = f.ledtradar.length - st.ledtradar; },
    onVisaLosning: () => { el.remove(); onVisaLosning?.(); },
  });

  const geFynd = (id) => {
    if (!id || st.fynd.includes(id)) return false;
    st.fynd.push(id); spara();
    toast('Nytt fynd: ' + (fynd[id]?.titel || ''));
    onNyttFynd?.(id);
    prickar();
    return true;
  };
  const ctx = { f, st, geFynd, spara, toast, oppnaFlik: (id) => visa(id) };

  function prickar() {
    const redo = redoSlutsatser(f, st).length > 0;
    for (const b of $$('[data-flik]', el)) {
      const id = b.dataset.flik;
      let p = false;
      if (id === 'slutsatser') p = redo;
      else if (id.startsWith('mek:')) { const m = f.moment.find((x) => x.id === id.slice(4)); p = arUpplast(m, st) && !MEKANIKER[m.mekanik].klar?.(m, st); }
      $('.prick', b).hidden = !p;
    }
  }

  const valjRum = (rumId) => {
    const m = rumMoment(f).find((x) => x.id === rumId);
    if (!m) return;
    if (!arUpplast(m, st)) { toast(m.last_text || 'Rummet är låst ännu.'); return; }
    if (rumId === aktuelltRumId) { stang(); return; }
    if (stangd) return;
    stangd = true;
    el.remove();
    spara();
    onBytRum?.(m);
  };

  function visa(id) {
    aktiv = id;
    const mekAktuell = id.startsWith('mek:') ? f.moment.find((x) => x.id === id.slice(4)) : null;
    $('.bok', el)?.classList.toggle('bred', mekAktuell?.mekanik === 'bildjamforelse');
    $$('[data-flik]', el).forEach((b) => b.setAttribute('aria-selected', b.dataset.flik === id));
    $(`[data-flik="${id}"]`, el)?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
    sida.scrollTop = 0;
    const r = rakning(f, st);
    if (id === 'fynd') {
      const k = kallor(f);
      const lista = st.fynd.filter((fid) => fynd[fid]);
      const topp = `<p class="bok-not"><strong>Fynd ${r.hittat} av ${r.total}</strong> i rummen${r.hittat >= r.total ? ' – allt är hittat ✓' : ''}. Tryck på ett fynd för att koppla det till en person.</p>`;
      if (!lista.length) { sida.innerHTML = topp + '<p class="tomt">Inga fynd än. Gå runt i rummet. När du kommer nära något som går att undersöka syns ett utropstecken – tryck på det.</p>'; return; }
      sida.innerHTML = `${topp}<div class="fyndkort-lista">${lista.map((fid) => {
        const x = fynd[fid];
        const kopp = (st.kopplingar[fid] || []).map((pid) => f.personer.find((p) => p.id === pid)?.namn).filter(Boolean);
        const kalla = k[fid]?.[0];
        return `<button class="fyndkort typ-${x.typ}" data-fynd="${fid}"><span class="fyndikon" aria-hidden="true">${fyndIkon(x, 20)}</span><strong>${esc(x.titel || '')}</strong><span class="fyndtext">${esc(x.text)}</span>${kalla ? `<span class="fyndkalla">${esc(kalla.rumNamn)} · ${esc(kalla.objektNamn)}</span>` : '<span class="fyndkalla">Egen slutsats</span>'}${kopp.length ? `<span class="koppling">↔ ${esc(kopp.join(', '))}</span>` : ''}</button>`;
      }).join('')}</div>`;
      $$('[data-fynd]', sida).forEach((b) => b.onclick = () => koppla(b.dataset.fynd));
    } else if (id === 'slutsatser') {
      renderaSlutsatser(sida, f, st, { geFynd, onAndrat: () => { spara(); prickar(); } });
    } else if (id === 'platser') {
      const steg = nastaSteg(f, st);
      const karta = byggPlanritningSvg(f, r, aktuelltRumId);
      sida.innerHTML = `<div class="platser">
        <p class="mal-rad"><span>Uppdrag</span>${esc(f.intro.uppdrag)}</p>
        ${steg ? `<p class="nasta-steg">➜ ${esc(steg)}</p>` : ''}
        ${karta.svg}
        <ul class="platslista">${rumMoment(f).map((m) => {
          const x = r.perRum[m.id];
          const arHar = m.id === aktuelltRumId;
          const status = !x.upplast ? `<span class="pstatus last">${lasIkon(13)} Låst</span>` : x.hittat >= x.total ? `<span class="pstatus klar">✓ Allt hittat</span>` : `<span class="pstatus kvar">${x.total - x.hittat} kvar</span>`;
          const knapp = onBytRum && x.upplast
            ? (arHar ? '<span class="pstatus har-nu">Här nu</span>' : `<button class="knapp liten sekundar pk-ga" data-ga-rum="${esc(m.id)}">Gå hit</button>`)
            : '';
          return `<li class="${x.upplast ? '' : 'last'}${arHar ? ' aktiv' : ''}"><div><strong>${karta.nummer ? `<span class="pk-nr">${karta.nummer.get(m.id)}</span> ` : ''}${esc(m.namn)}</strong>${!x.upplast ? `<small>${esc(m.last_text || 'Hitta mer för att komma hit.')}</small>` : `<small>${x.hittat} av ${x.total} fynd</small>`}</div><div class="pstatus-rad">${status}${knapp}</div></li>`;
        }).join('')}</ul>
        ${mek.length ? `<ul class="platslista">${mek.map((m) => {
          const upp = arUpplast(m, st), klar = MEKANIKER[m.mekanik].klar?.(m, st);
          return `<li class="${upp ? '' : 'last'}"><div><strong>${esc(m.namn)}</strong><small>${esc(upp ? (klar ? 'Klart.' : (m.payload.kort_instruktion || 'Öppna fliken och arbeta vidare.')) : (m.last_text || 'Låses upp av ett fynd.'))}</small></div>${!upp ? `<span class="pstatus last">${lasIkon(13)}</span>` : klar ? '<span class="pstatus klar">✓</span>' : `<button class="knapp liten sekundar" data-ga="mek:${m.id}">Öppna</button>`}</li>`;
        }).join('')}</ul>` : ''}
        <p class="hjalptext">Siffrorna räknar allt i rummen som ger något till anteckningsboken. Föremål som bara är stämning räknas inte.</p>
        ${onGuide ? '<button class="lank" data-guide>Visa guiden för styrning igen</button>' : ''}
      </div>`;
      $$('[data-ga]', sida).forEach((b) => b.onclick = () => visa(b.dataset.ga));
      $$('[data-ga-rum]', sida).forEach((b) => b.onclick = () => valjRum(b.dataset.gaRum));
      $$('[data-karta-rum]', sida).forEach((g) => {
        const rid = g.dataset.kartaRum;
        g.onclick = () => valjRum(rid);
        g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); valjRum(rid); } };
      });
      const g = $('[data-guide]', sida); if (g) g.onclick = () => { el.remove(); spara(); onGuide(); };
    } else if (id.startsWith('mek:')) {
      const m = f.moment.find((x) => x.id === id.slice(4));
      if (!arUpplast(m, st)) { sida.innerHTML = `<p class="tomt">${esc(m.last_text || 'Du har ännu inte tillräckligt underlag. Undersök platsen först.')}</p>`; return; }
      MEKANIKER[m.mekanik].rendera(sida, m, ctx);
    } else if (id === 'personer') {
      sida.innerHTML = `<ul class="personer">${f.personer.map((p) => {
        const kopplade = Object.entries(st.kopplingar).filter(([, ps]) => ps.includes(p.id)).map(([fid]) => fynd[fid]?.titel).filter(Boolean);
        return `<li>${medaljong(p)}<div><strong>${esc(p.namn)}</strong> <em>${esc(p.roll)}</em><br><span>${esc(p.beskrivning || '')}</span>${kopplade.length ? `<span class="koppling">Dina kopplingar: ${esc(kopplade.join(' · '))}</span>` : ''}</div></li>`;
      }).join('')}</ul>`;
    } else if (id === 'anteckningar') {
      sida.innerHTML = `<label class="bok-not" for="egna">Egna anteckningar – sparas automatiskt.</label><textarea id="egna" class="egna" rows="12" placeholder="Misstankar, tider, frågor …">${esc(st.anteckningar || '')}</textarea>`;
      $('#egna', sida).oninput = (e) => { st.anteckningar = e.target.value; spara(); };
    }
    if (banner && !visa.bannerVisad) {
      visa.bannerVisad = true;
      sida.prepend(html(`<div class="bok-banner"><strong>Din anteckningsbok.</strong> Under <em>Fynd</em> samlas allt du hittar. <em>Slutsatser</em> hjälper dig att koppla ihop fynden steg för steg, och <em>Platser</em> visar vilka rum som har fynd kvar. När du vet vem det är trycker du på <em>Anklaga</em>.<button class="knapp liten massing" data-ok>Uppfattat</button></div>`));
      $('.bok-banner [data-ok]', sida).onclick = (e) => e.target.closest('.bok-banner').remove();
    }
    prickar();
  }
  function koppla(fid) {
    const x = fynd[fid];
    const valda = new Set(st.kopplingar[fid] || []);
    const m = modal(`<h3>${esc(x.titel)}</h3><p class="modal-text">${esc(x.text)}</p><p class="bok-not">Koppla fyndet till:</p>
      <div class="chips">${f.personer.map((p) => `<button class="chip ${valda.has(p.id) ? 'vald' : ''}" data-p="${p.id}">${esc(p.namn)}</button>`).join('')}</div>
      <div class="knapprad"><button class="knapp massing" data-stang>Klar</button></div>`, { klass: 'over-bok', onStang: () => { st.kopplingar[fid] = [...valda]; spara(); visa('fynd'); } });
    $$('[data-p]', m.el).forEach((b) => b.onclick = () => { valda.has(b.dataset.p) ? valda.delete(b.dataset.p) : valda.add(b.dataset.p); b.classList.toggle('vald'); });
  }
  $$('[data-flik]', el).forEach((b) => b.onclick = () => visa(b.dataset.flik));
  visa(flikar.some(([id]) => id === flik) ? flik : 'fynd');
  return { stang, visa, el };
}

/** Det gratis tipset, med framsteget i anteckningsbokens pussel. */
function nastaSteg(f, st) { return nastaStegBas(f, st, { framsteg: (m) => MEKANIKER[m.mekanik]?.framsteg?.(m, st) }); }

/**
 * Hjälpen i lampan, som en stege: 1) ett gratis tips om nästa steg, 2) fallets tre ledtrådar, som kostar poäng,
 * 3) hela lösningen. Överst en länk till ”Så löser du ett fall”.
 */
const LEDTRAD_RUBRIK = ['Var du ska titta', 'Frågan att ställa', 'Nästan svaret'];
export function oppnaLedtradar(f, st, { onAndrat, onVisaLosning, onStang } = {}) {
  const rita = () => {
    const tagna = f.ledtradar.slice(0, st.ledtradar);
    const nasta = f.ledtradar[st.ledtradar];
    const kostnad = nasta ? ledtradKostnad(f, st.ledtradar + 1) - ledtradKostnad(f, st.ledtradar) : 0;
    const steg = nastaSteg(f, st);
    return `<h3>${lampa()} Hjälp</h3>
      <p class="hjalp-intro"><button class="lank" data-saloserdu>Så löser du ett fall</button></p>
      <section class="hjalp-steg"><h4><span class="hjalp-nr">1</span> Gratis tips</h4>
        <p class="nasta-steg">➜ ${esc(steg)}</p></section>
      <section class="hjalp-steg"><h4><span class="hjalp-nr">2</span> Ledtrådar <small>kostar poäng – du har ${aktuellPoang(f, st)} av 100</small></h4>
        <p class="bok-not">Tre ledtrådar, var och en tydligare än den förra. De ger aldrig namnet – sista steget tar du själv.</p>
        <ol class="ledtradlista">${tagna.map((l) => {
          const p = ledtradPekare(f, st, l);
          return `<li><span class="niva">${l.niva} · ${LEDTRAD_RUBRIK[l.niva - 1] || 'Ledtråd'}</span>${p ? `<p class="pekare"><strong>Obs:</strong> Du har inte hittat allt som behövs för det här steget än. ${esc(pekarText(p.vag))}</p>` : ''}${esc(l.text)}</li>`;
        }).join('') || '<li class="tom">Du har inte tagit någon ledtråd ännu.</li>'}</ol>
        <div class="knapprad">${nasta ? `<button class="knapp massing" data-ta>Ta ledtråd ${st.ledtradar + 1} (−${kostnad} poäng)</button>` : '<p class="bok-not">Alla tre ledtrådar är tagna.</p>'}</div>
      </section>
      ${onVisaLosning ? '<section class="hjalp-steg sista"><h4><span class="hjalp-nr">3</span> Lösningen</h4><p class="visa-losning"><button class="lank" data-losning>Jag ger upp – visa lösningen</button></p></section>' : ''}
      <div class="knapprad"><button class="knapp sekundar" data-stang>Stäng</button></div>`;
  };
  const m = modal(rita(), { klass: 'over-bok ledtradar', onStang });
  const koppla = () => {
    const b = $('[data-ta]', m.el);
    $$('[data-stang]', m.el).forEach((x) => x.onclick = m.stang);
    if (b) b.onclick = async () => {
      const kostnad = ledtradKostnad(f, st.ledtradar + 1) - ledtradKostnad(f, st.ledtradar);
      if (!(await bekrafta(`Ta ledtråd ${st.ledtradar + 1}? Den kostar ${kostnad} poäng.`, { ja: 'Ta ledtråden' }))) return;
      st.ledtradar++; spara(); onAndrat?.();
      $('.modal', m.el).innerHTML = rita(); koppla();
    };
    const sld = $('[data-saloserdu]', m.el);
    if (sld) sld.onclick = () => visaSaLoserDu();
    const l = $('[data-losning]', m.el);
    if (l) l.onclick = async () => {
      if (!(await bekrafta('Visa hela lösningen? Fallet räknas då som olöst, men du kan spela det igen senare.', { ja: 'Visa lösningen' }))) return;
      m.el.remove(); onVisaLosning?.();
    };
  };
  koppla();
  return m;
}
export { ledtradKostnad };
