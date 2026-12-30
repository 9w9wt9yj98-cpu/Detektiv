// Utredningen: förstapersonsvy i 3D med HUD, inspektionskort, anteckningsbok, ledtrådar och anklagelse.
import { laddaFall, fyndMap, rumMoment, arUpplast, objektUpplast, fallTitel, materialMap, objektGer, rakning, uppdateraHarlett, kallor, arEgennamn, rumI } from '../motor/fall.js';
import { fallData, spara, installningar } from '../motor/lagring.js';
import { MAX_FEL } from '../motor/poang.js';
import { bokMoment } from '../mekaniker/index.js';
import { oppnaAnteckningsbok, oppnaLedtradar } from './anteckningsbok.js';
import { oppnaAnklagelse, avslutaFall } from './anklagelse.js';
import { oppnaForhor } from './forhor.js';
import { forhorKlart, fragaOppen } from '../motor/forhor.js';
import { startaHandledning } from './handledning.js';
import { esc, modal, toast, doljToast, lampa, bokIkon, hemIkon, ljudIkon, sokIkon, dorrIkon, lasIkon, fyndIkon, medaljong, $ } from './gemensamt.js';
import * as ljud from '../ljud.js';

function webglFinns() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
/** Tar bort sparade id:n som inte längre finns i fallet (om fallets JSON har ändrats sedan utredningen sparades). */
function rensaOkanda(f, st) {
  const kanda = new Set([...f.fynd.map((x) => x.id), ...Object.keys(materialMap(f))]);
  const objekt = new Set();
  for (const m of rumMoment(f)) for (const o of m.payload.rum.objekt || []) { objekt.add(o.id); objekt.add(`${m.id}:${o.id}`); }
  st.fynd = st.fynd.filter((x) => kanda.has(x));
  st.material = (st.material || []).filter((x) => kanda.has(x));
  st.inspekterade = st.inspekterade.filter((x) => objekt.has(x));
}
const UTAN_3D = 'Spelet behöver WebGL för att visa rummen, men det gick inte att starta här. Prova att starta om webbläsaren, stänga andra appar eller slå på maskinvaruacceleration. Din utredning är sparad.';
const MATERIAL_ETIKETT = { utsaga: 'Utsaga', dokument: 'Dokument', bild: 'Bild', kort: 'Tidskort' };

export async function visaUtredning(app, id, { avbruten = () => false } = {}) {
  const f = await laddaFall(id);
  if (avbruten()) return null;
  const st = fallData(id);
  rensaOkanda(f, st);
  if (st.status === 'lost' || st.status === 'misslyckad') { location.hash = `#/fall/${id}/upplosning`; return null; }
  if (st.status !== 'pagaende') { st.status = 'pagaende'; spara(); }
  const fynd = fyndMap(f);
  const material = materialMap(f);
  const rum = rumMoment(f);
  const idAntal = new Map();
  for (const m of rum) for (const o of m.payload.rum.objekt || []) idAntal.set(o.id, (idAntal.get(o.id) || 0) + 1);
  const dubblaId = new Set([...idAntal].filter(([, n]) => n > 1).map(([oid]) => oid));
  const arInspekterad = (rumId, def) => {
    const nyckel = `${rumId}:${def.id}`;
    return st.inspekterade.includes(nyckel) || (!dubblaId.has(def.id) && st.inspekterade.includes(def.id));
  };
  const inspekteradeSet = () => {
    const s = new Set(st.inspekterade);
    for (const m of rum) for (const o of m.payload.rum.objekt || []) {
      if (arInspekterad(m.id, o)) { s.add(`${m.id}:${o.id}`); if (!dubblaId.has(o.id)) s.add(o.id); }
    }
    return s;
  };
  uppdateraHarlett(f, st);
  document.title = fallTitel(f) + ' · Detektiv';
  const touch = matchMedia('(pointer: coarse)').matches;

  app.innerHTML = `<div class="utredning" style="--accent:${esc(f.meta.accentfarg)}">
    <header class="hud-topp">
      <a class="ikonknapp" href="#/fall/${id}" aria-label="Till fallets presentation">${hemIkon()}</a>
      <button class="hud-titel hud-titel-knapp" data-karta aria-label="Öppna karta och platser"><h1><span class="fallnr">Fall ${f.nummer} – </span>${esc(f.meta.titel)}</h1><span class="rumnamn"></span></button>
      <button class="ikonknapp ljudknapp" data-ljud></button>
      <button class="ikonknapp" data-ledtrad aria-label="Hjälp: gratis tips och ledtrådar">${lampa()}<span class="bricka"></span></button>
      <button class="ikonknapp liten-bok" data-bok aria-label="Öppna anteckningsboken">${bokIkon()}<span class="bricka fyndantal"></span></button>
      <div class="hud-mal"><span class="mal">${esc(f.meta.mal || f.intro.uppdrag)}</span><button class="raknare" data-platser aria-label="Visa platser och fynd kvar"></button></div>
    </header>
    <div class="rum3d"></div>
    <div class="vinjett" aria-hidden="true"></div>
    <button class="fokus-knapp" data-fokus hidden></button>
    <div class="hud-botten">
      <p class="hud-tips"></p>
      <button class="knapp massing anklaga-knapp" data-anklaga>Anklaga<small></small></button>
    </div>
  </div>`;
  const behallare = $('.rum3d', app);
  const ljudKnapp = $('[data-ljud]', app);
  const visaLjud = () => { const pa = ljud.arPa(); ljudKnapp.innerHTML = ljudIkon(pa, 19); ljudKnapp.setAttribute('aria-label', pa ? 'Stäng av ljudet' : 'Sätt på ljudet'); ljudKnapp.setAttribute('aria-pressed', String(pa)); };
  ljudKnapp.onclick = () => { ljud.satt(!ljud.arPa()); visaLjud(); };
  visaLjud();
  const ljudLista = (r) => {
    const lista = [...(r?.ljud || [])];
    const harStorm = lista.some((x) => (typeof x === 'string' ? x : x.typ) === 'storm');
    const harRegn = lista.some((x) => (typeof x === 'string' ? x : x.typ) === 'regn');
    const harStormFonster = (r?.objekt || []).some((o) => o.typ === 'stormfonster' || o.typ === 'lanternglas');
    if (harStorm && !harRegn && harStormFonster) lista.push({ typ: 'regn', styrka: 0.45 });
    return lista;
  };
  const dorrPan = (dorrNyckel) => {
    const post = motor?.hittaInteraktiv?.(dorrNyckel);
    if (!post || !motor?.kamera) return 0;
    const dx = post.halo.position.x - motor.kamera.position.x;
    const dz = post.halo.position.z - motor.kamera.position.z;
    const d = Math.max(0.2, Math.hypot(dx, dz));
    return Math.max(-0.75, Math.min(0.75, (dx * Math.cos(motor.yaw) - dz * Math.sin(motor.yaw)) / d));
  };
  const uppdateraHud = () => {
    $('[data-ledtrad] .bricka', app).textContent = f.ledtradar.length - st.ledtradar;
    const r = rakning(f, st);
    $('.fyndantal', app).textContent = r.hittat; // samma tal som i ”Fynd x/y”
    const rk = $('[data-platser]', app);
    rk.textContent = `Fynd ${r.hittat}/${r.total}`;
    rk.classList.toggle('klar', r.hittat >= r.total);
    const x = r.perRum[aktuelltRum?.id];
    // Namnet kortas med … om det inte får plats; räknaren syns alltid och raden bryts aldrig.
    $('.rumnamn', app).innerHTML = x ? `<span class="rn-namn">${esc(x.namn)}</span><span class="rn-kvar"> · ${x.hittat >= x.total ? 'allt hittat ✓' : `${x.total - x.hittat} kvar`}</span>` : '';
    const kvar = MAX_FEL - st.fel.length;
    $('.anklaga-knapp small', app).textContent = `${kvar} försök`;
  };
  let aktuelltRum = rum.find((m) => m.id === st.rum && arUpplast(m, st)) || rum[0];
  uppdateraHud();

  const visaUtan3D = () => {
    behallare.innerHTML = `<div class="papperskort utan3d" role="alert"><h2>3D-vyn kunde inte startas</h2><p>${esc(UTAN_3D)}</p>
      <div class="knapprad"><button class="knapp massing" data-forsok>Försök igen</button><a class="knapp sekundar" href="#/fall/${id}">Till fallet</a></div></div>`;
    $('[data-forsok]', behallare).onclick = () => location.reload();
    return null;
  };
  if (!webglFinns()) return visaUtan3D();
  const { Rum3D } = await import('../tre/motor3d.js');
  if (avbruten()) return null;
  let modalOppen = 0;
  let nyttToastTimer = null;
  const pausa = () => { modalOppen++; doljToast(); motor.pausa(); fokusKnapp.hidden = true; };
  const fortsatt = () => { modalOppen = Math.max(0, modalOppen - 1); if (!modalOppen) { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); motor.slutaSamtal(); motor.starta(); } uppdateraHud(); uppdateraForhorda(); visaFokus(motor.fokus?.def || null, motor.fokus?.nyckel || null); };

  const fokusKnapp = $('[data-fokus]', app);
  let fokusDef = null, fokusNyckel = null;
  function visaFokus(def, nyckel = null) {
    fokusDef = def; fokusNyckel = nyckel;
    if (!def || modalOppen) { fokusKnapp.hidden = true; return; }
    const ds = motor?.dorrStatus?.(nyckel || def.id);
    let ikon = def.funktion === 'anteckningsbok' ? bokIkon() : def.gar_till ? dorrIkon(18) : sokIkon(18);
    let namn = def.funktion === 'anteckningsbok' ? 'Öppna anteckningsboken' : (def.interaktiv?.namn || (def.gar_till ? 'Dörren' : 'Föremålet'));
    const forhor = def.interaktiv?.forhor && objektUpplast(def, st);
    if (forhor) namn = `Förhör ${arEgennamn(f, namn) ? namn : namn.charAt(0).toLowerCase() + namn.slice(1)}`;
    let klar = forhor ? forhorKlart(def, st) : arInspekterad(aktuelltRum.id, def) && !def.funktion && !def.gar_till;
    if (ds) {
      const ger = objektGer(def);
      const harNytt = ger.fynd.some((fid) => !st.fynd.includes(fid)) || ger.material.some((mid) => !st.material.includes(mid));
      const mal = def.gar_till ? f.moment.find((m) => m.id === def.gar_till) : null;
      if (harNytt) { ikon = sokIkon(18); }
      else if (mal && !arUpplast(mal, st)) { ikon = lasIkon(16); }
      else {
        ikon = dorrIkon(18);
        namn = `${ds.oppen ? 'Stäng' : 'Öppna'} ${namn.charAt(0).toLowerCase() + namn.slice(1)}`;
      }
      klar = false;
    }
    fokusKnapp.innerHTML = `<span class="fokus-ikon" aria-hidden="true">${ikon}</span> <span>${esc(namn)}${klar ? ` <small>(${forhor ? 'förhörd' : 'undersökt'})</small>` : ''}</span>`;
    fokusKnapp.classList.toggle('undersokt', klar);
    fokusKnapp.hidden = false;
  }
  fokusKnapp.onclick = () => { if (fokusDef) inspektera(fokusDef, { nyckel: fokusNyckel }); };

  const bytAktivtRum = (rumId, { tyst = false } = {}) => {
    const m = rum.find((x) => x.id === rumId);
    if (!m || m === aktuelltRum) return;
    aktuelltRum = m;
    st.rum = m.id;
    ljud.spelaRum(ljudLista(m.payload.rum));
    spara();
    uppdateraHud();
    if (!tyst) toast(m.namn);
  };

  let motor;
  try {
    motor = new Rum3D(behallare, {
      onInspektera: inspektera,
      onMeddelande: toast,
      onFokus: visaFokus,
      onSteg: (golv) => ljud.fotsteg(golv),
      onBytRum: bytAktivtRum,
      onLyssnare: (pos, yaw, kallor) => ljud.uppdateraLyssnare(pos, yaw, kallor),
    });
  } catch (e) { console.error(e); behallare.innerHTML = ''; return visaUtan3D(); }

  const forhorda = rum.flatMap((m) => (m.payload.rum.objekt || []).filter((o) => o.interaktiv?.forhor).map((o) => ({ m, o })));
  /** Markören ovanför den som förhörs släcks när inget nytt finns att fråga, och tänds igen när en ny fråga öppnas. */
  function uppdateraForhorda() { for (const { m, o } of forhorda) if (objektUpplast(o, st)) motor.markera(motor.husLage ? `${m.id}:${o.id}` : o.id, forhorKlart(o, st)); }

  function laddaRum(m, { anvandSparad = false } = {}) {
    aktuelltRum = m;
    st.rum = m.id;
    const inspekterade = inspekteradeSet();
    if (f.planritning && f.planritning.rum?.[m.id]) {
      if (!motor.husLage) {
        motor.laddaHus(f.planritning, rum, { startRumId: m.id, inspekterade, position: anvandSparad && st.position ? st.position : null, fallId: f.id });
      } else {
        motor.bytRum(m.id);
      }
    } else {
      motor.ladda(m.payload.rum, { inspekterade, position: anvandSparad && st.position ? st.position : null, fallId: f.id, rumId: m.id });
      // Den verkliga stilen: hämta modellerna för rummen som dörrarna här leder till.
      motor.forladda(m.payload.rum.objekt.filter((o) => o.gar_till).map((o) => f.moment.find((x) => x.id === o.gar_till)?.payload?.rum).filter(Boolean), { fallId: f.id });
    }
    ljud.spelaRum(ljudLista(m.payload.rum));
    spara();
    uppdateraHud();
    uppdateraForhorda();
  }
  laddaRum(aktuelltRum, { anvandSparad: true });
  motor.starta();
  // Webbläsare tillåter ljud först efter ett tryck eller en tangent.
  const vakna = () => ljud.vakna();
  window.addEventListener('pointerdown', vakna); window.addEventListener('keydown', vakna);

  const lasbara = rum.flatMap((m) => (m.payload.rum.objekt || []).filter((o) => o.interaktiv?.kraver).map((o) => ({ m, o, nyckel: `obj:${m.id}:${o.id}` })));
  // Frågor som väntar på ett fynd. De som bygger på personens egna svar syns direkt i samtalet och behöver inget meddelande.
  const foljdfragor = forhorda.flatMap(({ m, o }) => o.interaktiv.forhor.fragor.filter((q) => q.kraver).map((q) => ({ m, o, q, nyckel: `fraga:${m.id}:${o.id}:${q.id}` })));
  function upplasta() { return new Set([...f.moment.filter((m) => arUpplast(m, st)).map((m) => m.id), ...lasbara.filter((x) => objektUpplast(x.o, st)).map((x) => x.nyckel),
    ...foljdfragor.filter((x) => fragaOppen(x.q, st)).map((x) => x.nyckel)]); }
  function nyaUpplasningar(fore) {
    for (const m of f.moment) {
      if (!fore.has(m.id) && arUpplast(m, st)) {
        if (m.mekanik === 'scen') toast(`Ny plats öppnad: ${m.namn}`);
        else toast(`Nytt i anteckningsboken: ${m.namn}`);
      }
    }
    for (const x of lasbara) if (!fore.has(x.nyckel) && arUpplast(x.m, st) && objektUpplast(x.o, st)) toast(x.o.interaktiv.upplast_text || `${x.o.interaktiv.namn} har mer att berätta.`);
    // Personen nämns inte vid namn: meddelandet får aldrig råka peka ut den skyldige.
    const ny = foljdfragor.find((x) => !fore.has(x.nyckel) && x.o.id !== iForhor && arUpplast(x.m, st) && fragaOppen(x.q, st));
    if (ny) toast(`Du har en ny fråga att ställa ${rumI(ny.m)}.`);
  }

  let guide = null;
  let iForhor = null; // id på den som förhörs just nu
  function forhor(def, nyckel) {
    modalOppen++; doljToast(); fokusKnapp.hidden = true;
    iForhor = def.id;
    motor.borjaSamtal(nyckel);
    motor.reageraPerson?.(nyckel);
    let fore = upplasta();
    oppnaForhor(f, st, def, {
      ge: (fids, mids) => {
        const nya = [...fids.filter((x) => !st.fynd.includes(x)), ...mids.filter((x) => !st.material.includes(x))];
        for (const x of nya) (fynd[x] ? st.fynd : st.material).push(x);
        return [...nya, ...uppdateraHarlett(f, st)];
      },
      onSvar: ({ nytt, genombrott }) => {
        motor.reageraPerson?.(nyckel);
        if (genombrott || nytt.some((x) => fynd[x])) ljud.effekt('fynd');
        nyaUpplasningar(fore); fore = upplasta();
        uppdateraHud();
        if (nytt.length) guide?.hande('inspektion');
      },
      onStang: () => { iForhor = null; fortsatt(); },
    });
  }
  function inspektera(def, { nyckel = null, tvingaKort = false } = {}) {
    if (def.funktion === 'anteckningsbok') { oppnaBok(); return; }
    // Låst person/föremål: visa `last_text`, ge inget och låt markören vara kvar.
    const holler = !objektUpplast(def, st);
    const i = holler ? { ...def.interaktiv, text: def.interaktiv.last_text } : def.interaktiv || {};
    if (!holler && i.forhor) { forhor(def, nyckel || `${aktuelltRum.id}:${def.id}`); return; }
    const fore = upplasta();
    const ger = holler ? { fynd: [], material: [] } : objektGer(def);
    const nya = ger.fynd.filter((fid) => !st.fynd.includes(fid));
    const nyaM = ger.material.filter((mid) => !st.material.includes(mid));
    const gamla = ger.fynd.length + ger.material.length - nya.length - nyaM.length;
    const mal = def.gar_till ? f.moment.find((m) => m.id === def.gar_till) : null;
    const malOppet = mal && arUpplast(mal, st);
    const dorrNyckel = nyckel || `${aktuelltRum.id}:${def.id}`;
    const ds = motor.dorrStatus?.(dorrNyckel) || null;
    const markeraInspekterad = () => {
      if (!st.inspekterade.includes(dorrNyckel)) st.inspekterade.push(dorrNyckel);
      if (!dubblaId.has(def.id) && !st.inspekterade.includes(def.id)) st.inspekterade.push(def.id);
      motor.markera(dorrNyckel);
    };

    // I husläge: en redan undersökt upplåst dörr öppnas/stängs direkt utan modal!
    if (ds && !tvingaKort && !nya.length && !nyaM.length) {
      if (mal && !malOppet) {
        motor.skakaDorr(dorrNyckel);
        ljud.effekt('last', dorrPan(dorrNyckel));
      } else {
        const nyOpp = motor.oppnaDorr(dorrNyckel);
        if (nyOpp !== null) {
          ljud.effekt(nyOpp ? 'dorr' : 'dorr-stang', dorrPan(dorrNyckel));
          markeraInspekterad();
          spara();
          visaFokus(motor.fokus?.def || def, motor.fokus?.nyckel || dorrNyckel);
        }
        return;
      }
    }

    st.fynd.push(...nya);
    st.material.push(...nyaM);
    const harlett = uppdateraHarlett(f, st);
    if (!holler) markeraInspekterad();
    spara();
    const malOppetEfter = mal && arUpplast(mal, st);
    if (ds && mal && !malOppetEfter) { motor.skakaDorr(dorrNyckel); ljud.effekt('last', dorrPan(dorrNyckel)); }
    if (def.typ === 'person') motor.reageraPerson?.(dorrNyckel);
    pausa();
    const citat = nyaM.filter((mid) => material[mid]?.typ === 'utsaga');
    const ovrigt = [...nyaM.filter((mid) => material[mid]?.typ !== 'utsaga'), ...harlett];
    const person = def.typ === 'person'
      ? (f.personer || []).find((p) => p.id === def.id)
        || (f.personer || []).find((p) => i.namn && p.namn && (i.namn.toLowerCase().includes(p.namn.toLowerCase()) || p.namn.toLowerCase().includes(i.namn.toLowerCase())))
        || { namn: i.namn || 'Person' }
      : null;
    const kat = person ? 'Vittnesmål' : (ds || def.gar_till) ? 'Dörr & passage' : 'Observation & bevis';
    const rubrik = person
      ? `<p class="inspektion-kat">${kat}</p><div class="inspektion-person">${medaljong(person)}<div><h3>${esc(i.namn || person.namn)}</h3>${person.roll ? `<p class="person-roll">${esc(person.roll)}</p>` : ''}</div></div>`
      : `<p class="inspektion-kat">${kat}</p><h3>${esc(i.namn || 'Föremål')}</h3>`;
    const gaText = ds ? 'Öppna dörren →' : `Gå till ${esc(mal?.namn || '')} →`;
    const m = modal(`<div class="inspektion">
      ${rubrik}
      ${i.text ? `<p class="modal-text">${esc(i.text)}</p>` : ''}
      ${citat.map((mid) => `<blockquote class="replik">${esc(material[mid].text)}</blockquote>`).join('')}
      ${nya.length || nyaM.length || harlett.length ? `<div class="nytt-fynd"><span>Nytt i anteckningsboken</span>
        ${nya.map((fid) => `<div class="fyndrad"><span class="fyndikon">${fyndIkon(fynd[fid], 16)}</span> ${esc(fynd[fid].titel)}</div>`).join('')}
        ${citat.length ? `<div class="fyndrad"><span class="fyndikon-tag">Utsaga</span> ${citat.length} ${citat.length === 1 ? 'utsaga' : 'utsagor'} till förhörsprotokollet</div>` : ''}
        ${ovrigt.map((mid) => `<div class="fyndrad"><span class="fyndikon-tag">${esc(MATERIAL_ETIKETT[material[mid].typ] || 'Akt')}</span> ${esc(material[mid].titel || material[mid].person || '')}</div>`).join('')}
      </div>` : ''}
      ${!nya.length && !nyaM.length && gamla ? '<p class="bok-not">Redan antecknat.</p>' : ''}
      ${mal && !malOppetEfter ? `<p class="last">${esc(mal.last_text || 'Du har ingen anledning att gå dit än.')}</p>` : ''}
      <div class="knapprad">
        ${mal && malOppetEfter ? `<button class="knapp massing" data-ga>${gaText}</button>` : ''}
        <button class="knapp ${mal && malOppetEfter ? 'sekundar' : 'massing'}" data-stang>Fortsätt undersöka</button>
      </div></div>`, { klass: 'inspektionskort', onStang: fortsatt });
    const ga = $('[data-ga]', m.el);
    if (nya.length || nyaM.length || harlett.length) ljud.effekt('fynd');
    if (ga) ga.onclick = () => {
      m.el.remove();
      ljud.effekt('dorr', dorrPan(dorrNyckel));
      if (ds) {
        motor.oppnaDorr(dorrNyckel, { tvinga: true });
      } else {
        laddaRum(mal);
        toast(mal.namn);
      }
      fortsatt();
    };
    if (nya.length || nyaM.length) { app.querySelector('.liten-bok').classList.add('puls'); setTimeout(() => app.querySelector('.liten-bok')?.classList.remove('puls'), 1600); }
    nyaUpplasningar(fore);
    uppdateraHud();
    if (nya.length || nyaM.length) guide?.hande('inspektion');
  }

  function forvaldFlik() {
    const mek = bokMoment(f).filter((m) => arUpplast(m, st));
    if (mek.length && !st.besoktaFlikar?.includes('mek:' + mek[0].id)) return 'mek:' + mek[0].id;
    return 'fynd';
  }
  function oppnaBok(flik) {
    pausa();
    ljud.effekt('sida');
    const fore = upplasta();
    guide?.hande('bok');
    const valdFlik = flik || forvaldFlik();
    st.besoktaFlikar ||= [];
    if (!st.besoktaFlikar.includes(valdFlik)) st.besoktaFlikar.push(valdFlik);
    oppnaAnteckningsbok(f, st, {
      flik: valdFlik,
      aktuelltRumId: aktuelltRum?.id || null,
      banner: !installningar().settBokBanner && (installningar().settBokBanner = true),
      onStang: () => { uppdateraHarlett(f, st); nyaUpplasningar(fore); fortsatt(); },
      onBytRum: (malRum) => {
        laddaRum(malRum);
        fortsatt();
        toast(malRum.namn);
      },
      onAnklaga: () => { fortsatt(); anklaga(); },
      onNyttFynd: () => {
        const nya = uppdateraHarlett(f, st);
        if (nya.length) { clearTimeout(nyttToastTimer); nyttToastTimer = setTimeout(() => toast(`Nytt i anteckningsboken: ${nya.map((x) => material[x]?.titel || 'en utsaga').join(', ')}`), 2700); }
        uppdateraHud();
      },
      onVisaLosning: visaLosning,
      onGuide: () => { fortsatt(); startaGuide(); },
    });
    spara();
  }
  function anklaga() {
    pausa();
    oppnaAnklagelse(f, st, {
      onTillbaka: fortsatt,
      onAvslutat: () => { location.hash = `#/fall/${id}/upplosning`; },
    });
  }
  function visaLosning() {
    avslutaFall(f, st, { losta: false, visad: true });
    location.hash = `#/fall/${id}/upplosning`;
  }
  $('[data-bok]', app).onclick = () => oppnaBok();
  $('[data-platser]', app).onclick = () => oppnaBok('platser');
  $('[data-karta]', app).onclick = () => oppnaBok('platser');
  $('[data-ledtrad]', app).onclick = () => {
    lampKnapp.classList.remove('fastnat'); doljToast();
    pausa();
    oppnaLedtradar(f, st, { onAndrat: uppdateraHud, onVisaLosning: visaLosning, onStang: fortsatt });
  };
  $('[data-anklaga]', app).onclick = anklaga;

  // Handledning första gången (eller på begäran från boken)
  function startaGuide() {
    guide?.avbryt?.();
    const k = kallor(f);
    let mal = f.meta.handledning_mal;
    if (!mal || !aktuelltRum.payload.rum.objekt.some((o) => o.id === mal)) mal = Object.values(k).flat().find((x) => x.rum === aktuelltRum.id)?.objekt;
    guide = startaHandledning({ app, motor, f, mal, touch, onKlar: () => { installningar().handledningKlar = true; spara(); guide = null; } });
  }
  if (!installningar().handledningKlar) startaGuide();
  else if (!st.tid) toast('Uppdrag: ' + (f.meta.mal || f.intro.uppdrag));

  // Fastnat? Har spelaren inte kommit vidare på FASTNAT_SEK sekunder (aktiv tid, också i anteckningsboken) börjar
  // lampan pulsera och ett meddelande pekar på det gratis tipset – när spelaren är tillbaka i rummet. En gång per
  // gång man fastnar; nästa framsteg nollställer.
  const FASTNAT_SEK = 240;
  const lampKnapp = $('[data-ledtrad]', app);
  const framstegsNyckel = () => [st.fynd.length, st.material.length, Object.keys(st.slutsatser || {}).length, st.ledtradar,
    st.rutnatLost ? 1 : 0, JSON.stringify(st.mek || {}), JSON.stringify(st.rutnat || {}), (st.anteckningar || '').length].join('|');
  let senast = framstegsNyckel(), utanFramsteg = 0, signalerat = false;
  function kollaFastnat() {
    const n = framstegsNyckel();
    if (n !== senast) { senast = n; utanFramsteg = 0; signalerat = false; lampKnapp.classList.remove('fastnat'); return; }
    if (++utanFramsteg < (window.__detektiv?.fastnatEfter ?? FASTNAT_SEK) || signalerat || modalOppen) return;
    signalerat = true;
    lampKnapp.classList.add('fastnat');
    toast('Fastnat? Tryck på lampan – där finns ett gratis tips om vad du kan göra härnäst.');
  }

  // Tid och position sparas löpande (position bara på riktigt rumsgolv, inte i trappor/dörrtrösklar)
  let tick = 0;
  const sparaPosition = () => { if (!motor.samtal && motor.iAktivtRum()) st.position = motor.position(); };
  const timer = setInterval(() => {
    if (document.hidden) return;
    kollaFastnat();
    if (!motor.kor) return;
    st.tid += 1000;
    if (++tick % 5 === 0) { sparaPosition(); spara(); }
  }, 1000);

  // Testkrokar (används av Playwright-testerna)
  window.__detektiv = {
    motor, st, f,
    rum: () => aktuelltRum.id,
    byt: (mid) => {
      const m = f.moment.find((x) => x.id === mid);
      if (m) laddaRum(m);
    },
    inspektera: (oid, opts) => {
      const o = aktuelltRum.payload.rum.objekt.find((x) => x.id === oid);
      if (o) inspektera(o, { nyckel: `${aktuelltRum.id}:${oid}`, ...(opts || {}) });
    },
  };

  return () => {
    clearInterval(timer);
    clearTimeout(nyttToastTimer);
    window.removeEventListener('pointerdown', vakna); window.removeEventListener('keydown', vakna);
    ljud.lamna();
    try { sparaPosition(); } catch { /* ignore */ }
    spara();
    guide?.avbryt?.();
    motor.forstor();
    delete window.__detektiv;
  };
}
