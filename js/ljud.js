// Ljud: syntetiserade miljöljud och små effekter med Web Audio. Inga ljudfiler behövs.
// Varje 3D-rum kan ange `ljud` i fallets JSON, t.ex. ["tag", "vind"] eller [{ "typ": "tick", "styrka": 0.5 }].
// Ljudet startar först efter ett tryck eller en tangent (webbläsarnas krav) och kan stängas av i spelet.
import { installningar, spara } from './motor/lagring.js';

let ctx = null, master = null, brus = null, matare = null;
let lager = [];          // aktiva miljölager: { stopp() }
let onskade = [];        // rummets ljud, startas när ljudet vaknar
const RAMP = 1.2;        // sekunder för in- och uttoning

export const arPa = () => installningar().ljud !== false;

export function satt(pa) {
  installningar().ljud = !!pa; spara();
  if (pa) { const skapades = !ctx; vakna(); if (!skapades) spelaRum(onskade); } else tystna();
  if (master && ctx) master.gain.setTargetAtTime(pa ? 1 : 0, ctx.currentTime, 0.1);
}

/** Skapar/återupptar ljudet. Anropas från ett tryck eller en tangent. */
export function vakna() {
  if (!arPa()) return;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch { return; }
    master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
    matare = ctx.createAnalyser(); matare.fftSize = 2048; master.connect(matare);
    // Två sekunder vitt brus som alla brusbaserade ljud delar
    brus = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = brus.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (arPa()) ctx.resume(); });
    if (onskade.length) startaLager(onskade);
  }
  if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
}

/** För testerna: tillstånd, aktiva lager, stereoposition/avståndsstyrka och ljudnivå (RMS) just nu. */
export function status() {
  let niva = 0;
  if (matare) { const d = new Float32Array(matare.fftSize); matare.getFloatTimeDomainData(d); niva = Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length); }
  return {
    tillstand: ctx?.state || 'inget',
    lager: lager.length,
    typer: onskade.map((x) => x.typ),
    niva,
    pos: lager.map((l) => ({ typ: l.typ, pan: +(l.panner?.pan?.value || 0).toFixed(3), gain: +(l.posGain?.gain?.value ?? 1).toFixed(3) })),
  };
}

/** Byt miljöljud till ett rums lista. Tonar ut det gamla och in det nya. */
export function spelaRum(lista) {
  onskade = (lista || []).map((x) => (typeof x === 'string' ? { typ: x } : x));
  tystna();
  if (ctx && arPa()) startaLager(onskade);
}
/** Tona ut allt miljöljud (t.ex. när utredningen lämnas). */
export function tystna() { for (const l of lager) l.stopp(); lager = []; }
export function lamna() { onskade = []; tystna(); }

/** Uppdaterar stereoposition och mjuk avståndsstyrka för rummets aktiva miljöljud. */
export function uppdateraLyssnare(kameraPos, yaw, kallor = {}) {
  if (!ctx || !lager.length || !kameraPos) return;
  const rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const nu = ctx.currentTime;
  for (const L of lager) {
    const lista = kallor[L.typ];
    if (!lista?.length) {
      L.posGain?.gain.setTargetAtTime(1, nu, 0.16);
      L.panner?.pan.setTargetAtTime(0, nu, 0.16);
      continue;
    }
    let narmast = lista[0], minDist = Infinity;
    for (const k of lista) {
      const d = Math.hypot(k.x - kameraPos.x, k.z - kameraPos.z);
      if (d < minDist) { minDist = d; narmast = k; }
    }
    const dx = narmast.x - kameraPos.x, dz = narmast.z - kameraPos.z;
    const d = Math.max(0.15, minDist);
    const dot = (dx * rx + dz * rz) / d;
    const pan = Math.max(-0.72, Math.min(0.72, dot * Math.min(1, d / 0.85)));
    let gain = 1;
    if (L.typ === 'brasa' || L.typ === 'tick') {
      gain = 0.55 + 0.90 * Math.max(0, Math.min(1, 1 - (minDist - 0.8) / 4.2));
    } else if (L.typ === 'vind' || L.typ === 'storm' || L.typ === 'dropp' || L.typ === 'faglar' || L.typ === 'regn') {
      gain = 0.68 + 0.64 * Math.max(0, Math.min(1, 1 - (minDist - 0.9) / 4.5));
    } else if (L.typ === 'tag') {
      gain = 0.92 + 0.22 * Math.max(0, Math.min(1, 1 - (minDist - 0.8) / 3.5));
    }
    L.posGain?.gain.setTargetAtTime(gain, nu, 0.12);
    L.panner?.pan.setTargetAtTime(pan, nu, 0.12);
  }
}

function effektMal(pan = 0) {
  if (!ctx?.createStereoPanner || Math.abs(pan) <= 0.05) return master;
  const p = ctx.createStereoPanner();
  p.pan.value = Math.max(-0.75, Math.min(0.75, pan));
  p.connect(master);
  setTimeout(() => { try { p.disconnect(); } catch { /* redan bortkopplad */ } }, 900);
  return p;
}

/** Korta effekter: 'fynd', 'dorr', 'dorr-stang', 'last', 'sida'. Valfritt pan i [-1, 1]. */
export function effekt(namn, pan = 0) {
  if (!ctx || !arPa() || ctx.state !== 'running') return;
  const t = ctx.currentTime;
  const ut = (namn === 'dorr' || namn === 'dorr-stang' || namn === 'last') ? effektMal(pan) : master;
  if (namn === 'fynd') { ton(660, t, 0.5, 0.07); ton(990, t + 0.09, 0.6, 0.06); }
  else if (namn === 'dorr') stot(t, { typ: 'lowpass', frek: 180, langd: 0.25, styrka: 0.5, ut });
  else if (namn === 'dorr-stang') { stot(t, { typ: 'lowpass', frek: 140, langd: 0.16, styrka: 0.42, ut }); stot(t + 0.06, { typ: 'bandpass', frek: 620, q: 2.5, langd: 0.04, styrka: 0.08, ut }); }
  else if (namn === 'last') {
    stot(t, { typ: 'bandpass', frek: 950, q: 3.5, langd: 0.045, styrka: 0.16, ut });
    stot(t + 0.09, { typ: 'bandpass', frek: 760, q: 3.0, langd: 0.055, styrka: 0.14, ut });
    ton(180, t, 0.07, 0.04, 'triangle', null, ut);
  }
  else if (namn === 'sida') svep(t);
}

/** Diskret fotsteg anpassat efter golvets material ('tra', 'sten', 'jarn', 'sno', 'gras'). */
export function fotsteg(golv = 'tra') {
  if (!ctx || !arPa() || ctx.state !== 'running') return;
  const t = ctx.currentTime;
  const v = 0.85 + Math.random() * 0.3;
  if (golv === 'sno') {
    stot(t, { typ: 'bandpass', frek: 1700 * v, q: 1.1, langd: 0.09, styrka: 0.09 });
  } else if (golv === 'jarn') {
    stot(t, { typ: 'bandpass', frek: 520 * v, q: 4, langd: 0.07, styrka: 0.11 });
    ton(260 * v, t, 0.09, 0.025, 'triangle');
  } else if (golv === 'sten') {
    stot(t, { typ: 'bandpass', frek: 850 * v, q: 1.6, langd: 0.045, styrka: 0.1 });
  } else if (golv === 'gras') {
    stot(t, { typ: 'bandpass', frek: 1200 * v, q: 0.9, langd: 0.07, styrka: 0.06 });
  } else {
    stot(t, { typ: 'lowpass', frek: 210 * v, langd: 0.07, styrka: 0.14 });
    stot(t + 0.015, { typ: 'bandpass', frek: 650 * v, q: 2, langd: 0.035, styrka: 0.04 });
  }
}

// ---------- byggstenar ----------
function brusKalla() { const s = ctx.createBufferSource(); s.buffer = brus; s.loop = true; s.loopStart = Math.random(); return s; }
function filter(typ, frek, q = 0.7) { const f = ctx.createBiquadFilter(); f.type = typ; f.frequency.value = frek; f.Q.value = q; return f; }
function forstarkning(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
function lfo(frek, mangd, mal) { const o = ctx.createOscillator(); o.frequency.value = frek; const g = forstarkning(mangd); o.connect(g); g.connect(mal); o.start(); return o; }
function ton(frek, t, langd, styrka, typ = 'sine', till = null, ut = master) {
  const o = ctx.createOscillator(); o.type = typ; o.frequency.setValueAtTime(frek, t);
  if (till) o.frequency.exponentialRampToValueAtTime(till, t + langd);
  const g = forstarkning(0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(styrka, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + langd);
  o.connect(g); g.connect(ut); o.start(t); o.stop(t + langd + 0.05);
}
function stot(t, { typ = 'bandpass', frek = 1000, q = 1, langd = 0.03, styrka = 0.2, ut = master }) {
  const s = brusKalla(), f = filter(typ, frek, q), g = forstarkning(0);
  g.gain.setValueAtTime(styrka, t); g.gain.exponentialRampToValueAtTime(0.0001, t + langd);
  s.connect(f); f.connect(g); g.connect(ut); s.start(t, Math.random()); s.stop(t + langd + 0.02);
}
function svep(t) {
  const s = brusKalla(), f = filter('bandpass', 800, 1.2), g = forstarkning(0);
  f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(3000, t + 0.15);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.08, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 0.25);
}

/** Ett lager: en utgång som tonas in via posGain + StereoPanner, noder som stoppas och timers som rensas. */
function nyttLager(styrka, typ) {
  const ut = forstarkning(0);
  const posGain = forstarkning(1);
  const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  ut.connect(posGain);
  if (panner) { posGain.connect(panner); panner.connect(master); }
  else posGain.connect(master);
  ut.gain.setTargetAtTime(styrka, ctx.currentTime, RAMP / 3);
  const noder = [], timers = [];
  let stoppad = false;
  return {
    typ, ut, posGain, panner, noder, timers,
    upprepa(fn, min, max) { // kör fn(tid) med slumpat mellanrum
      const idx = timers.length;
      timers.push(null);
      const steg = () => {
        if (stoppad) return;
        if (ctx.state === 'running') fn(ctx.currentTime + 0.05);
        if (!stoppad) timers[idx] = setTimeout(steg, min + Math.random() * (max - min));
      };
      timers[idx] = setTimeout(steg, Math.random() * min);
    },
    stopp() {
      stoppad = true;
      timers.forEach(clearTimeout);
      timers.length = 0;
      ut.gain.setTargetAtTime(0, ctx.currentTime, RAMP / 4);
      setTimeout(() => {
        for (const n of noder) { try { n.stop(); } catch { /* redan stoppad */ } }
        ut.disconnect(); posGain.disconnect(); panner?.disconnect();
      }, RAMP * 1500);
    },
  };
}

// ---------- miljöljuden ----------
const MILJO = {
  /** Vind som sveper i byar. */
  vind(L, kraftig = false) {
    const s = brusKalla(), f = filter('lowpass', kraftig ? 700 : 450), g = forstarkning(kraftig ? 0.5 : 0.35);
    s.connect(f); f.connect(g); g.connect(L.ut); s.start();
    L.noder.push(s, lfo(0.07, kraftig ? 400 : 220, f.frequency), lfo(0.13, kraftig ? 0.3 : 0.2, g.gain));
  },
  /** Storm: kraftig vind och tjut i springorna. */
  storm(L) {
    MILJO.vind(L, true);
    const s = brusKalla(), f = filter('bandpass', 900, 6), g = forstarkning(0.06);
    s.connect(f); f.connect(g); g.connect(L.ut); s.start();
    L.noder.push(s, lfo(0.05, 500, f.frequency), lfo(0.09, 0.05, g.gain));
  },
  /** Regn som smattrar mot fönsterrutor. */
  regn(L) {
    const s = brusKalla(), f = filter('bandpass', 2200, 0.8), g = forstarkning(0.14);
    s.connect(f); f.connect(g); g.connect(L.ut); s.start();
    L.noder.push(s, lfo(0.16, 450, f.frequency), lfo(0.11, 0.05, g.gain));
    L.upprepa((t) => stot(t, { typ: 'bandpass', frek: 2600 + Math.random() * 1800, q: 1.8, langd: 0.015 + Math.random() * 0.02, styrka: 0.08 + Math.random() * 0.14, ut: L.ut }), 55, 220);
  },
  /** Tåg: dovt mullrande och skarvarna i rälsen. */
  tag(L) {
    const s = brusKalla(), f = filter('lowpass', 140), g = forstarkning(0.9);
    s.connect(f); f.connect(g); g.connect(L.ut); s.start(); L.noder.push(s, lfo(0.3, 0.15, g.gain));
    L.upprepa((t) => { for (const dt of [0, 0.13]) stot(t + dt, { typ: 'bandpass', frek: 700, q: 2, langd: 0.06, styrka: 0.5, ut: L.ut }); }, 1100, 1250);
  },
  /** Klocka som tickar. */
  tick(L) {
    let tack = false;
    L.upprepa((t) => { tack = !tack; stot(t, { typ: 'bandpass', frek: tack ? 2600 : 3300, q: 8, langd: 0.02, styrka: 0.6, ut: L.ut }); }, 1000, 1000);
  },
  /** Eld i spis eller öppen spis: varmt brus och knaster. */
  brasa(L) {
    const s = brusKalla(), f = filter('lowpass', 500), g = forstarkning(0.12);
    s.connect(f); f.connect(g); g.connect(L.ut); s.start(); L.noder.push(s);
    L.upprepa((t) => stot(t, { typ: 'highpass', frek: 1500 + Math.random() * 2000, langd: 0.01 + Math.random() * 0.03, styrka: 0.1 + Math.random() * 0.3, ut: L.ut }), 60, 450);
  },
  /** Droppar från takfoten efter regnet. */
  dropp(L) {
    L.upprepa((t) => { const o = ctx.createOscillator(), g = forstarkning(0); const f0 = 1400 + Math.random() * 900;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.6, t + 0.05);
      g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      o.connect(g); g.connect(L.ut); o.start(t); o.stop(t + 0.1); }, 350, 1600);
  },
  /** Vågor mot stranden. */
  hav(L) {
    const s = brusKalla(), f = filter('lowpass', 600), g = forstarkning(0.25);
    s.connect(f); f.connect(g); g.connect(L.ut); s.start(); L.noder.push(s, lfo(0.09, 0.2, g.gain), lfo(0.09, 200, f.frequency));
  },
  /** Kluckande kanalvatten mot ett båtskrov. */
  vatten(L) {
    const s = brusKalla(), f = filter('lowpass', 380), g = forstarkning(0.14);
    s.connect(f); f.connect(g); g.connect(L.ut); s.start(); L.noder.push(s, lfo(0.18, 0.06, g.gain), lfo(0.14, 90, f.frequency));
    L.upprepa((t) => {
      const o = ctx.createOscillator(), gg = forstarkning(0), f0 = 260 + Math.random() * 220;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 1.45, t + 0.09);
      gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(0.08, t + 0.02); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      o.connect(gg); gg.connect(L.ut); o.start(t); o.stop(t + 0.13);
    }, 650, 2100);
  },
  /** Avlägset varmt sorl i salong eller teaterhus. */
  sorl(L) {
    for (const [frek, q, styrka, takt] of [[310, 2.2, 0.11, 0.21], [540, 2.8, 0.07, 0.34]]) {
      const s = brusKalla(), f = filter('bandpass', frek, q), g = forstarkning(styrka);
      s.connect(f); f.connect(g); g.connect(L.ut); s.start();
      L.noder.push(s, lfo(takt, styrka * 0.45, g.gain), lfo(takt * 0.7, 55, f.frequency));
    }
  },
  /** Glest, dämpat träknarr i gamla salar och scengolv. */
  knarr(L) {
    L.upprepa((t) => {
      const o = ctx.createOscillator(), f = filter('bandpass', 420, 3), g = forstarkning(0);
      o.type = 'sawtooth';
      const f0 = 120 + Math.random() * 70;
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.72, t + 0.28);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.035, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
      o.connect(f); f.connect(g); g.connect(L.ut); o.start(t); o.stop(t + 0.35);
    }, 4500, 10500);
  },
  /** Fåglar i sommarkvällen. */
  faglar(L) {
    L.upprepa((t) => { const n = 2 + Math.floor(Math.random() * 4), f0 = 2500 + Math.random() * 1500;
      for (let i = 0; i < n; i++) { const o = ctx.createOscillator(), g = forstarkning(0), ti = t + i * 0.12;
        o.frequency.setValueAtTime(f0, ti); o.frequency.exponentialRampToValueAtTime(f0 * 1.4, ti + 0.07);
        g.gain.setValueAtTime(0, ti); g.gain.linearRampToValueAtTime(0.12, ti + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, ti + 0.09);
        o.connect(g); g.connect(L.ut); o.start(ti); o.stop(ti + 0.1); } }, 1200, 4500);
  },
  /** Syrsor i augustikvällen. */
  syrsor(L) {
    L.upprepa((t) => { for (let i = 0; i < 3; i++) { const o = ctx.createOscillator(), g = forstarkning(0), ti = t + i * 0.05;
      o.frequency.value = 4400; g.gain.setValueAtTime(0, ti); g.gain.linearRampToValueAtTime(0.05, ti + 0.005); g.gain.linearRampToValueAtTime(0, ti + 0.03);
      o.connect(g); g.connect(L.ut); o.start(ti); o.stop(ti + 0.04); } }, 700, 1100);
  },
};

/** Namnen som fallens JSON kan använda i `rum.ljud` (kontrolleras av verktyg/validera_fall.mjs). */
export const LJUDTYPER = Object.keys(MILJO);

function startaLager(lista) {
  for (const { typ, styrka = 1 } of lista) {
    const bygg = MILJO[typ];
    if (!bygg) { console.warn('Okänt ljud', typ); continue; }
    const L = nyttLager(0.35 * styrka, typ);
    try { bygg(L); lager.push(L); } catch (e) { console.warn('Ljudet kunde inte startas', typ, e); L.stopp(); }
  }
}
