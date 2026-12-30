// Mattornas mönster. I fallens JSON: { "typ": "matta", "monster": "perser", "ton": "rod" } eller, för mattan som läggs in
// automatiskt, rummets fält "matta": { "monster", "ton" } (eller false för inget alls).
// Långa smala mattor ritas som löpare: ett sömlöst stycke som upprepas längs golvet, så att mönstret aldrig dras ut.
import { skapa, gravyr, rng } from './texturer.js';

const TONER = {
  rod: { falt: '#642320', bard: '#1f2a3a', guld: '#ad8b52', ljus: '#cfbd97', acc: '#3d5a70' },
  bla: { falt: '#1f2d42', bard: '#5c231f', guld: '#a98a55', ljus: '#c9bc9e', acc: '#7c3b30' },
  gron: { falt: '#2b3b2d', bard: '#4d2a20', guld: '#a48a54', ljus: '#cbbf9c', acc: '#8a4a3a' },
  brun: { falt: '#5a4029', bard: '#2b2119', guld: '#b0905c', ljus: '#d3c4a2', acc: '#6f3026' },
  gra: { falt: '#4b5052', bard: '#2e3336', guld: '#8f8f84', ljus: '#b9b8ae', acc: '#6d5a4a' },
};
const TRASOR = {
  rod: ['#7a2f2a', '#c9bda4', '#3f4a58', '#a58a5a', '#d9cfb8', '#5b2a28', '#8b8f8a'],
  bla: ['#33475e', '#d5ccb8', '#6f8496', '#b8ab90', '#26364a', '#8c4a3c', '#c7c3b6'],
  gron: ['#46583f', '#d2c8ae', '#7d8a66', '#a9793f', '#2f4034', '#c2b592', '#6f3a30'],
  brun: ['#6b4a30', '#cfc0a0', '#8f7450', '#3e3a36', '#a5553a', '#ddd2ba', '#55603f'],
  gra: ['#5d6366', '#c8c5ba', '#83888a', '#3c4245', '#a39a88', '#dcd8cc', '#6b5648'],
};

const ruta = (g, f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
const rund = (g, f, x, y, r) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); };
const spets = (g, f, x, y, rx, ry) => { g.fillStyle = f; g.beginPath(); g.moveTo(x, y - ry); g.lineTo(x + rx, y); g.lineTo(x, y + ry); g.lineTo(x - rx, y); g.fill(); };
/** Bladkrans: n kronblad runt en punkt. */
function rosett(g, x, y, r, n, blad, mitt) {
  g.fillStyle = blad;
  for (let i = 0; i < n; i++) { const v = (i / n) * 6.2832; g.beginPath(); g.ellipse(x + Math.cos(v) * r * 0.58, y + Math.sin(v) * r * 0.58, r * 0.46, r * 0.24, v, 0, 6.2832); g.fill(); }
  rund(g, mitt, x, y, r * 0.3);
}
/** Ramar utifrån och in. En löpare har bara kanter längs långsidorna. Returnerar det inre fältets kant. */
function ramar(g, w, h, lopare, lager) {
  let i = 0;
  for (const [bredd, farg] of lager) {
    if (lopare) { ruta(g, farg, i, 0, bredd, h); ruta(g, farg, w - i - bredd, 0, bredd, h); }
    else { ruta(g, farg, i, i, w - 2 * i, bredd); ruta(g, farg, i, h - i - bredd, w - 2 * i, bredd); ruta(g, farg, i, i, bredd, h - 2 * i); ruta(g, farg, w - i - bredd, i, bredd, h - 2 * i); }
    i += bredd;
  }
  return i;
}
/** Ett motiv med jämna mellanrum längs bården, på avståndet `in_` från kanten. */
function bardMotiv(g, w, h, lopare, in_, steg, rita) {
  const langs = (L, f) => { const n = Math.max(2, Math.round(L / steg)); for (let k = 0; k < n; k++) f((k + 0.5) * (L / n), k); };
  langs(h - (lopare ? 0 : 2 * in_), (t, k) => { const y = t + (lopare ? 0 : in_); rita(in_, y, k); rita(w - in_, y, k); });
  if (!lopare) langs(w - 2 * in_, (t, k) => { rita(in_ + t, in_, k); rita(in_ + t, h - in_, k); });
}
function innanfor(g, w, h, i, lopare, rita) {
  g.save(); g.beginPath(); g.rect(i, lopare ? 0 : i, w - 2 * i, lopare ? h : h - 2 * i); g.clip(); rita(); g.restore();
}

const MONSTER = {
  /** Orientalisk ullmatta: medaljong, hörn och blomströdd botten. */
  perser(g, w, h, t, e, lopare) {
    ruta(g, t.falt, 0, 0, w, h);
    const b = 0.2 * e, i = ramar(g, w, h, lopare, [[0.03 * e, t.bard], [0.022 * e, t.guld], [0.035 * e, t.acc], [0.012 * e, t.ljus], [b, t.bard], [0.012 * e, t.ljus], [0.035 * e, t.acc], [0.016 * e, t.guld]]);
    bardMotiv(g, w, h, lopare, 0.099 * e + b / 2, 0.24 * e, (x, y, k) => (k % 2 ? rosett(g, x, y, 0.075 * e, 8, t.guld, t.falt) : (spets(g, t.falt, x, y, 0.06 * e, 0.06 * e), spets(g, t.ljus, x, y, 0.028 * e, 0.028 * e))));
    innanfor(g, w, h, i, lopare, () => {
      const s = lopare ? h / 4 : 0.23 * e, nx = Math.ceil(w / s / 2) + 1, ny = Math.ceil(h / s / 2) + 1, cx = w / 2, cy = h / 2;
      for (let a = -nx; a <= nx; a++) for (let c = -ny; c <= ny; c++) {
        const x = cx + (a + (c & 1 ? 0.5 : 0)) * s, y = cy + c * s;
        g.globalAlpha = 0.75; g.strokeStyle = t.acc; g.lineWidth = 0.012 * e; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * 0.5, y + s * 0.1, x + s * 0.5, y + s); g.stroke();
        g.globalAlpha = 0.9; rosett(g, x, y, 0.052 * e, 6, (a + c) & 1 ? t.guld : t.ljus, t.bard); rund(g, t.acc, x + s * 0.5, y, 0.014 * e);
      }
      g.globalAlpha = 1;
      const flik = (x, y, rx, ry, f) => { g.fillStyle = f; g.beginPath(); for (let k = 0; k <= 96; k++) { const v = (k / 96) * 6.2832, r = 1 + 0.07 * Math.cos(v * 16); g.lineTo(x + Math.cos(v) * rx * r, y + Math.sin(v) * ry * r); } g.fill(); };
      const med = (x, y, rx, ry) => { flik(x, y, rx, ry, t.guld); flik(x, y, rx * 0.95, ry * 0.95, t.bard); flik(x, y, rx * 0.72, ry * 0.72, t.guld); flik(x, y, rx * 0.68, ry * 0.68, t.acc); rosett(g, x, y, Math.min(rx, ry) * 0.5, 12, t.ljus, t.falt); for (let k = 0; k < 16; k++) { const v = (k / 16) * 6.2832; rund(g, t.guld, x + Math.cos(v) * rx * 0.83, y + Math.sin(v) * ry * 0.83, 0.02 * e); } };
      if (lopare) med(cx, cy, (w / 2 - i) * 0.72, h * 0.3);
      else { const m = Math.min(w, h) / 2 - i; med(cx, cy, m * (w > h ? 0.86 : 0.6), m * (w > h ? 0.6 : 0.86)); for (const x of [i, w - i]) for (const y of [i, h - i]) med(x, y, m * 0.55, m * 0.55); }
    });
  },
  /** Sekelskiftesmatta med rosor på mörk botten. */
  blom(g, w, h, t, e, lopare) {
    ruta(g, t.falt, 0, 0, w, h);
    const i = ramar(g, w, h, lopare, [[0.05 * e, t.bard], [0.014 * e, t.guld], [0.13 * e, t.falt], [0.014 * e, t.guld]]);
    const ros = (x, y, r, v) => {
      for (const d of [-0.9, 0.5, 2.2]) { g.save(); g.translate(x, y); g.rotate(v + d); g.fillStyle = '#5d7048'; g.beginPath(); g.ellipse(r * 1.35, 0, r * 0.62, r * 0.27, 0.2, 0, 6.2832); g.fill(); g.restore(); }
      for (const [k, f] of [[1, '#7e3233'], [0.78, '#a4554d'], [0.52, '#c48672'], [0.24, '#8a3a38']]) for (let n = 0; n < 5; n++) { const a = v + n * 1.2566 + k * 2; rund(g, f, x + Math.cos(a) * r * k * 0.42, y + Math.sin(a) * r * k * 0.42, r * k * 0.52); }
    };
    bardMotiv(g, w, h, lopare, 0.129 * e, 0.17 * e, (x, y, k) => (k % 2 ? rosett(g, x, y, 0.035 * e, 5, t.guld, t.bard) : ros(x, y, 0.034 * e, k)));
    innanfor(g, w, h, i, lopare, () => {
      const s = lopare ? h / 2 : 0.48 * e, nx = Math.ceil(w / s / 2) + 1, ny = Math.ceil(h / s / 2) + 1;
      for (let a = -nx; a <= nx; a++) for (let c = -ny; c <= ny; c++) {
        const x = w / 2 + (a + (c & 1 ? 0.5 : 0)) * s, y = h / 2 + c * s, v = lopare ? a : a * 1.7 + c * 2.3;
        g.strokeStyle = '#4c5c3c'; g.lineWidth = 0.012 * e; g.beginPath(); g.ellipse(x, y, s * 0.36, s * 0.24, 0, 0, 6.2832); g.stroke();
        ros(x, y, 0.088 * e, v); ros(x + 0.13 * e, y + 0.05 * e, 0.045 * e, v + 1); ros(x - 0.12 * e, y - 0.06 * e, 0.04 * e, v + 2);
        rosett(g, x + s / 2, y, 0.034 * e, 5, t.ljus, t.guld);
      }
    });
  },
  /** Svensk trasmatta: tvärgående ränder av rivna tyger. */
  trasmatta(g, w, h, t, e, lopare, ton) {
    const F = TRASOR[ton] || TRASOR.brun, r = rng(41 + ton.length * 7), rad = Math.max(3, 0.022 * e);
    for (let y = 0, f = F[0], kvar = 0; y < h; y += rad) {
      if (kvar-- <= 0) { let n; do n = F[Math.floor(r() * F.length)]; while (n === f); f = n; kvar = r() < 0.45 ? 1 : 3 + Math.floor(r() * 6); }
      ruta(g, f, 0, y, w, rad + 1);
      for (let x = 0; x < w; x += rad * 2.2) ruta(g, r() < 0.5 ? `rgba(20,14,8,${r() * 0.24})` : `rgba(255,248,230,${r() * 0.16})`, x, y, rad * (1 + r() * 2.4), rad);
      ruta(g, 'rgba(15,10,6,0.28)', 0, y + rad - 1, w, 1.2);
    }
    for (let x = 0; x < w; x += rad * 1.6) ruta(g, 'rgba(235,225,200,0.13)', x, 0, 1.2, h); // varpen
  },
  /** Rölakan: vävda trappstegsromber och stjärnor i band. */
  rolakan(g, w, h, t, e, lopare) {
    ruta(g, t.falt, 0, 0, w, h);
    const i = ramar(g, w, h, lopare, [[0.045 * e, t.bard], [0.03 * e, t.ljus], [0.045 * e, t.acc]]);
    innanfor(g, w, h, i, lopare, () => {
      const n = Math.max(1, Math.round((w - 2 * i) / (0.62 * e))), s = (w - 2 * i) / n, m = lopare ? 2 : Math.max(1, Math.round((h - 2 * i) / s)), sh = (lopare ? h : h - 2 * i) / m, p = s / 20, ph = sh / 20;
      const trappa = (x, y, R, f) => { for (let k = -R; k <= R; k++) ruta(g, f, x - (R - Math.abs(k) + 0.5) * p, y + (k - 0.5) * ph, (2 * (R - Math.abs(k)) + 1) * p + 0.6, ph + 0.6); };
      for (let a = 0; a < n; a++) for (let c = -1; c <= m; c++) {
        const x = i + (a + 0.5) * s, y = (lopare ? 0 : i) + (c + 0.5) * sh, udda = (a + c) & 1;
        trappa(x, y, 9, udda ? t.acc : t.bard); trappa(x, y, 7, t.ljus); trappa(x, y, 5, udda ? t.bard : t.acc); trappa(x, y, 2, t.guld);
        for (const dx of [-0.5, 0.5]) { trappa(x + dx * s, y + sh / 2, 4, t.guld); trappa(x + dx * s, y + sh / 2, 2, t.falt); }
      }
    });
  },
  /** Art déco: solfjädrar i fjällmönster med tunna linjer. */
  deco(g, w, h, t, e, lopare) {
    ruta(g, t.falt, 0, 0, w, h);
    const n = lopare ? 3 : Math.max(3, Math.round(w / (0.42 * e))), s = w / n, rader = Math.max(2, Math.round(h / (s / 2) / 2) * 2), dy = h / rader;
    for (let c = -2; c <= rader + 2; c++) for (let a = -1; a <= n; a++) {
      const x = (a + (c & 1 ? 1 : 0.5)) * s, y = c * dy;
      for (const [k, f] of [[1, t.guld], [0.96, t.bard], [0.74, t.guld], [0.71, t.falt], [0.46, t.guld], [0.43, t.acc]]) { g.fillStyle = f; g.beginPath(); g.arc(x, y, (s / 2) * k, Math.PI, 0); g.lineTo(x + (s / 2) * k, y + dy * 0.02); g.lineTo(x - (s / 2) * k, y + dy * 0.02); g.fill(); }
      g.strokeStyle = t.guld; g.lineWidth = 0.006 * e; g.globalAlpha = 0.7;
      for (let k = 1; k < 6; k++) { const v = Math.PI + (k / 6) * Math.PI; g.beginPath(); g.moveTo(x + Math.cos(v) * s * 0.215, y + Math.sin(v) * s * 0.215); g.lineTo(x + Math.cos(v) * s * 0.355, y + Math.sin(v) * s * 0.355); g.stroke(); }
      g.globalAlpha = 1;
    }
    ramar(g, w, h, lopare, [[0.05 * e, t.bard], [0.012 * e, t.guld], [0.02 * e, t.bard], [0.03 * e, t.guld], [0.012 * e, t.bard]]);
  },
  /** Slät ullmatta med en bred och en smal rand längs kanten. */
  slat(g, w, h, t, e, lopare) {
    ruta(g, t.falt, 0, 0, w, h);
    ramar(g, w, h, lopare, [[0.07 * e, t.bard], [0.018 * e, t.falt], [0.02 * e, t.guld]]);
    const r = rng(97);
    for (let k = 0; k < (w * h) / 26; k++) ruta(g, r() < 0.5 ? 'rgba(10,8,6,0.10)' : 'rgba(255,244,220,0.055)', r() * w, r() * h, 2 + r() * 3, 1.4);
  },
};
export const MATTMONSTER = Object.keys(MONSTER), MATTTONER = Object.keys(TONER);

/** Textur för en matta som är w × l meter. */
export function mattTextur({ monster = 'perser', ton = 'rod' } = {}, w = 3, l = 2) {
  const rita = MONSTER[monster] || MONSTER.perser, t = TONER[ton] || TONER.rod;
  const lopare = Math.max(w, l) / Math.min(w, l) > 3, tvar = lopare && w > l;
  const varv = lopare ? Math.max(1, Math.round(Math.max(w, l) / Math.min(w, l) / 1.25)) : 1;
  const e = lopare ? 256 / Math.min(w, l) : Math.min(230, 900 / Math.max(w, l)); // bildpunkter per meter
  const pw = lopare ? 256 : Math.round(w * e), pl = lopare ? 320 : Math.round(l * e);
  const tx = skapa(`matta|${monster}|${ton}|${lopare}|${tvar}|${lopare ? Math.round(Math.min(w, l) * 10) : ''}`, tvar ? pl : pw, tvar ? pw : pl, (g, bw, bh) => {
    const vand = tvar || (monster === 'trasmatta' && bw > bh); // trasmattans ränder går alltid tvärs över kortsidan
    if (vand) { g.translate(bw, 0); g.rotate(Math.PI / 2); }
    const W = vand ? bh : bw, H = vand ? bw : bh;
    rita(g, W, H, t, e, lopare, ton);
    // Väven: täta trådar åt båda håll, lätt slitage på mitten och frans i kortändarna
    if (monster !== 'trasmatta') { for (let y = 0; y < H; y += 3) ruta(g, y % 6 ? 'rgba(0,0,0,0.10)' : 'rgba(255,240,215,0.035)', 0, y, W, 1); for (let x = 0; x < W; x += 3) ruta(g, x % 6 ? 'rgba(0,0,0,0.07)' : 'rgba(255,240,215,0.03)', x, 0, 1, H); }
    if (!lopare) {
      const s = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * 0.6);
      s.addColorStop(0, 'rgba(214,198,168,0.10)'); s.addColorStop(1, 'rgba(15,10,6,0.16)'); g.fillStyle = s; g.fillRect(0, 0, W, H);
      if (monster === 'perser' || monster === 'trasmatta' || monster === 'rolakan') {
        const r = rng(13), f = Math.max(5, 0.045 * e), kort = W > H; // fransen sitter i kortändarna
        for (let k = 0; k < (kort ? H : W); k += 4) for (const slut of [0, 1]) { const ff = `rgba(208,194,166,${0.6 + r() * 0.35})`; if (kort) ruta(g, ff, slut ? W - f : 0, k, f, 2.4); else ruta(g, ff, k, slut ? H - f : 0, 2.4, f); }
      }
    }
    gravyr(g, W, H, 0.045, 33);
  }, { upprepa: tvar ? [varv, 1] : [1, varv] });
  return tx;
}
