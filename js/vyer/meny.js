import { laddaIndex, laddaFall } from '../motor/fall.js';
import { las, nollstallAllt, exporteraSparning, granskaSparning, importeraSparning } from '../motor/lagring.js';
import { totalGlas, rang, kapitelStatus } from '../motor/poang.js';
import { esc, glasRad, bekrafta, modal, toast, $ } from './gemensamt.js';
import { VERSION } from '../version.js';
import { VERKLIG } from '../tre/stil.js';

/** ”Kapitel I – Aspirant” → ”kapitel I” */
const kortTitel = (t) => (t.split(' – ')[0] || t).replace(/^Kapitel/, 'kapitel');
const LANGD = { kort: 'Kort', medel: 'Medel', lang: 'Lång' };

export async function visaMeny(app) {
  const idx = await laddaIndex();
  const data = las();
  const glas = totalGlas(data);
  const r = rang(glas);
  // Menyn läser kortens metadata direkt ur fall/index.json för att slippa hämta alla fulla fallfiler.
  // Saknar en post meta (t.ex. under utveckling) hämtas fallet som reserv.
  const poster = idx.kapitel.flatMap((k) => k.fall).filter((p) => !p.kommer);
  const laddade = new Map(poster.filter((p) => p.meta).map((p) => [p.id, { id: p.id, nummer: p.nummer, meta: p.meta }]));
  const saknarMeta = poster.filter((p) => !p.meta);
  if (saknarMeta.length) {
    const reserv = await Promise.all(saknarMeta.map((p) => laddaFall(p.id).then((f) => [p.id, f], (e) => { console.warn('Fallet kunde inte läsas', p.id, e); return [p.id, null]; })));
    for (const [id, f] of reserv) laddade.set(id, f);
  }
  const kort = [];
  const kapStatus = kapitelStatus(idx, data);
  // Ett fall som spelaren redan har påbörjat stängs aldrig, även om kapitlet annars är låst.
  const paborjat = (id) => !!data.fall[id] && data.fall[id].status !== 'ny';
  for (const [ki, kap] of idx.kapitel.entries()) {
    const { oppet, krav, foregaende } = kapStatus[ki];
    kort.push(`<h2 class="kapitel">${esc(kap.titel)}</h2>`);
    const rangText = krav && glas < krav.krav ? ` – eller när du når rangen ${esc(krav.namn)} (${krav.krav - glas} förstoringsglas kvar)` : '';
    const lasText = oppet ? '' : `Öppnas när ${esc(kortTitel(foregaende.titel))} är avslutat${rangText}.`;
    if (!oppet) kort.push(`<p class="kapitel-las">🔒 ${lasText} Ett fall räknas som avslutat när du har löst det eller valt att se lösningen.</p>`);
    for (const post of kap.fall) {
      if (post.kommer) {
        kort.push(`<div class="fallkort kommer"><div class="fallkort-nr">${post.nummer}</div><div class="fallkort-text"><h3>${esc(post.titel)}</h3><p class="meta">Akten är ännu förseglad</p></div><div class="sigill" aria-hidden="true">✶</div></div>`);
        continue;
      }
      const f = laddade.get(post.id);
      if (!f) {
        kort.push(`<div class="fallkort kommer"><div class="fallkort-nr">${post.nummer}</div><div class="fallkort-text"><h3>Akten kunde inte läsas</h3><p class="meta">Kontrollera anslutningen och ladda om sidan.</p></div></div>`);
        continue;
      }
      const st = data.fall[f.id];
      if (!oppet && !paborjat(f.id)) {
        kort.push(`<div class="fallkort last" style="--accent:${esc(f.meta.accentfarg || '#7a2e1f')}" aria-disabled="true">
          <div class="fallkort-bild" data-omslag="${esc(f.meta.omslag)}"></div>
          <div class="fallkort-nr">${f.nummer}</div>
          <div class="fallkort-text"><h3>${esc(f.meta.titel)}</h3><p class="meta">${esc(f.meta.miljo)} · ${esc(f.meta.epok)}</p>
          <div class="fallkort-status"><span class="status">🔒 Låst</span></div></div></div>`);
        continue;
      }
      let status = '<span class="status ny">Ny akt</span>';
      if (st?.basta) status = glasRad(st.basta.glas, 3, 20);
      else if (st?.status === 'misslyckad') status = '<span class="status">Olöst</span>';
      if (st?.status === 'pagaende') status += ' <span class="status pagar">Pågår</span>';
      kort.push(`<a class="fallkort" href="#/fall/${f.id}" style="--accent:${esc(f.meta.accentfarg || '#7a2e1f')}">
        <div class="fallkort-bild" data-omslag="${esc(f.meta.omslag)}"></div>
        <div class="fallkort-nr">${f.nummer}</div>
        <div class="fallkort-text">
          <h3>${esc(f.meta.titel)}</h3>
          <p class="meta">${esc(f.meta.miljo)} · ${esc(f.meta.epok)}</p>
          <p class="meta">${LANGD[f.meta.langd]} (${f.meta.uppskattad_tid_min.join('–')} min) · Svårighet ${'●'.repeat(f.meta.svarighet)}${'○'.repeat(5 - f.meta.svarighet)}</p>
          <div class="fallkort-status">${status}</div>
        </div></a>`);
    }
  }
  app.innerHTML = `<div class="sida meny">
    <header class="meny-huvud">
      <div class="emblem" aria-hidden="true">${glasRad(1, 1, 44)}</div>
      <h1>Detektiv</h1>
      <p class="undertitel">Fall att lösa med logik och observation</p>
      <div class="rang"><span>Rang: <strong>${esc(r.namn)}</strong></span><span>${Number(glas) || 0} förstoringsglas${r.nasta ? ` · ${r.nasta.krav - (Number(glas) || 0)} till ${esc(r.nasta.namn)}` : ''}</span></div>
    </header>
    <section class="fallista">${kort.join('')}</section>
    <footer class="meny-fot">
      <p>Allt som behövs för att lösa ett fall finns i materialet. Du behöver aldrig gissa.</p>
      <p class="meny-lankar"><button class="lank" id="spara-flytta">Flytta framsteg</button><span aria-hidden="true"> · </span><button class="lank" id="nollstall">Nollställ all progression</button></p>
      <p class="stil-merke">${VERKLIG ? 'Går spelet trögt? <a href="?stil=vanlig#/">Byt till enkel grafik</a>' : 'Enkel grafik · <a href="?stil=verklig#/">byt till verklig grafik</a>'}</p>
      <p class="version">Version ${VERSION}</p>
    </footer>
  </div>`;
  visaOmslag(app);
  $('#spara-flytta', app).onclick = () => oppnaSparModal(app);
  $('#nollstall', app).onclick = async () => { if (await bekrafta('Radera alla sparade fall och poäng?', { ja: 'Radera' })) { nollstallAllt(); visaMeny(app); } };
  return null;
}

function oppnaSparModal(app) {
  const kod = exporteraSparning();
  const m = modal(`<div class="spar-modal">
    <h3>Flytta framsteg</h3>
    <p class="bok-not">Framstegen sparas i den här webbläsaren. På iPhone och iPad delar inte Safari och en tillagd hemskärms-app samma lagring – kopiera sparkoden nedan för att flytta dina framsteg mellan dem eller till en annan enhet.</p>
    <label class="spar-etikett" for="spar-ut">Din sparkod</label>
    <textarea id="spar-ut" class="sparkod" rows="3" readonly>${esc(kod)}</textarea>
    <div class="knapprad"><button class="knapp sekundar" data-kopiera>Kopiera sparkod</button></div>
    <hr class="spar-linje">
    <label class="spar-etikett" for="spar-in">Läs in en sparkod</label>
    <textarea id="spar-in" class="sparkod" rows="3" placeholder="Klistra in en kod som börjar med DETEKTIV1: …"></textarea>
    <p class="spar-fel" data-fel hidden></p>
    <div class="knapprad">
      <button class="knapp massing" data-lasin>Läs in sparkod</button>
      <button class="knapp sekundar" data-stang>Stäng</button>
    </div>
  </div>`);
  const ut = $('#spar-ut', m.el);
  const inEl = $('#spar-in', m.el);
  const felEl = $('[data-fel]', m.el);
  ut.onclick = () => ut.select();
  $('[data-kopiera]', m.el).onclick = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(kod);
        toast('Sparkoden är kopierad.');
        return;
      }
    } catch { /* fall back to select */ }
    ut.focus();
    ut.select();
    const ok = document.execCommand?.('copy');
    toast(ok ? 'Sparkoden är kopierad.' : 'Markera och kopiera koden i rutan.');
  };
  $('[data-lasin]', m.el).onclick = async () => {
    felEl.hidden = true;
    try { granskaSparning(inEl.value); } catch (e) {
      felEl.textContent = e.message;
      felEl.hidden = false;
      return;
    }
    const harSparat = Object.values(las().fall).some((f) => f.status !== 'ny' || f.basta);
    if (harSparat && !(await bekrafta('Ersätta dina nuvarande framsteg med den inklistrade sparkoden?', { ja: 'Läs in' }))) return;
    try {
      const res = importeraSparning(inEl.value);
      m.stang();
      await visaMeny(app);
      toast(res.antalFall ? `Framsteg inlästa (${res.antalFall} fall, ${res.glas} förstoringsglas).` : 'Sparkoden lästes in.');
    } catch (e) {
      felEl.textContent = e.message;
      felEl.hidden = false;
    }
  };
}

/**
 * Visar omslagen först när bilden är helt nedladdad. Annars kan mobilen visa en halvt nedladdad bild
 * (översta raderna och grått under) om nätet hackar, till exempel medan en ny version cachas.
 * En JPEG räknas som hel när den slutar med slutmarkören FF D9. Misslyckas det görs två nya försök.
 * De färdiga bilderna sparas, så att menyn inte laddar om dem varje gång den visas.
 */
const omslagKlara = new Map();
async function hamtaOmslag(url) {
  const svar = await fetch(url);
  if (!svar.ok) throw new Error(`HTTP ${svar.status}`);
  const blob = await svar.blob();
  if (/\.jpe?g$/i.test(url)) {
    const slut = new Uint8Array(await blob.slice(-2).arrayBuffer());
    if (slut[0] !== 0xff || slut[1] !== 0xd9) throw new Error('ofullständig bild');
  }
  return URL.createObjectURL(blob);
}
function visaOmslag(rot) {
  for (const el of rot.querySelectorAll('.fallkort-bild[data-omslag]')) {
    const url = el.dataset.omslag;
    const visa = (src) => { el.style.backgroundImage = `url('${src}')`; el.classList.add('laddad'); };
    if (omslagKlara.has(url)) { visa(omslagKlara.get(url)); continue; }
    const forsok = (n) => hamtaOmslag(url).then((src) => { omslagKlara.set(url, src); visa(src); },
      () => { if (n < 2) setTimeout(() => forsok(n + 1), 1500 * (n + 1)); });
    forsok(0);
  }
}
