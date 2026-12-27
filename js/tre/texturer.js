// Canvas-genererade texturer i sepia/akvarellstil. Inga bildfiler behövs.
import * as THREE from '../../vendor/three/three.module.min.js';

const cache = new Map();
const canvasCache = new Map();
const kvant = (v) => Math.max(0.5, Math.round(v * 2) / 2);
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function skapa(nyckel, w, h, rita, { upprepa = [1, 1], farg = true } = {}) {
  const ux = kvant(upprepa[0]), uy = kvant(upprepa[1]);
  const ck = `${nyckel}|${w}|${h}`;
  const k = `${ck}|${ux}x${uy}`;
  if (cache.has(k)) return cache.get(k);
  let base = canvasCache.get(ck);
  if (!base) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    rita(g, w, h);
    base = new THREE.CanvasTexture(c);
    base.colorSpace = farg ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    base.wrapS = base.wrapT = THREE.RepeatWrapping;
    base.anisotropy = 4;
    canvasCache.set(ck, base);
  }
  const t = ux === 1 && uy === 1 ? base : base.clone();
  t.repeat.set(ux, uy);
  t.needsUpdate = true;
  cache.set(k, t);
  return t;
}

/** Lätt "gravyr": brus och fina skraffer. */
function gravyr(g, w, h, styrka = 0.06, seed = 7) {
  const r = rng(seed);
  g.save();
  for (let i = 0; i < (w * h) / 60; i++) {
    g.fillStyle = r() < 0.5 ? `rgba(40,25,10,${styrka * r()})` : `rgba(255,240,210,${styrka * r()})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
  g.strokeStyle = `rgba(50,30,10,${styrka * 0.6})`;
  g.lineWidth = 0.6;
  for (let i = 0; i < h / 3; i++) {
    const y = r() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 8); g.stroke();
  }
  g.restore();
}

export function tapet(grund = '#c9b48e', monster = '#9c7f58') {
  return skapa('tapet|' + grund + '|' + monster, 256, 256, (g, w, h) => {
    g.fillStyle = grund; g.fillRect(0, 0, w, h);
    // Fin textil-/linneväv
    for (let x = 0; x < w; x += 4) { g.fillStyle = x % 8 ? 'rgba(35,24,14,0.028)' : 'rgba(255,248,232,0.025)'; g.fillRect(x, 0, 1, h); }
    for (let y = 0; y < h; y += 4) { g.fillStyle = y % 8 ? 'rgba(35,24,14,0.024)' : 'rgba(255,248,232,0.02)'; g.fillRect(0, y, w, 1); }
    // Diskreta satinränder
    g.fillStyle = 'rgba(40,28,16,0.05)';
    for (let x = 0; x < w; x += 64) { g.fillRect(x, 0, 18, h); g.fillRect(x + 21, 0, 2, h); }
    // Sprödare damastkontur
    g.strokeStyle = monster; g.fillStyle = monster; g.globalAlpha = 0.34; g.lineWidth = 1.6;
    for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) {
      const cx = x + 32, cy = y + 32;
      g.beginPath();
      g.moveTo(cx, cy - 20); g.quadraticCurveTo(cx + 15, cy - 6, cx + 10, cy + 8);
      g.quadraticCurveTo(cx, cy + 20, cx, cy + 20); g.quadraticCurveTo(cx - 10, cy + 8, cx - 10, cy + 8);
      g.quadraticCurveTo(cx - 15, cy - 6, cx, cy - 20); g.stroke();
      g.beginPath();
      g.moveTo(cx, cy - 12); g.quadraticCurveTo(cx + 8, cy, cx, cy + 12); g.quadraticCurveTo(cx - 8, cy, cx, cy - 12); g.fill();
      g.beginPath(); g.arc(cx, cy - 24, 2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(cx, cy + 24, 2, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1; gravyr(g, w, h, 0.04, 3);
  });
}

export function panel(farg = '#5a3b22') {
  return skapa('panel' + farg, 256, 128, (g, w, h) => {
    const r = rng(19);
    g.fillStyle = farg; g.fillRect(0, 0, w, h);
    // Stående träådring
    for (let i = 0; i < 64; i++) {
      const x = r() * w;
      g.strokeStyle = r() < 0.5 ? `rgba(18,10,4,${0.05 + r() * 0.12})` : `rgba(235,205,165,${0.03 + r() * 0.05})`;
      g.lineWidth = 0.8 + r() * 1.4;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 4, h * 0.35, x + (r() - 0.5) * 4, h * 0.7, x + (r() - 0.5) * 2, h); g.stroke();
    }
    // Fasade spegelfält med diskret över- och underkantsskugga
    for (let x = 8; x < w; x += 64) {
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x + 2, 16, 48, h - 32);
      g.strokeStyle = 'rgba(0,0,0,0.42)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x + 50, 14); g.lineTo(x + 2, 14); g.lineTo(x + 2, h - 14); g.stroke();
      g.strokeStyle = 'rgba(255,232,195,0.16)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(x + 50, 14); g.lineTo(x + 50, h - 14); g.lineTo(x + 2, h - 14); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 1;
      g.strokeRect(x + 7, 20, 38, h - 40);
    }
    gravyr(g, w, h, 0.05, 5);
  });
}

export function traGolv(farg = '#6b4a2c', upprepa = [3, 3]) {
  return skapa('golv' + farg, 256, 256, (g, w, h) => {
    const r = rng(11);
    const base = new THREE.Color(farg);
    for (let y = 0; y < h; y += 32) {
      let x = -r() * 120;
      while (x < w) {
        const len = 90 + r() * 120;
        const c = base.clone().offsetHSL(0, 0, (r() - 0.5) * 0.08);
        g.fillStyle = '#' + c.getHexString(); g.fillRect(x, y, len, 32);
        g.strokeStyle = 'rgba(20,10,0,0.25)'; g.lineWidth = 0.7;
        for (let i = 0; i < 5; i++) { g.beginPath(); const yy = y + 4 + r() * 24; g.moveTo(x, yy); g.bezierCurveTo(x + len / 3, yy + 3, x + len / 2, yy - 3, x + len, yy); g.stroke(); }
        g.fillStyle = 'rgba(15,8,0,0.6)'; g.fillRect(x, y, 2, 32);
        x += len;
      }
      g.fillStyle = 'rgba(15,8,0,0.55)'; g.fillRect(0, y, w, 2);
    }
    gravyr(g, w, h, 0.07, 13);
  }, { upprepa });
}

export function sten(upprepa = [2, 4]) {
  return skapa('sten', 256, 256, (g, w, h) => {
    const r = rng(21);
    for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) {
      const l = 38 + r() * 12; g.fillStyle = `hsl(30, 22%, ${l}%)`; g.fillRect(x + 2, y + 2, 60, 60);
    }
    gravyr(g, w, h, 0.12, 23);
  }, { upprepa });
}

/** Snötäckt mark i nattljus: blåvit, mjukt ojämn, med svaga svackor. */
export function sno(upprepa = [2, 2]) {
  return skapa('sno', 256, 256, (g, w, h) => {
    const r = rng(77);
    g.fillStyle = '#d9e0ea'; g.fillRect(0, 0, w, h);
    // Mjuka drivor: ljusare och blåare fläckar som går ihop över kanterna
    for (let i = 0; i < 70; i++) {
      const x = r() * w, y = r() * h, R = 18 + r() * 46, ljus = r() < 0.55;
      for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, R);
        gr.addColorStop(0, ljus ? 'rgba(250,252,255,0.5)' : 'rgba(150,168,196,0.32)'); gr.addColorStop(1, ljus ? 'rgba(250,252,255,0)' : 'rgba(150,168,196,0)');
        g.fillStyle = gr; g.fillRect(x + dx - R, y + dy - R, R * 2, R * 2);
      }
    }
    // Fint korn
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.25 * r()})` : `rgba(120,140,170,${0.2 * r()})`; g.fillRect(r() * w, r() * h, 1 + r(), 1 + r()); }
  }, { upprepa });
}

/** Nertrampad snö: mörkare, packad fläck med stövelavtryck, genomskinlig i kanten. Läggs på snötäckt mark. */
export function trampadSno(seed = 3) {
  return skapa('trampadsno' + seed, 256, 256, (g, w, h) => {
    const r = rng(seed * 13 + 5);
    // Packad snö: något mörkare och blåare än den orörda, tonar ut helt en bit innanför kanten
    const gr = g.createRadialGradient(w / 2, h / 2, w * 0.08, w / 2, h / 2, w * 0.44);
    gr.addColorStop(0, 'rgba(126,140,164,0.6)'); gr.addColorStop(0.65, 'rgba(126,140,164,0.38)'); gr.addColorStop(1, 'rgba(126,140,164,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // Stövelavtryck i par, som steg åt olika håll
    for (let i = 0; i < 20; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * w * 0.34, x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d;
      g.save(); g.translate(x, y); g.rotate(r() * Math.PI * 2);
      for (const [dx, dy] of [[-6, -9], [6, 9]]) {
        g.fillStyle = `rgba(62,74,98,${0.45 + r() * 0.25})`;
        g.beginPath(); g.ellipse(dx, dy - 4, 3.6, 6.2, 0, 0, Math.PI * 2); g.fill(); // sula
        g.beginPath(); g.ellipse(dx, dy + 5.5, 3.1, 3.1, 0, 0, Math.PI * 2); g.fill(); // klack
      }
      g.restore();
    }
  });
}

/** Räfflad järnplåt (lanternans golv). */
export function jarnplat(upprepa = [2, 2]) {
  return skapa('jarnplat', 256, 256, (g, w, h) => {
    g.fillStyle = '#3c3e40'; g.fillRect(0, 0, w, h);
    const r = rng(71);
    for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) {
      g.save(); g.translate(x + 16, y + 16); g.rotate(((x + y) / 32) % 2 ? 0.8 : -0.8);
      g.fillStyle = 'rgba(120,122,124,0.55)'; g.fillRect(-9, -2.5, 18, 5); g.restore();
    }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() < 0.6 ? '90,60,40' : '20,20,20'},${r() * 0.18})`; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 6, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(15,15,15,0.7)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
  }, { upprepa });
}

export function matta(variant = 0) {
  const nyckel = variant ? 'matta' + variant : 'matta';
  return skapa(nyckel, 512, 384, (g, w, h) => {
    const toner = variant === 1
      ? { kant: '#2b3627', guld: '#9f8754', b: '#1e271c', mitt: '#354330', r: '#273124', c: '#8d7546', seed: 35 }
      : variant === 2
        ? { kant: '#1b2433', guld: '#a38952', b: '#171f2d', mitt: '#222f42', r: '#2d2226', c: '#967d4d', seed: 37 }
        : { kant: '#4d1f19', guld: '#a17f49', b: '#241b24', mitt: '#61281f', r: '#311b1b', c: '#9a7a47', seed: 31 };
    g.fillStyle = toner.kant; g.fillRect(0, 0, w, h);
    const ram = (i, lw, f) => { g.strokeStyle = f; g.lineWidth = lw; g.strokeRect(i, i, w - 2 * i, h - 2 * i); };
    ram(12, 6, toner.b); ram(24, 9, toner.guld); ram(40, 8, toner.r); ram(52, 4, toner.guld);
    g.fillStyle = toner.mitt; g.fillRect(58, 58, w - 116, h - 116);
    const r = rng(toner.seed);
    // Vävd medaljong integrerad i ullen (inga hårda kartoonromber eller ljusa prickar)
    g.save(); g.translate(w / 2, h / 2); g.globalAlpha = 0.72;
    for (const [sx, sy, f] of [[116, 86, toner.b], [96, 70, toner.guld], [76, 54, toner.kant], [44, 30, toner.c]]) {
      g.fillStyle = f; g.beginPath();
      g.moveTo(0, -sy); g.quadraticCurveTo(sx * 0.45, -sy * 0.6, sx, 0);
      g.quadraticCurveTo(sx * 0.45, sy * 0.6, 0, sy);
      g.quadraticCurveTo(-sx * 0.45, sy * 0.6, -sx, 0);
      g.quadraticCurveTo(-sx * 0.45, -sy * 0.6, 0, -sy);
      g.closePath(); g.fill();
    }
    g.strokeStyle = toner.guld; g.lineWidth = 2; g.globalAlpha = 0.55;
    g.beginPath(); g.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2); g.stroke();
    g.restore();
    // Diskret slitage i kanter och mitt
    const slitage = g.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.55);
    slitage.addColorStop(0, 'rgba(220,205,180,0.08)'); slitage.addColorStop(1, 'rgba(15,10,6,0.22)');
    g.fillStyle = slitage; g.fillRect(0, 0, w, h);
    // Tät ullväv (korsande trådar)
    for (let y = 0; y < h; y += 3) { g.fillStyle = y % 6 ? 'rgba(0,0,0,0.09)' : 'rgba(255,240,215,0.04)'; g.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 3) { g.fillStyle = x % 6 ? 'rgba(0,0,0,0.07)' : 'rgba(255,240,215,0.03)'; g.fillRect(x, 0, 1, h); }
    // Diskret frans i kortändar
    for (let x = 0; x < w; x += 5) { g.fillStyle = `rgba(210,196,170,${0.32 + r() * 0.25})`; g.fillRect(x, 0, 2, 4); g.fillRect(x, h - 4, 2, 4); }
    gravyr(g, w, h, 0.05, toner.seed + 2);
  });
}

export function duk() {
  return skapa('duk', 128, 128, (g, w, h) => {
    g.fillStyle = '#ece5d6'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 4) {
      g.fillStyle = i % 8 ? 'rgba(120,104,80,0.045)' : 'rgba(255,252,244,0.08)';
      g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1);
    }
    g.strokeStyle = 'rgba(130,115,90,0.09)'; g.lineWidth = 1;
    g.strokeRect(4, 4, w - 8, h - 8);
    gravyr(g, w, h, 0.025, 41);
  }, { upprepa: [2, 2] });
}

export function natt() {
  return skapa('natt', 256, 384, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#070b16'); gr.addColorStop(0.45, '#101a2e'); gr.addColorStop(0.75, '#1c2a40'); gr.addColorStop(0.9, '#19222f'); gr.addColorStop(1, '#0e131a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(51);
    // Svaga nordiska stjärnor högt upp
    for (let i = 0; i < 48; i++) {
      const x = r() * w, y = r() * h * 0.48, sr = 0.6 + r() * 1.1;
      g.fillStyle = `rgba(224,236,255,${0.25 + r() * 0.55})`;
      g.beginPath(); g.arc(x, y, sr, 0, 7); g.fill();
    }
    // Halvmåne med sval silverblå gloria
    const mx = w * 0.68, my = h * 0.23;
    const mg = g.createRadialGradient(mx, my, 4, mx, my, 64);
    mg.addColorStop(0, 'rgba(186,214,250,0.42)'); mg.addColorStop(0.32, 'rgba(120,156,204,0.16)'); mg.addColorStop(1, 'rgba(16,26,46,0)');
    g.fillStyle = mg; g.beginPath(); g.arc(mx, my, 64, 0, 7); g.fill();
    g.fillStyle = '#dceaff'; g.beginPath(); g.arc(mx, my, 15, 0, 7); g.fill();
    g.fillStyle = '#111b30'; g.beginPath(); g.arc(mx - 6, my - 3, 13.5, 0, 7); g.fill();
    // Månbelysta molnslöjor
    for (let i = 0; i < 8; i++) {
      const cx = r() * w, cy = r() * h * 0.58, rx = 44 + r() * 72, ry = 10 + r() * 20;
      const cg = g.createRadialGradient(cx, cy, 0, cx, cy, rx);
      cg.addColorStop(0, 'rgba(72,96,130,0.20)'); cg.addColorStop(1, 'rgba(18,26,42,0)');
      g.fillStyle = cg; g.save(); g.translate(cx, cy); g.scale(1, ry / rx); g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
    }
    // Bakre dimhöljd ås
    g.fillStyle = 'rgba(17,25,38,0.86)';
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 12) g.lineTo(x, h * 0.69 + Math.sin(x * 0.024) * 14 + Math.cos(x * 0.06) * 6);
    g.lineTo(w, h); g.closePath(); g.fill();
    // Varma fjärrljus från en gård eller gatlykta vid horisonten
    for (const [lx, ly, lr] of [[w * 0.22, h * 0.77, 1.8], [w * 0.25, h * 0.775, 1.4], [w * 0.79, h * 0.755, 2.0]]) {
      const lg = g.createRadialGradient(lx, ly, 0, lx, ly, lr * 7);
      lg.addColorStop(0, 'rgba(255,210,130,0.88)'); lg.addColorStop(0.3, 'rgba(255,176,92,0.25)'); lg.addColorStop(1, 'rgba(255,176,92,0)');
      g.fillStyle = lg; g.beginPath(); g.arc(lx, ly, lr * 7, 0, 7); g.fill();
    }
    // Främre mörk gransiluett
    g.fillStyle = 'rgba(8,11,16,0.94)';
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 7) {
      const gran = (x % 14 === 0 ? 18 : 6) + r() * 14;
      g.lineTo(x, h * 0.85 - gran * (0.6 + 0.4 * Math.sin(x * 0.05)));
    }
    g.lineTo(w, h); g.closePath(); g.fill();
  });
}

export function utsikt() {
  return skapa('utsikt', 1024, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#e8c99a'); gr.addColorStop(0.45, '#f1d6a8'); gr.addColorStop(0.55, '#9aa59a'); gr.addColorStop(1, '#5d6d68');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,230,180,0.6)'; g.beginPath(); g.arc(w * 0.7, h * 0.47, 18, 0, 7); g.fill();
    const r = rng(61);
    g.fillStyle = '#4a5240';
    for (let i = 0; i < 7; i++) {
      const x = r() * w, bw = 80 + r() * 200, bh = 10 + r() * 22, y = h * 0.53;
      g.beginPath(); g.moveTo(x - bw / 2, y); g.quadraticCurveTo(x, y - bh * 2, x + bw / 2, y); g.fill();
    }
    g.strokeStyle = 'rgba(255,235,200,0.35)';
    for (let i = 0; i < 60; i++) { const y = h * 0.56 + r() * h * 0.4; const x = r() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + r() * 30, y); g.stroke(); }
    g.fillStyle = '#3c4a32';
    for (let x = 0; x < w; x += 6) { const hh = 30 + Math.sin(x * 0.02) * 12 + r() * 14; g.fillRect(x, h - hh, 7, hh); }
    gravyr(g, w, h, 0.06, 63);
  });
}

export function malning(seed = 71) {
  return skapa('malning' + seed, 256, 180, (g, w, h) => {
    const r = rng(seed);
    const typ = Math.abs(seed) % 4;
    if (typ === 0) {
      // Herrgård vid lugn sjö och björkdunge
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#e0caa0'); gr.addColorStop(0.55, '#b8a87a'); gr.addColorStop(0.6, '#7a8474'); gr.addColorStop(1, '#58523e');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#4c5c34';
      for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(r() * w, h * 0.48 + r() * 14, 16 + r() * 24, 0, 7); g.fill(); }
      g.fillStyle = '#eadcc0'; g.fillRect(w * 0.4, h * 0.36, 54, 30);
      g.fillStyle = '#7a2e1f'; g.beginPath(); g.moveTo(w * 0.4 - 6, h * 0.36); g.lineTo(w * 0.4 + 27, h * 0.24); g.lineTo(w * 0.4 + 60, h * 0.36); g.fill();
      g.strokeStyle = 'rgba(255,240,200,0.3)';
      for (let i = 0; i < 16; i++) { g.beginPath(); const y = h * 0.65 + r() * 50, x = r() * w; g.moveTo(x, y); g.lineTo(x + 14 + r() * 24, y); g.stroke(); }
    } else if (typ === 1) {
      // Skärgårdshav i skymning med klippor och segel
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#d9b584'); gr.addColorStop(0.52, '#f0d49a'); gr.addColorStop(0.54, '#5a6668'); gr.addColorStop(1, '#2b363a');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,225,160,0.6)'; g.beginPath(); g.arc(w * 0.65, h * 0.46, 16, 0, 7); g.fill();
      g.fillStyle = '#3a342c'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.66); g.quadraticCurveTo(w * 0.26, h * 0.56, w * 0.46, h); g.fill();
      g.fillStyle = '#efe2c8'; g.beginPath(); g.moveTo(w * 0.72, h * 0.53); g.lineTo(w * 0.74, h * 0.36); g.lineTo(w * 0.78, h * 0.53); g.fill();
      g.fillStyle = '#241a12'; g.fillRect(w * 0.71, h * 0.53, 20, 4);
    } else if (typ === 2) {
      // Mörkt stilleben med kruka och blommor
      const gr = g.createRadialGradient(w * 0.5, h * 0.45, 12, w * 0.5, h * 0.5, w * 0.7);
      gr.addColorStop(0, '#4c3a28'); gr.addColorStop(1, '#1a120a');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#3a2414'; g.fillRect(0, h * 0.72, w, h * 0.28);
      g.fillStyle = '#a87d3c'; g.beginPath(); g.ellipse(w * 0.5, h * 0.64, 22, 28, 0, 0, 7); g.fill();
      for (const [dx, dy, c] of [[-24, -18, '#a83c2a'], [0, -28, '#e8d098'], [22, -14, '#b85038'], [-12, -8, '#d4b86a'], [14, -22, '#6a7a42']]) {
        g.fillStyle = c; g.beginPath(); g.arc(w * 0.5 + dx, h * 0.44 + dy, 12, 0, 7); g.fill();
      }
    } else {
      // Vinterkväll med granar och upplyst stugfönster
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#3a4658'); gr.addColorStop(0.58, '#8a94a0'); gr.addColorStop(0.6, '#d8dde2'); gr.addColorStop(1, '#aab4be');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#2c3a2c';
      for (let i = 0; i < 6; i++) { const tx = 20 + i * 42; g.beginPath(); g.moveTo(tx - 16, h * 0.68); g.lineTo(tx, h * 0.28 + (i % 2) * 14); g.lineTo(tx + 16, h * 0.68); g.fill(); }
      g.fillStyle = '#6a2418'; g.fillRect(w * 0.55, h * 0.55, 42, 24);
      g.fillStyle = '#f2ead8'; g.beginPath(); g.moveTo(w * 0.55 - 5, h * 0.55); g.lineTo(w * 0.55 + 21, h * 0.44); g.lineTo(w * 0.55 + 47, h * 0.55); g.fill();
      g.fillStyle = '#ffd268'; g.fillRect(w * 0.55 + 14, h * 0.61, 10, 10);
    }
    gravyr(g, w, h, 0.14, seed + 1);
  });
}

/** Oljeporträtt: en person i halvfigur mot mörk bakgrund (porträttgallerier). Utseendet varierar med seed. */
export function portratt(seed = 1) {
  return skapa('portratt' + seed, 192, 256, (g, w, h) => {
    const r = rng(seed * 7 + 3);
    const gr = g.createRadialGradient(w * 0.5, h * 0.38, 10, w * 0.5, h * 0.45, h * 0.7);
    gr.addColorStop(0, '#5a4630'); gr.addColorStop(1, '#1e150c');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const kvinna = seed % 2 === 1;
    const uniform = !kvinna && r() < 0.5;
    const drakt = kvinna ? ['#6a4a7a', '#7a3a2a', '#3a6a6a'][seed % 3] : uniform ? '#1e2a4a' : '#1a1612';
    const harfarg = ['#2a1a10', '#5a3a22', '#8a8478', '#c8c0b0'][Math.floor(r() * 4)];
    const cx = w / 2;
    // Axlar och dräkt
    g.fillStyle = drakt; g.beginPath();
    g.moveTo(cx - 80, h); g.quadraticCurveTo(cx - 78, h * 0.66, cx - 30, h * 0.6); g.lineTo(cx + 30, h * 0.6);
    g.quadraticCurveTo(cx + 78, h * 0.66, cx + 80, h); g.fill();
    if (kvinna) { g.fillStyle = '#e8d8c0'; g.beginPath(); g.ellipse(cx, h * 0.63, 26, 10, 0, 0, Math.PI); g.fill(); }
    else {
      g.fillStyle = '#efe6d2'; g.beginPath(); g.moveTo(cx - 14, h * 0.6); g.lineTo(cx, h * 0.72); g.lineTo(cx + 14, h * 0.6); g.fill();
      if (uniform) { g.fillStyle = '#c8a040'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(cx, h * 0.76 + i * 14, 2.5, 0, 7); g.fill(); } g.fillRect(cx - 62, h * 0.66, 22, 5); g.fillRect(cx + 40, h * 0.66, 22, 5); }
      else { g.fillStyle = '#1a1a1a'; g.fillRect(cx - 4, h * 0.62, 8, 22); }
    }
    // Hals och ansikte
    g.fillStyle = '#d8b090'; g.fillRect(cx - 9, h * 0.5, 18, h * 0.11);
    g.fillStyle = '#e2bc98'; g.beginPath(); g.ellipse(cx, h * 0.4, 25, 32, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(120,70,40,0.35)'; g.beginPath(); g.ellipse(cx + 9, h * 0.42, 12, 26, 0, 0, 7); g.fill();
    // Hår
    g.fillStyle = harfarg; g.beginPath();
    if (kvinna) { g.ellipse(cx, h * 0.33, 30, 24, 0, Math.PI, 2 * Math.PI); g.fill(); g.beginPath(); g.arc(cx, h * 0.24, 14, 0, 7); g.fill(); }
    else { g.ellipse(cx, h * 0.33, 27, 17, 0, Math.PI, 2 * Math.PI); g.fill(); if (r() < 0.6) { g.fillRect(cx - 12, h * 0.45, 24, 5); } }
    // Ögon och mun
    g.fillStyle = '#3a2a1a'; g.fillRect(cx - 12, h * 0.385, 6, 3); g.fillRect(cx + 6, h * 0.385, 6, 3);
    g.fillStyle = '#9a5a48'; g.fillRect(cx - 6, h * 0.475, 12, 2);
    gravyr(g, w, h, 0.18, seed + 5);
  });
}

/** Ett inramat gruppfotografi i bleka färger: personalen i två rader i snön, en i röd anorak längst fram. */
export function fotografi(seed = 1) {
  return skapa('fotografi' + seed, 256, 172, (g, w, h) => {
    const r = rng(seed * 11 + 1);
    g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, h); // vit kant
    const x0 = 10, y0 = 10, bw = w - 20, bh = h - 20;
    g.fillStyle = '#7a5a3c'; g.fillRect(x0, y0, bw, bh * 0.55); // timmerväggen bakom
    g.fillStyle = 'rgba(40,25,10,0.25)'; for (let y = y0 + 8; y < y0 + bh * 0.55; y += 9) g.fillRect(x0, y, bw, 2);
    g.fillStyle = '#e6e8ea'; g.fillRect(x0, y0 + bh * 0.55, bw, bh * 0.45); // snön
    const figur = (x, y, s, kropp, har = '#4a3420') => {
      g.fillStyle = kropp; g.beginPath(); g.moveTo(x - 9 * s, y + 34 * s); g.quadraticCurveTo(x - 10 * s, y + 8 * s, x, y + 6 * s); g.quadraticCurveTo(x + 10 * s, y + 8 * s, x + 9 * s, y + 34 * s); g.fill();
      g.fillStyle = '#e0bc9c'; g.beginPath(); g.arc(x, y, 6 * s, 0, 7); g.fill();
      g.fillStyle = har; g.beginPath(); g.arc(x, y - 2 * s, 6 * s, Math.PI, 2 * Math.PI); g.fill();
    };
    const bak = ['#2a2a30', '#3a3a44', '#4a2a2a', '#2a3a2a', '#303040'];
    for (let i = 0; i < 5; i++) figur(x0 + 30 + i * 46, y0 + 42, 1, bak[i], ['#4a3420', '#8a8478', '#2a1a10', '#6a4a2a', '#3a2a1a'][Math.floor(r() * 5)]);
    // Främre raden: längst fram Birgit i röd anorak, bredvid henne Claes med armen om hennes axlar
    const fram = [['#2a2a34', '#5a3a22'], ['#c0302a', '#c8a050'], ['#1e2a4a', '#3a2a1a'], ['#3a3a30', '#8a8478']];
    fram.forEach(([k, hr], i) => figur(x0 + 54 + i * 48, y0 + 74, 1.15, k, hr));
    g.strokeStyle = '#1e2a4a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 + 150, y0 + 94); g.quadraticCurveTo(x0 + 128, y0 + 88, x0 + 110, y0 + 94); g.stroke();
    // Blekt fotopapper
    g.fillStyle = 'rgba(230,200,140,0.22)'; g.fillRect(x0, y0, bw, bh);
    gravyr(g, w, h, 0.1, seed + 9);
  });
}

export function papper(rader = true) {
  return skapa('papper' + rader, 128, 160, (g, w, h) => {
    g.fillStyle = '#efe2c4'; g.fillRect(0, 0, w, h);
    if (rader) { g.strokeStyle = 'rgba(60,40,20,0.55)'; g.lineWidth = 1.2; const r = rng(81);
      for (let y = 18; y < h - 10; y += 10) { g.beginPath(); g.moveTo(12, y); g.lineTo(12 + r() * (w - 30) + 10, y); g.stroke(); } }
    gravyr(g, w, h, 0.08, 83);
  });
}

/** Dagstidning, hopvikt: tidningshuvud, rubrik och spalter. */
export function tidning() {
  return skapa('tidning', 160, 224, (g, w, h) => {
    g.fillStyle = '#e6dcc2'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2a2018'; g.font = 'bold 20px Georgia, serif'; g.textAlign = 'center'; g.fillText('ÖSTGÖTA-POSTEN', w / 2, 24);
    g.fillRect(8, 31, w - 16, 2); g.fillRect(8, 36, w - 16, 1);
    g.font = 'bold 13px Georgia, serif'; g.fillText('Kanaltrafiken ökar', w / 2, 54);
    const r = rng(41); g.strokeStyle = 'rgba(40,30,20,0.6)'; g.lineWidth = 1;
    for (let k = 0; k < 3; k++) for (let y = 66; y < h - 8; y += 5) { const x0 = 8 + k * 50; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + 34 + r() * 10, y); g.stroke(); }
    gravyr(g, w, h, 0.07, 43);
  });
}

export function urtavla() {
  return skapa('urtavla', 128, 128, (g, w) => {
    g.fillStyle = '#efe2c4'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill();
    g.strokeStyle = '#3a2a18'; g.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(64 + Math.sin(a) * 48, 64 - Math.cos(a) * 48); g.lineTo(64 + Math.sin(a) * 56, 64 - Math.cos(a) * 56); g.stroke(); }
    g.lineWidth = 4; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + 30 * Math.sin(5.65), 64 - 30 * Math.cos(5.65)); g.stroke();
    g.lineWidth = 2.5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + 46 * Math.sin(1.47), 64 - 46 * Math.cos(1.47)); g.stroke();
  });
}

export function lader(farg = '#5b2f1b') {
  return skapa('lader' + farg, 128, 128, (g, w, h) => {
    g.fillStyle = farg; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(230,190,120,0.55)'; g.lineWidth = 2; g.strokeRect(8, 8, w - 16, h - 16);
    g.strokeRect(14, 14, w - 28, h - 28);
    gravyr(g, w, h, 0.2, 91);
  });
}

export function siffra(text) {
  return skapa('siffra' + text, 64, 64, (g) => {
    const gr = g.createRadialGradient(28, 24, 4, 32, 32, 32);
    gr.addColorStop(0, '#f3d995'); gr.addColorStop(1, '#8a6224');
    g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill();
    g.strokeStyle = '#4a3010'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#2b1a08'; g.font = 'bold 36px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 32, 35);
  });
}

export function glod() {
  return skapa('glod', 64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,236,170,1)'); gr.addColorStop(0.25, 'rgba(255,200,90,0.75)');
    gr.addColorStop(0.6, 'rgba(255,160,50,0.18)'); gr.addColorStop(1, 'rgba(255,140,40,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });
}

/**
 * Markör ovanför det som går att undersöka: en mässingsbricka med utropstecken ('ledtrad'),
 * en uppslagen bok ('bok') eller en pil ('dorr'). Ritas med former, inte typsnitt, så att den ser
 * likadan ut överallt.
 */
export function markor(typ = 'ledtrad') {
  return skapa('markor-' + typ, 128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    // Mjuk skugga
    const sh = g.createRadialGradient(64, 68, 28, 64, 68, 56);
    sh.addColorStop(0, 'rgba(0,0,0,0.42)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh; g.beginPath(); g.arc(64, 68, 56, 0, Math.PI * 2); g.fill();
    // Återhållsam mörk skifferkärna med tunn dubbel mässingsring
    g.fillStyle = 'rgba(20,17,14,0.84)'; g.beginPath(); g.arc(64, 64, 44, 0, Math.PI * 2); g.fill();
    g.lineWidth = 3.5; g.strokeStyle = '#d9be82'; g.beginPath(); g.arc(64, 64, 43, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(223,193,132,0.38)'; g.beginPath(); g.arc(64, 64, 37, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#f4ede0'; g.strokeStyle = '#f4ede0';
    if (typ === 'ledtrad') {
      g.beginPath(); g.moveTo(59, 34); g.lineTo(69, 34); g.lineTo(67, 74); g.lineTo(61, 74); g.closePath(); g.fill();
      g.beginPath(); g.arc(64, 88, 6.5, 0, Math.PI * 2); g.fill();
    } else if (typ === 'bok') {
      g.lineWidth = 4; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(64, 46); g.quadraticCurveTo(50, 39, 36, 44); g.lineTo(36, 82); g.quadraticCurveTo(50, 77, 64, 84); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(64, 46); g.quadraticCurveTo(78, 39, 92, 44); g.lineTo(92, 82); g.quadraticCurveTo(78, 77, 64, 84); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(64, 46); g.lineTo(64, 84); g.stroke();
    } else {
      g.lineWidth = 5.5; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(40, 64); g.lineTo(84, 64); g.moveTo(68, 46); g.lineTo(86, 64); g.lineTo(68, 82); g.stroke();
    }
  });
}

export function tak() {
  return skapa('tak', 128, 128, (g, w, h) => {
    const r = rng(99);
    g.fillStyle = '#d4c9b2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      const x = r() * w, y = r() * h, R = 16 + r() * 34;
      const gr = g.createRadialGradient(x, y, 0, x, y, R);
      gr.addColorStop(0, r() < 0.5 ? 'rgba(255,250,240,0.04)' : 'rgba(60,50,38,0.035)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2);
    }
    gravyr(g, w, h, 0.03, 99);
  }, { upprepa: [2, 2] });
}

/** Skylt eller lapp med text (handskrift eller tryck). */
export function skylt(text, { bredd = 256, hojd = 96, grund = '#e9dcbc', farg = '#2b1a0a', typsnitt = 'Georgia, serif', storlek = 40, kant = true, rader = null } = {}) {
  return skapa('skylt' + text + bredd + hojd + grund + farg + storlek + kant, bredd, hojd, (g, w, h) => {
    g.fillStyle = grund; g.fillRect(0, 0, w, h);
    if (kant) { g.strokeStyle = farg; g.globalAlpha = 0.7; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); g.globalAlpha = 1; }
    g.fillStyle = farg; g.textAlign = 'center'; g.textBaseline = 'middle';
    const r = rader || String(text).split('\n');
    const lh = storlek * 1.15;
    g.font = `bold ${storlek}px ${typsnitt}`;
    r.forEach((t, i) => g.fillText(t, w / 2, h / 2 + (i - (r.length - 1) / 2) * lh));
    gravyr(g, w, h, 0.06, 7);
  });
}

/** Natt med snöstorm (tågfönster). */
export function snostorm() {
  return skapa('snostorm', 256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#080e1a');
    gr.addColorStop(0.50, '#142034');
    gr.addColorStop(0.84, '#222f42');
    gr.addColorStop(1, '#141c28');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(77);
    // Svag månbelyst molnglöd bakom snöslöjorna
    const mg = g.createRadialGradient(w * 0.72, h * 0.24, 6, w * 0.72, h * 0.24, 92);
    mg.addColorStop(0, 'rgba(155,188,228,0.28)'); mg.addColorStop(0.5, 'rgba(84,112,150,0.12)'); mg.addColorStop(1, 'rgba(20,30,46,0)');
    g.fillStyle = mg; g.beginPath(); g.arc(w * 0.72, h * 0.24, 92, 0, 7); g.fill();
    // Mjuka drivande moln- och snöslöjor
    for (let i = 0; i < 9; i++) {
      const cx = r() * w, cy = r() * h * 0.85, rx = 44 + r() * 72, ry = 14 + r() * 24;
      const cg = g.createRadialGradient(cx, cy, 0, cx, cy, rx);
      cg.addColorStop(0, 'rgba(92,110,136,0.16)'); cg.addColorStop(1, 'rgba(20,28,42,0)');
      g.fillStyle = cg; g.save(); g.translate(cx, cy); g.scale(1, ry / rx); g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
    }
    // Mörk skogssiluett längs nederkanten
    g.fillStyle = 'rgba(7,11,18,0.84)';
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 10) g.lineTo(x, h * 0.79 + Math.sin(x * 0.05) * 8 + (r() - 0.5) * 16);
    g.lineTo(w, h); g.closePath(); g.fill();
    // Skymtad telegrafstolpe och svag fjärrlykta bortom skogen
    g.strokeStyle = 'rgba(12,16,24,0.82)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(w * 0.26, h * 0.58); g.lineTo(w * 0.26, h * 0.88); g.moveTo(w * 0.22, h * 0.62); g.lineTo(w * 0.30, h * 0.62); g.stroke();
    const fl = g.createRadialGradient(w * 0.26, h * 0.74, 0, w * 0.26, h * 0.74, 24);
    fl.addColorStop(0, 'rgba(255,212,135,0.68)'); fl.addColorStop(0.35, 'rgba(255,176,92,0.18)'); fl.addColorStop(1, 'rgba(255,176,92,0)');
    g.fillStyle = fl; g.beginPath(); g.arc(w * 0.26, h * 0.74, 24, 0, 7); g.fill();
    // Fina genomskinliga fartstråk i snöyran
    for (let i = 0; i < 48; i++) {
      const x = r() * w, y = r() * h, l = 10 + r() * 22;
      g.strokeStyle = `rgba(210,224,242,${0.06 + r() * 0.14})`;
      g.lineWidth = 0.7 + r() * 0.6;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - l, y + l * 0.28); g.stroke();
    }
    // Mjuka runda snöflingor (inga kantiga kvadrater)
    for (let i = 0; i < 110; i++) {
      const x = r() * w, y = r() * h, rad = 0.8 + r() * 2.2;
      const fg = g.createRadialGradient(x, y, 0, x, y, rad);
      const a = 0.22 + r() * 0.48;
      fg.addColorStop(0, `rgba(225,235,248,${a})`);
      fg.addColorStop(1, 'rgba(225,235,248,0)');
      g.fillStyle = fg; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    }
  });
}
/** Frost i fönsterkanten. */
export function frost() {
  return skapa('frost', 256, 256, (g, w, h) => {
    // Rimfrost som kryper in från rutans kanter: tät och vit ytterst, med fjäderformade kristaller inåt
    const id = g.createImageData(w, h), d = id.data, r = rng(79), N = 64, brus = new Float32Array(N * N).map(() => r());
    const n = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y, b = (i, k) => brus[((k % N + N) % N) * N + ((i % N + N) % N)], sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy); return (b(X, Y) * (1 - sx) + b(X + 1, Y) * sx) * (1 - sy) + (b(X, Y + 1) * (1 - sx) + b(X + 1, Y + 1) * sx) * sy; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const kant = Math.min(x, w - 1 - x, (h - 1 - y) * 0.6, y * 1.5) / w, f = n(x / 21, y / 21) * 0.55 + n(x / 9, y / 9) * 0.3 + n(x / 3.5, y / 3.5) * 0.15;
      const a = Math.max(0, Math.min(1, (0.30 * f + 0.05 - kant) / 0.13)), fj = 0.6 + 0.4 * Math.abs(Math.sin((x + y) * 0.35 + f * 26) * Math.sin((x - y) * 0.35 + f * 22));
      const i = (y * w + x) * 4; d[i] = 214; d[i + 1] = 226; d[i + 2] = 240; d[i + 3] = 235 * a * fj * (0.55 + 0.45 * f * 1.6);
    }
    g.putImageData(id, 0, 0);
  });
}
/** Urtavla med valfri tid (timme, minut). */
export function urtavlaTid(tim, min, { sprucken = false } = {}) {
  return skapa(`urtid${tim}:${min}:${sprucken}`, 128, 128, (g) => {
    g.fillStyle = '#efe2c4'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill();
    g.strokeStyle = '#3a2a18'; g.lineWidth = 3;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(64 + Math.sin(a) * 48, 64 - Math.cos(a) * 48); g.lineTo(64 + Math.sin(a) * 56, 64 - Math.cos(a) * 56); g.stroke(); }
    g.fillStyle = '#3a2a18'; g.font = 'bold 13px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [n, a] of [[12, 0], [3, 90], [6, 180], [9, 270]]) g.fillText(String(n), 64 + Math.sin(a * Math.PI / 180) * 40, 64 - Math.cos(a * Math.PI / 180) * 40);
    const ta = ((tim % 12) + min / 60) / 12 * Math.PI * 2, ma = min / 60 * Math.PI * 2;
    g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + 28 * Math.sin(ta), 64 - 28 * Math.cos(ta)); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + 46 * Math.sin(ma), 64 - 46 * Math.cos(ma)); g.stroke();
    if (sprucken) { g.strokeStyle = 'rgba(30,20,10,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(20, 30); g.lineTo(60, 70); g.lineTo(52, 110); g.moveTo(60, 70); g.lineTo(108, 84); g.stroke(); }
  });
}
/** Ränder (tyg, tapet i modern miljö). */
export function rander(a = '#e8e4da', b = '#d7d0c0', n = 8) {
  return skapa('rander' + a + b + n, 64, 64, (g, w, h) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect((i * w) / n, 0, w / n, h); } });
}
/** Gräs och mark. */
export function grasmark(farg = '#5f7a3a') {
  return skapa('gras' + farg, 256, 256, (g, w, h) => {
    g.fillStyle = farg; g.fillRect(0, 0, w, h);
    const r = rng(101);
    for (let i = 0; i < 1600; i++) { g.strokeStyle = `rgba(${30 + r() * 60},${70 + r() * 70},${20 + r() * 30},0.7)`; const x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 3 - r() * 5); g.stroke(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = ['#f5f0d8', '#e8d64a', '#c97fb5'][i % 3]; g.beginPath(); g.arc(r() * w, r() * h, 1.6, 0, 7); g.fill(); }
  }, { upprepa: [8, 8] });
}
/** Himmel (rundpanorama) i valfria färger, med valfri horisont. */
export function himmel(topp = '#9fb6c8', botten = '#e8dcc0', { hav = null, berg = null, seed = 5 } = {}) {
  return skapa('himmel' + topp + botten + hav + berg + seed, 1024, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, topp); gr.addColorStop(0.62, botten); gr.addColorStop(1, hav || botten);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(seed);
    if (berg) { g.fillStyle = berg; for (let i = 0; i < 9; i++) { const x = r() * w, bw = 120 + r() * 260, bh = 14 + r() * 30; g.beginPath(); g.moveTo(x - bw / 2, h * 0.64); g.quadraticCurveTo(x, h * 0.64 - bh * 2, x + bw / 2, h * 0.64); g.fill(); } }
    if (hav) { g.fillStyle = hav; g.fillRect(0, h * 0.64, w, h * 0.36); g.strokeStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 80; i++) { const y = h * 0.66 + r() * h * 0.32, x = r() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8 + r() * 26, y); g.stroke(); } }
    gravyr(g, w, h, 0.05, seed + 3);
  });
}
/** Dagsljus genom ett fönster: himmel, björkar och gräs. */
export function dagsljus() {
  return skapa('dagsljus', 128, 160, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#bcd2dc'); gr.addColorStop(0.6, '#eef0e0'); gr.addColorStop(0.62, '#8aa05a'); gr.addColorStop(1, '#6a8440');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(17);
    for (let i = 0; i < 7; i++) { g.fillStyle = `rgba(${70 + r() * 40},${110 + r() * 40},50,0.8)`; g.beginPath(); g.arc(r() * w, h * 0.5 + r() * 12, 12 + r() * 14, 0, 7); g.fill(); }
    gravyr(g, w, h, 0.05, 3);
  });
}
/** Park en vinternatt: himmel, granar och kala träd bakom ett järnstaket med snö på muren. En bild täcker 7 m × väggens höjd och går ihop i sidled. */
export function park(himmel = '#0b111c') {
  return skapa('park' + himmel, 1024, 512, (g, w, h) => {
    const r = rng(41);
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, himmel); sky.addColorStop(0.55, '#1b2738'); sky.addColorStop(0.8, '#2f3f54'); sky.addColorStop(1, '#3b4a5d');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(225,235,255,${(0.15 + r() * 0.5).toFixed(2)})`; g.fillRect(r() * w, r() * h * 0.45, 1.6, 1.6); }
    const tre = (rita) => { for (const dx of [-w, 0, w]) { g.save(); g.translate(dx, 0); rita(); g.restore(); } };
    const mark = h * 0.80;
    const gran = (x, hojd, farg, sno) => tre(() => {
      const lager = 7;
      for (let i = 0; i < lager; i++) {
        const y = mark - hojd + (hojd * i) / lager, b = hojd * (0.05 + 0.028 * i), ny = y + (hojd / lager) * 1.5;
        g.fillStyle = farg; g.beginPath(); g.moveTo(x, y); g.lineTo(x + b, ny); g.lineTo(x - b, ny); g.fill();
        g.strokeStyle = sno; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x - b * 0.86, ny - 3); g.stroke();
      }
    });
    const lovtrad = (x, hojd, farg) => {
      const grenar = [];
      const gren = (x0, y0, v, l, b) => {
        if (l < 9) return;
        const x1 = x0 + Math.cos(v) * l, y1 = y0 + Math.sin(v) * l;
        grenar.push([x0, y0, x1, y1, b]);
        for (const s of [-1, 1]) gren(x1, y1, v + s * (0.28 + r() * 0.34), l * (0.66 + r() * 0.12), b * 0.66);
      };
      gren(x, mark, -Math.PI / 2 + (r() - 0.5) * 0.12, hojd * 0.31, 9);
      tre(() => { g.strokeStyle = farg; g.lineCap = 'round'; for (const [a, b, c, d, e] of grenar) { g.lineWidth = Math.max(1, e); g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); } });
    };
    // Bakre skogsbryn, sedan större träd
    for (let i = 0; i < 26; i++) gran((i + r() * 0.6) * (w / 26), h * (0.20 + r() * 0.14), '#1d2938', 'rgba(150,172,200,0.10)');
    for (const [x, s] of [[0.10, 0.52], [0.44, 0.60], [0.80, 0.50]]) gran(w * x, h * s, '#111a22', 'rgba(190,208,230,0.30)');
    lovtrad(w * 0.27, h * 0.66, '#0e141b'); lovtrad(w * 0.63, h * 0.62, '#10171f');
    // Snömark, mur och järnstaket
    const sno = g.createLinearGradient(0, mark - 8, 0, h);
    sno.addColorStop(0, '#6c7f99'); sno.addColorStop(1, '#8b9db6');
    g.fillStyle = sno; g.fillRect(0, mark - 6, w, h - mark + 6);
    g.strokeStyle = '#0b0e12'; g.lineWidth = 4;
    for (let x = 8; x < w; x += 16) { g.beginPath(); g.moveTo(x, h * 0.71); g.lineTo(x, h * 0.90); g.stroke(); g.fillStyle = '#0b0e12'; g.beginPath(); g.moveTo(x, h * 0.695); g.lineTo(x + 4, h * 0.715); g.lineTo(x - 4, h * 0.715); g.fill(); }
    g.fillStyle = '#0b0e12'; g.fillRect(0, h * 0.735, w, 4); g.fillRect(0, h * 0.865, w, 4);
    g.fillStyle = '#4a4d52'; g.fillRect(0, h * 0.895, w, h * 0.105);
    for (let x = 0, i = 0; x < w; x += 64, i++) { g.fillStyle = i % 2 ? '#42454a' : '#54575c'; g.fillRect(x + 1, h * 0.905, 62, h * 0.095); }
    g.fillStyle = '#c9d6e8'; g.beginPath(); g.moveTo(0, h * 0.905);
    for (let x = 0; x <= w; x += 32) g.lineTo(x, h * (0.884 + 0.006 * Math.sin((x / w) * Math.PI * 8)));
    g.lineTo(w, h * 0.905); g.fill();
  });
}

/** Stående locklistpanel (faluröd fasad). */
export function paneler(farg = '#8a2a1e') {
  return skapa('paneler' + farg, 256, 256, (g, w, h) => {
    g.fillStyle = farg; g.fillRect(0, 0, w, h);
    const r = rng(41);
    for (let x = 0; x < w; x += 32) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(255,220,200,0.08)'; g.fillRect(x + 3, 0, 4, h); }
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(40,10,5,${r() * 0.15})`; g.fillRect(r() * w, r() * h, 1, 4 + r() * 14); }
    gravyr(g, w, h, 0.06, 9);
  }, { upprepa: [3, 1] });
}
export function bjorkstam() {
  return skapa('bjork', 64, 256, (g, w, h) => {
    g.fillStyle = '#ece8dc'; g.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(30,25,20,0.85)'; g.fillRect(r() * w, r() * h, 6 + r() * 20, 2 + r() * 3); }
  });
}
/** Skärm: 'insta' = ett instagraminlägg, 'foto' = en mobilbild, annars text. */
export function skarm(typ = 'insta') {
  return skapa('skarm' + typ, 256, 192, (g, w, h) => {
    g.fillStyle = '#fafafa'; g.fillRect(0, 0, w, h);
    if (typ === 'insta' || typ === 'foto') {
      g.fillStyle = '#d9d4c8'; g.fillRect(typ === 'insta' ? 60 : 0, typ === 'insta' ? 24 : 0, typ === 'insta' ? 136 : w, typ === 'insta' ? 120 : h);
      const cx = w / 2, cy = typ === 'insta' ? 90 : h / 2;
      g.fillStyle = '#bdbab0'; g.beginPath(); g.ellipse(cx, cy, 40, 22, 0, 0, Math.PI); g.fill();
      g.fillStyle = '#e8e6de'; g.beginPath(); g.ellipse(cx, cy, 40, 8, 0, 0, 7); g.fill();
      if (typ === 'insta') {
        g.fillStyle = '#222'; g.font = '600 12px sans-serif'; g.fillText('gunnar_sahlin', 64, 16);
        g.font = '11px sans-serif'; g.fillText('Putsat brudskålen inför festen! 🌸', 50, 164); g.fillStyle = '#888'; g.fillText('i dag 09.12', 50, 180);
      }
    } else { g.fillStyle = '#222'; g.font = '14px sans-serif'; String(typ).split('\n').forEach((t, i) => g.fillText(t, 12, 24 + i * 18)); }
  });
}
/** Husfasad i Gamla stan: putsad vägg med fönster, några tända. Upprepas i sidled. */
export function fasad(farg = '#b99c74') {
  return skapa('fasad' + farg, 512, 512, (g, w, h) => {
    // Svalare, väderbiten putston i nordiskt nattljus i stället för varm papplåda
    const bas = new THREE.Color(farg).lerp(new THREE.Color('#6f7478'), 0.42);
    g.fillStyle = '#' + bas.getHexString(); g.fillRect(0, 0, w, h);
    const r = rng(23);
    // Vertikal fuktvittring från takfot och sockel
    const toppVit = g.createLinearGradient(0, 0, 0, h * 0.24);
    toppVit.addColorStop(0, 'rgba(18,22,28,0.42)'); toppVit.addColorStop(1, 'rgba(18,22,28,0)');
    g.fillStyle = toppVit; g.fillRect(0, 0, w, h * 0.24);
    const botVit = g.createLinearGradient(0, h * 0.68, 0, h);
    botVit.addColorStop(0, 'rgba(18,20,24,0)'); botVit.addColorStop(1, 'rgba(18,20,24,0.34)');
    g.fillStyle = botVit; g.fillRect(0, h * 0.68, w, h * 0.32);
    // Mjuk väderbitning och putsfläckar
    for (let i = 0; i < 42; i++) {
      const x = r() * w, y = r() * h, R = 24 + r() * 58;
      const gr = g.createRadialGradient(x, y, 0, x, y, R);
      gr.addColorStop(0, r() < 0.5 ? 'rgba(22,24,28,0.08)' : 'rgba(218,220,222,0.045)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2);
    }
    // Stensockel nedtill och putsade våningsband med lätt skugga under
    g.fillStyle = 'rgba(52,48,44,0.48)'; g.fillRect(0, h * 0.72, w, h * 0.28);
    g.fillStyle = 'rgba(30,26,22,0.35)'; g.fillRect(0, h * 0.72, w, 5);
    g.fillStyle = 'rgba(218,210,196,0.35)'; g.fillRect(0, h * 0.62, w, 7);
    g.fillStyle = 'rgba(28,22,16,0.28)'; g.fillRect(0, h * 0.62 + 7, w, 8);
    g.fillStyle = 'rgba(218,210,196,0.28)'; g.fillRect(0, h * 0.30, w, 5);
    g.fillStyle = 'rgba(28,22,16,0.22)'; g.fillRect(0, h * 0.30 + 5, w, 6);
    // Övre våningarnas fönster
    for (const [y0, hh] of [[h * 0.08, h * 0.17], [h * 0.38, h * 0.18]]) for (let i = 0; i < 3; i++) {
      const x = w * (0.1 + i * 0.32), fw = w * 0.16;
      g.fillStyle = '#d8d0c0'; g.fillRect(x - 5, y0 - 5, fw + 10, hh + 10);
      g.fillStyle = 'rgba(24,20,16,0.35)'; g.fillRect(x - 5, y0 + hh + 5, fw + 10, 4);
      const tand = r() < 0.38;
      if (tand) {
        const fg = g.createLinearGradient(0, y0, 0, y0 + hh);
        fg.addColorStop(0, '#c69a55'); fg.addColorStop(0.5, '#e8c47a'); fg.addColorStop(1, '#9e7438');
        g.fillStyle = fg; g.fillRect(x, y0, fw, hh);
        g.fillStyle = 'rgba(90,60,28,0.28)'; g.fillRect(x, y0, fw * 0.22, hh); g.fillRect(x + fw * 0.78, y0, fw * 0.22, hh);
      } else {
        const fg = g.createLinearGradient(0, y0, 0, y0 + hh);
        fg.addColorStop(0, '#18202c'); fg.addColorStop(1, '#0f151e');
        g.fillStyle = fg; g.fillRect(x, y0, fw, hh);
        g.fillStyle = 'rgba(180,200,225,0.08)'; g.beginPath(); g.moveTo(x + 4, y0); g.lineTo(x + fw * 0.45, y0); g.lineTo(x + fw * 0.2, y0 + hh); g.lineTo(x + 4, y0 + hh); g.fill();
      }
      g.strokeStyle = '#d4ccb8'; g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(x + fw / 2, y0); g.lineTo(x + fw / 2, y0 + hh); g.moveTo(x, y0 + hh * 0.38); g.lineTo(x + fw, y0 + hh * 0.38); g.stroke();
    }
    // Bottenvåning: indragen ekport och spröjsat skyltfönster (inga stora svarta valvblobbar)
    const px = w * 0.14, pw = w * 0.20, py = h * 0.73, ph = h * 0.27;
    g.fillStyle = '#332b24'; g.fillRect(px - 6, py - 6, pw + 12, ph + 6);
    g.fillStyle = '#2d1e14'; g.fillRect(px, py, pw, ph);
    g.strokeStyle = '#47301f'; g.lineWidth = 3;
    g.strokeRect(px + 8, py + 12, pw / 2 - 12, ph - 24); g.strokeRect(px + pw / 2 + 4, py + 12, pw / 2 - 12, ph - 24);
    g.fillStyle = '#a88c52'; g.fillRect(px + pw / 2 - 6, py + ph * 0.52, 4, 14); g.fillRect(px + pw / 2 + 2, py + ph * 0.52, 4, 14);
    // Skyltfönster / butiksfönster
    const sx = w * 0.56, sw = w * 0.26, sy = h * 0.75, sh = h * 0.18;
    g.fillStyle = '#c8c0b0'; g.fillRect(sx - 5, sy - 5, sw + 10, sh + 10);
    const sg = g.createLinearGradient(0, sy, 0, sy + sh);
    sg.addColorStop(0, '#161e28'); sg.addColorStop(1, '#262420');
    g.fillStyle = sg; g.fillRect(sx, sy, sw, sh);
    g.strokeStyle = '#d2c9b6'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(sx + sw / 3, sy); g.lineTo(sx + sw / 3, sy + sh); g.moveTo(sx + (sw * 2) / 3, sy); g.lineTo(sx + (sw * 2) / 3, sy + sh); g.moveTo(sx, sy + sh * 0.45); g.lineTo(sx + sw, sy + sh * 0.45); g.stroke();
    // Liten snösträng på våningsbandet
    g.fillStyle = 'rgba(218,228,240,0.68)'; g.fillRect(0, h * 0.62 - 3, w, 3);
    gravyr(g, w, h, 0.04, 31);
  });
}
/** Vitkalkad eller putsad vägg. */
export function puts(farg = '#e8e0cc', upprepa = [1, 1]) {
  return skapa('puts' + farg, 256, 256, (g, w, h) => {
    g.fillStyle = farg; g.fillRect(0, 0, w, h);
    const r = rng(61);
    // Mjuka kalkputsmoln utan synliga cirkelkanter
    for (let i = 0; i < 48; i++) {
      const x = r() * w, y = r() * h, R = 22 + r() * 52;
      const mork = r() < 0.5;
      for (const [dx, dy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, R);
        gr.addColorStop(0, mork ? 'rgba(48,38,28,0.035)' : 'rgba(255,250,240,0.032)');
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(x + dx - R, y + dy - R, R * 2, R * 2);
      }
    }
    // Fint mineraliskt sandkorn
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = r() < 0.5 ? `rgba(55,44,32,${0.03 + r() * 0.045})` : `rgba(255,250,240,${0.025 + r() * 0.04})`;
      const s = r() < 0.75 ? 1 : 2;
      g.fillRect(r() * w, r() * h, s, s);
    }
    gravyr(g, w, h, 0.03, 63);
  }, { upprepa });
}
/** Granitblock (fyrtornets insida). */
export function stenvagg() {
  return skapa('stenvagg', 256, 256, (g, w, h) => {
    g.fillStyle = '#b8b0a0'; g.fillRect(0, 0, w, h);
    const r = rng(83);
    for (let y = 0, rad = 0; y < h; y += 42, rad++) for (let x = (rad % 2) * -40; x < w; x += 80) {
      const t = 150 + r() * 40; g.fillStyle = `rgb(${t},${t - 6},${t - 18})`; g.fillRect(x + 2, y + 2, 76, 38);
      for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(40,35,30,${r() * 0.25})`; g.fillRect(x + r() * 76, y + r() * 38, 2, 2); }
    }
    gravyr(g, w, h, 0.06, 85);
  });
}
/** Liggande panel (stuga). */
export function trapanel(farg = '#8a6a48') {
  return skapa('trapanel' + farg, 256, 256, (g, w, h) => {
    g.fillStyle = farg; g.fillRect(0, 0, w, h);
    const r = rng(91);
    for (let y = 0; y < h; y += 26) { g.fillStyle = 'rgba(30,18,8,0.35)'; g.fillRect(0, y, w, 2); for (let i = 0; i < 12; i++) { g.strokeStyle = `rgba(40,25,10,${r() * 0.2})`; g.beginPath(); const yy = y + 4 + r() * 18; g.moveTo(0, yy); g.bezierCurveTo(w * 0.3, yy + (r() - 0.5) * 6, w * 0.7, yy + (r() - 0.5) * 6, w, yy); g.stroke(); } }
    gravyr(g, w, h, 0.06, 93);
  });
}
/** Storm över havet om natten (fönster i fyren). */
export function stormnatt() {
  return skapa('stormnatt', 256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#070b14');
    gr.addColorStop(0.42, '#142032');
    gr.addColorStop(0.54, '#26374a');
    gr.addColorStop(0.56, '#0d1924');
    gr.addColorStop(1, '#050b10');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(55);
    // Mörka stormmoln med en svag ljusglipa vid horisonten
    const glipa = g.createRadialGradient(w * 0.34, h * 0.44, 6, w * 0.34, h * 0.44, 90);
    glipa.addColorStop(0, 'rgba(130,162,196,0.22)'); glipa.addColorStop(1, 'rgba(16,24,38,0)');
    g.fillStyle = glipa; g.beginPath(); g.arc(w * 0.34, h * 0.44, 90, 0, 7); g.fill();
    for (let i = 0; i < 12; i++) {
      const cx = r() * w, cy = r() * h * 0.48, rx = 38 + r() * 68;
      const cg = g.createRadialGradient(cx, cy, 0, cx, cy, rx);
      cg.addColorStop(0, 'rgba(42,58,76,0.28)'); cg.addColorStop(1, 'rgba(10,16,24,0)');
      g.fillStyle = cg; g.fillRect(cx - rx, cy - rx, rx * 2, rx * 2);
    }
    // Mörka skär och klippor vid horisonten
    g.fillStyle = 'rgba(6,10,16,0.92)';
    g.beginPath(); g.moveTo(0, h * 0.56);
    g.lineTo(w * 0.14, h * 0.51); g.lineTo(w * 0.25, h * 0.54); g.lineTo(w * 0.31, h * 0.56);
    g.moveTo(w * 0.64, h * 0.56); g.lineTo(w * 0.74, h * 0.49); g.lineTo(w * 0.86, h * 0.52); g.lineTo(w, h * 0.56);
    g.closePath(); g.fill();
    // Skumkammar på havet
    for (let i = 0; i < 38; i++) {
      const y = h * 0.58 + r() * h * 0.4, x = r() * w;
      const bw = 10 + r() * 24;
      g.strokeStyle = `rgba(195,216,236,${0.20 + r() * 0.26})`; g.lineWidth = 1.1;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + bw * 0.45, y - 3.5, x + bw, y); g.stroke();
    }
    // Fina genomskinliga sneda regnstråk
    g.strokeStyle = 'rgba(205,224,242,0.18)'; g.lineWidth = 0.85;
    for (let i = 0; i < 90; i++) {
      const x = r() * w, y = r() * h;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 18); g.stroke();
    }
  });
}

// ---- Teatern (foremal/teater.js) ----

/** Guldfrans: täta guldtrådar mot mörkt rött, upprepas runt ridåns veck. */
export function frans() {
  return skapa('frans', 64, 32, (g, w, h) => {
    g.fillStyle = '#3a0c0e'; g.fillRect(0, 0, w, h);
    const r = rng(101);
    for (let x = 0; x < w; x += 2) {
      g.fillStyle = `hsl(42, 62%, ${52 + r() * 18}%)`;
      g.fillRect(x, 0, 1.4, h - r() * 5);
    }
    g.fillStyle = 'rgba(60,30,0,0.35)'; g.fillRect(0, 0, w, 3);
  }, { upprepa: [3, 1] });
}

/** Säckväv: grov, gles väv i sandbrunt. */
export function sackvav() {
  return skapa('sackvav', 128, 128, (g, w, h) => {
    g.fillStyle = '#a68a5c'; g.fillRect(0, 0, w, h);
    const r = rng(103);
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
      const ljus = ((x + y) / 4) % 2 ? 0.16 : -0.1;
      g.fillStyle = ljus > 0 ? `rgba(225,200,150,${ljus + r() * 0.08})` : `rgba(50,35,15,${-ljus + r() * 0.08})`;
      g.fillRect(x, y, 3, 3);
    }
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(60,40,15,${0.15 + r() * 0.2})`; g.lineWidth = 1; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 3); g.stroke(); }
    gravyr(g, w, h, 0.1, 105);
  });
}

/** Utrunnen sand: en avsmalnande sträng med lösa korn på genomskinlig grund (stor ände nedtill). */
export function sandstrang() {
  return skapa('sandstrang', 64, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = rng(117);
    for (let i = 0; i < 60; i++) {
      const t = i / 59, y = h - 8 - t * (h - 20), x = w / 2 + Math.sin(t * 5) * 6 + (r() - 0.5) * 4, rr = (1 - t * 0.8) * 16 * (0.7 + r() * 0.5);
      g.fillStyle = `rgba(${196 + r() * 20 | 0},${176 + r() * 18 | 0},${128 + r() * 16 | 0},${0.35 + r() * 0.3})`;
      g.beginPath(); g.ellipse(x, y, rr, rr * 0.8, 0, 0, 7); g.fill();
    }
    for (let i = 0; i < 260; i++) { const y = r() * h, s = 1 - y / h; g.fillStyle = `rgba(${r() < 0.5 ? '220,200,150' : '120,100,60'},${0.3 + r() * 0.5})`; g.fillRect(w / 2 + (r() - 0.5) * 50 * (1 - s * 0.6), y, 1.5, 1.5); }
  });
}

/** Kritkryss på scengolvet: vita, lite suddiga streck på genomskinlig grund. */
export function kritkryss() {
  return skapa('kritkryss', 128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = rng(107);
    g.lineCap = 'round';
    for (const [x0, y0, x1, y1] of [[18, 20, 110, 106], [108, 16, 22, 110]]) {
      for (let i = 0; i < 9; i++) {
        g.strokeStyle = `rgba(255,255,255,${0.12 + r() * 0.2})`; g.lineWidth = 4 + r() * 7;
        const d = () => (r() - 0.5) * 7;
        g.beginPath(); g.moveTo(x0 + d(), y0 + d()); g.quadraticCurveTo((x0 + x1) / 2 + d(), (y0 + y1) / 2 + d(), x1 + d(), y1 + d()); g.stroke();
      }
    }
    // Kritkornig yta: små hål i strecken och lösa korn omkring
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(0,0,0,${0.4 + r() * 0.6})`; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.35})`; g.fillRect(14 + r() * 100, 14 + r() * 100, 1.5, 1.5); }
  });
}

/** Spegelglas: kall, blank grå ton med snett ljusstråk och ärgade kanter. */
export function spegel() {
  return skapa('spegel', 128, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#8e9590'); gr.addColorStop(0.5, '#5f6662'); gr.addColorStop(1, '#3c403e');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,250,235,0.18)';
    g.beginPath(); g.moveTo(w * 0.15, h); g.lineTo(w * 0.45, 0); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.32, h); g.fill();
    g.fillStyle = 'rgba(255,250,235,0.1)';
    g.beginPath(); g.moveTo(w * 0.5, h); g.lineTo(w * 0.8, 0); g.lineTo(w * 0.86, 0); g.lineTo(w * 0.56, h); g.fill();
    g.strokeStyle = 'rgba(40,35,25,0.45)'; g.lineWidth = 8; g.strokeRect(0, 0, w, h);
  });
}

/** Ljuskägla från en strålkastare: genomskinlig, starkast vid linsen. */
export function ljuskon() {
  return skapa('ljuskon', 4, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    // Överkanten hamnar vid konens spets (linsen)
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

const nyans = (farg, f) => '#' + new THREE.Color(farg).multiplyScalar(f).getHexString();
const kulissMatt = ([b, hj]) => [256, Math.max(128, Math.round((256 * hj) / b / 32) * 32)];

/** Kulissens målade framsida: en salongsvägg med fält, bröstpanel, sockel och en målad tavla. */
export function kulissMalad(farg = '#4f6b4a', storlek = [1.4, 3.2]) {
  const [w, h] = kulissMatt(storlek);
  return skapa('kuliss' + farg + w + 'x' + h, w, h, (g) => {
    const r = rng(109);
    const ljus = nyans(farg, 1.35), mork = nyans(farg, 0.6), list = '#d8c690';
    g.fillStyle = farg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? `rgba(255,245,220,${r() * 0.07})` : `rgba(20,25,10,${r() * 0.08})`; g.fillRect(r() * w, r() * h, 10 + r() * 30, 3 + r() * 5); }
    const sockel = h * 0.06, brost = h * 0.3, krans = h * 0.05;
    // Målade lister: ljus överkant och skugga under, som om de vore på riktigt
    const lista = (y, tj) => { g.fillStyle = list; g.fillRect(0, y, w, tj); g.fillStyle = 'rgba(255,250,230,0.5)'; g.fillRect(0, y, w, tj * 0.3); g.fillStyle = 'rgba(30,20,5,0.45)'; g.fillRect(0, y + tj, w, tj * 0.5); };
    const falt = (x, y, fw, fh) => {
      g.strokeStyle = mork; g.lineWidth = 6; g.strokeRect(x + 3, y + 3, fw, fh);
      g.strokeStyle = ljus; g.lineWidth = 5; g.strokeRect(x, y, fw, fh);
      g.strokeStyle = list; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, fw - 2, fh - 2);
    };
    g.fillStyle = mork; g.fillRect(0, h - sockel, w, sockel);
    lista(h - sockel - 6, 6);
    g.fillStyle = nyans(farg, 0.85); g.fillRect(0, h - brost, w, brost - sockel - 6);
    falt(22, h - brost + 18, w / 2 - 36, brost - sockel - 46); falt(w / 2 + 14, h - brost + 18, w / 2 - 36, brost - sockel - 46);
    lista(h - brost - 8, 8);
    const fh = h - brost - krans - 64;
    falt(26, krans + 30, w - 52, fh);
    const tx = w / 2 - 44, ty = krans + 30 + fh * 0.3;
    g.fillStyle = '#5a3a1a'; g.fillRect(tx - 6, ty - 6, 100, 76); g.fillStyle = '#b8893a'; g.fillRect(tx - 3, ty - 3, 94, 70);
    const gr = g.createLinearGradient(0, ty, 0, ty + 64); gr.addColorStop(0, '#9fb0a8'); gr.addColorStop(0.6, '#d8c8a0'); gr.addColorStop(1, '#5a6a3a');
    g.fillStyle = gr; g.fillRect(tx, ty, 88, 64);
    g.fillStyle = mork; g.fillRect(0, 0, w, krans); lista(krans, 7);
    gravyr(g, w, h, 0.07, 111);
  });
}

/** Kulissens baksida: oblekt duk med genomslag av färg och schablontext (\n ger flera rader). */
export function kulissBak(text = '', storlek = [1.4, 3.2]) {
  const [w, h] = kulissMatt(storlek);
  return skapa('kulissbak' + text + w + 'x' + h, w, h, (g) => {
    const r = rng(113), duk = '#d6c9a8';
    g.fillStyle = duk; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(120,95,55,${0.05 + r() * 0.05})`; g.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(120,95,55,${0.03 + r() * 0.04})`; g.fillRect(x, 0, 1, h); }
    for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '70,90,60' : '110,80,50'},${0.05 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * w, r() * h, 8 + r() * 30, 6 + r() * 20, r() * 3, 0, 7); g.fill(); }
    if (text) {
      const rader = String(text).split('\n');
      let st = 34;
      const typ = () => { g.font = `bold ${st}px "Courier New", Courier, monospace`; };
      typ();
      const bredast = Math.max(...rader.map((t) => g.measureText(t).width));
      if (bredast > w - 24) { st = Math.floor((st * (w - 24)) / bredast); typ(); }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      rader.forEach((t, i) => {
        const y = h * 0.42 + (i - (rader.length - 1) / 2) * st * 1.3;
        g.fillStyle = 'rgba(25,20,15,0.18)'; g.fillText(t, w / 2 + 1.5, y + 1.5); // sprej utanför schablonen
        g.fillStyle = 'rgba(25,20,15,0.85)'; g.fillText(t, w / 2, y);
        g.fillStyle = duk; for (let x = 0; x < w; x += st * 0.6) g.fillRect(x + st * 0.27, y - 1, 2, 2.5); // schablonens bryggor
      });
    }
    gravyr(g, w, h, 0.06, 115);
  });
}

// ---- Slottet (foremal/slott.js) ----

/** Biljardkläde: tät grön filt med svag nopp. */
export function kladet() {
  return skapa('kladet', 128, 128, (g, w, h) => {
    g.fillStyle = '#2f6a3a'; g.fillRect(0, 0, w, h);
    const r = rng(121);
    for (let i = 0; i < 1600; i++) { g.fillStyle = r() < 0.5 ? `rgba(10,40,15,${r() * 0.18})` : `rgba(120,170,110,${r() * 0.1})`; g.fillRect(r() * w, r() * h, 1 + r(), 1 + r()); }
  }, { upprepa: [3, 2] });
}

/** Vitt kakel med blå dekor: en blomma mitt på varje platta och rosetter där fyra plattor möts (2 × 2 plattor per ruta). */
export function kakel(upprepa = [1, 1]) {
  return skapa('kakel', 256, 256, (g, w) => {
    const r = rng(127), s = w / 2, bla = '#2c4a8a';
    g.lineCap = 'round';
    for (let ty = 0; ty < 2; ty++) for (let tx = 0; tx < 2; tx++) {
      const x0 = tx * s, y0 = ty * s, cx = x0 + s / 2, cy = y0 + s / 2;
      const gr = g.createRadialGradient(x0 + s * 0.4, y0 + s * 0.35, 4, cx, cy, s * 0.75);
      gr.addColorStop(0, '#fbf9f2'); gr.addColorStop(1, '#e4ddcc');
      g.fillStyle = gr; g.fillRect(x0, y0, s, s);
      g.strokeStyle = bla; g.fillStyle = bla;
      g.globalAlpha = 0.85; // blomma med fyra kronblad
      for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + Math.PI / 4; g.beginPath(); g.ellipse(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 12, 6, a, 0, 7); g.fill(); }
      g.globalAlpha = 0.6; g.lineWidth = 2; // rankor
      for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18); g.quadraticCurveTo(cx + Math.cos(a + 0.4) * 34, cy + Math.sin(a + 0.4) * 34, cx + Math.cos(a) * 42, cy + Math.sin(a) * 42); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = '#f6f2e6'; g.beginPath(); g.arc(cx, cy, 5, 0, 7); g.fill(); g.stroke();
      g.globalAlpha = 0.7; g.fillStyle = bla; g.lineWidth = 3;
      for (const [hx, hy] of [[x0, y0], [x0 + s, y0], [x0, y0 + s], [x0 + s, y0 + s]]) { g.beginPath(); g.arc(hx, hy, 13, 0, 7); g.stroke(); g.beginPath(); g.arc(hx, hy, 5, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      // Fogar och lite krakelering i glasyren
      g.strokeStyle = 'rgba(120,110,90,0.55)'; g.lineWidth = 2; g.strokeRect(x0 + 1, y0 + 1, s - 2, s - 2);
      g.strokeStyle = 'rgba(110,100,80,0.12)'; g.lineWidth = 0.6;
      for (let i = 0; i < 5; i++) { let x = x0 + r() * s, y = y0 + r() * s; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); }
    }
  }, { upprepa });
}

/** Ljus marmor med grå ådror. */
export function marmor(upprepa = [1, 1]) {
  return skapa('marmor', 256, 256, (g, w, h) => {
    g.fillStyle = '#e6ddcc'; g.fillRect(0, 0, w, h);
    const r = rng(131);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '180,170,150' : '250,246,236'},${r() * 0.1})`; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 50, 8 + r() * 20, r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 9; i++) {
      g.strokeStyle = `rgba(110,100,90,${0.12 + r() * 0.22})`; g.lineWidth = 0.4 + r() * 0.9;
      let x = r() * w, y = 0; g.beginPath(); g.moveTo(x, y);
      while (y < h) { const nx = x + (r() - 0.45) * 40, ny = y + 10 + r() * 30; g.quadraticCurveTo(x + (r() - 0.5) * 30, (y + ny) / 2, nx, ny); x = nx; y = ny; }
      g.stroke();
    }
    gravyr(g, w, h, 0.04, 133);
  }, { upprepa });
}

/** Ullfrans till gobelängen: tvinnade trådar i dova färger på genomskinlig grund. */
export function ullfrans() {
  return skapa('ullfrans', 128, 16, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = rng(145);
    for (let x = 0; x < w; x += 2) {
      g.fillStyle = ['#b8a070', '#a08860', '#8a3a2a', '#c8b488'][(r() * 4) | 0];
      g.fillRect(x, 0, 1.5, h - 1 - r() * 3);
    }
    g.fillStyle = '#6a5a3a'; g.fillRect(0, 0, w, 3);
  }, { upprepa: [6, 1] });
}

/** Notblad: notsystem med noter och taktstreck under en rubrik. */
export function notblad(seed = 1) {
  return skapa('notblad' + seed, 128, 176, (g, w, h) => {
    g.fillStyle = '#efe6cf'; g.fillRect(0, 0, w, h);
    const r = rng(137 + seed);
    g.fillStyle = '#3a2a1a'; g.font = 'italic 9px Georgia, serif'; g.textAlign = 'center'; g.fillText(['Valse', 'Menuett', 'Nocturne', 'Polka'][seed % 4], w / 2, 13);
    for (let s = 0; s < 7; s++) {
      const y0 = 24 + s * 21;
      g.strokeStyle = 'rgba(40,30,20,0.7)'; g.lineWidth = 0.6;
      for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(8, y0 + l * 2.6); g.lineTo(w - 8, y0 + l * 2.6); g.stroke(); }
      for (const x of [8, 44, 82, w - 8]) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + 10.4); g.stroke(); }
      g.fillStyle = '#2a1e14';
      for (let x = 15; x < w - 12; x += 5 + r() * 4) {
        const y = y0 - 2 + Math.round(r() * 8) * 1.3; g.beginPath(); g.ellipse(x, y, 1.7, 1.2, -0.4, 0, 7); g.fill();
        g.fillRect(x + 1.2, y - 7, 0.6, 7);
      }
    }
    gravyr(g, w, h, 0.05, 139);
  });
}

/** Växelbordets front: två rader fallklaffar med nummer (två har fallit) och ett jackfält med mässingsringar. */
export function vaxelpanel() {
  return skapa('vaxelpanel', 256, 160, (g, w, h) => {
    g.fillStyle = '#3c2014'; g.fillRect(0, 0, w, h);
    const r = rng(141);
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(20,8,2,${r() * 0.3})`; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + (r() - 0.5) * 4); g.stroke(); }
    const kol = 10, dx = (w - 24) / kol;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let rad = 0; rad < 2; rad++) for (let i = 0; i < kol; i++) {
      const x = 12 + i * dx + dx / 2, y = 14 + rad * 24, nr = rad * kol + i + 1, fallen = nr === 7 || nr === 15;
      g.fillStyle = '#b8893a'; g.fillRect(x - 9, y - 9, 18, 18);
      g.fillStyle = fallen ? '#e8e0cc' : '#151212'; g.fillRect(x - 7, y - 7, 14, 14);
      g.fillStyle = fallen ? '#151212' : '#d8ccb0'; g.font = 'bold 9px Georgia, serif'; g.fillText(String(nr), x, y + 0.5);
    }
    g.fillStyle = 'rgba(184,137,58,0.8)'; g.fillRect(6, 62, w - 12, 2);
    for (let rad = 0; rad < 4; rad++) for (let i = 0; i < kol; i++) {
      const x = 12 + i * dx + dx / 2, y = 82 + rad * 21;
      g.fillStyle = '#e8dfc8'; g.fillRect(x - 6, y - 10, 12, 5);
      g.fillStyle = '#3a2a1a'; g.font = '5px sans-serif'; g.fillText(String(rad * kol + i + 1), x, y - 7.3);
      g.fillStyle = '#c9a050'; g.beginPath(); g.arc(x, y + 3, 4.6, 0, 7); g.fill();
      g.fillStyle = '#0c0806'; g.beginPath(); g.arc(x, y + 3, 2.2, 0, 7); g.fill();
    }
    gravyr(g, w, h, 0.05, 143);
  });
}

/** Klaviatur sedd uppifrån: 52 vita tangenter med de svarta mellan, basen till vänster (u = 0). */
export function klaviatur() {
  return skapa('klaviatur', 1024, 64, (g, w, h) => {
    g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, w, h);
    const n = 52, kw = w / n;
    g.fillStyle = 'rgba(80,70,50,0.6)';
    for (let i = 1; i < n; i++) g.fillRect(i * kw - 0.6, 0, 1.2, h);
    g.fillStyle = 'rgba(255,255,250,0.5)'; g.fillRect(0, h - 6, w, 3);
    // A0 och H0 först, sedan C D E F G A H i varje oktav: svart tangent efter C, D, F, G och A
    g.fillStyle = '#141012';
    const svart = (i) => g.fillRect((i + 1) * kw - kw * 0.3, 0, kw * 0.6, h * 0.62);
    svart(0);
    for (let i = 2; i < n - 1; i++) { const t = (i - 2) % 7; if (t !== 2 && t !== 6) svart(i); }
  });
}

/** Flygelns inre: gjutjärnsramen i matt guld med strängar längs flygeln. */
export function strangar() {
  return skapa('strangar', 64, 64, (g, w, h) => {
    g.fillStyle = '#9a7a3a'; g.fillRect(0, 0, w, h);
    for (let x = 1; x < w; x += 4) { g.fillStyle = 'rgba(230,220,190,0.7)'; g.fillRect(x, 0, 1, h); g.fillStyle = 'rgba(40,25,5,0.4)'; g.fillRect(x + 1, 0, 1, h); }
  }, { upprepa: [8, 1] });
}

/** Vävd bonad i dova färger: 'jakt' (ryttare, hjort och hundar i skogen) eller 'slott' (slott på en höjd vid en å). */
export function gobelang(motiv = 'jakt', seed = 1, storlek = [2, 1.6]) {
  const w = 512, h = Math.max(256, Math.round((512 * storlek[1]) / storlek[0] / 32) * 32);
  return skapa('gobelang' + motiv + seed + 'x' + h, w, h, (g) => {
    const r = rng(151 + seed * 7);
    const B = 26, iw = w - 2 * B, ih = h - 2 * B;
    const GRON = ['#4a5a3a', '#5a6a40', '#3c4a32', '#66704a'], BRUN = '#5a3e26', OCKRA = '#b08a4a', BLA = '#5a6a7a', ROD = '#8a3a2a', GRADD = '#d8c8a0';
    g.save(); g.beginPath(); g.rect(B, B, iw, ih); g.clip(); g.translate(B, B);
    // Himmel och avlägsna kullar
    const hg = g.createLinearGradient(0, 0, 0, ih * 0.45); hg.addColorStop(0, '#8a9890'); hg.addColorStop(1, '#c8bc94');
    g.fillStyle = hg; g.fillRect(0, 0, iw, ih);
    g.fillStyle = '#7a8a70';
    g.beginPath(); g.moveTo(0, ih * 0.42); for (let x = 0; x <= iw; x += 32) g.lineTo(x, ih * (0.36 + r() * 0.08)); g.lineTo(iw, ih); g.lineTo(0, ih); g.fill();
    g.fillStyle = GRON[1]; g.fillRect(0, ih * 0.5, iw, ih * 0.5);
    const trad = (x, y, s) => {
      g.fillStyle = BRUN; g.fillRect(x - s * 0.08, y - s * 0.9, s * 0.16, s * 0.9);
      for (let i = 0; i < 7; i++) { g.fillStyle = GRON[(r() * 4) | 0]; g.beginPath(); g.ellipse(x + (r() - 0.5) * s * 0.8, y - s * (1 + r() * 0.6), s * (0.3 + r() * 0.2), s * (0.25 + r() * 0.15), 0, 0, 7); g.fill(); }
    };
    // Hjort, häst eller hund i språng: kropp, hals, huvud och ben
    const djur = (x, y, s, farg, horn) => {
      g.fillStyle = farg; g.strokeStyle = farg; g.lineWidth = s * 0.09; g.lineCap = 'round';
      g.beginPath(); g.ellipse(x, y, s * 0.5, s * 0.2, -0.1, 0, 7); g.fill();
      g.beginPath(); g.moveTo(x + s * 0.4, y - s * 0.05); g.lineTo(x + s * 0.6, y - s * 0.38); g.stroke();
      g.beginPath(); g.ellipse(x + s * 0.68, y - s * 0.4, s * 0.14, s * 0.08, 0.3, 0, 7); g.fill();
      for (const [a, b] of [[-0.35, -0.9], [-0.25, -0.6], [0.3, 0.7], [0.38, 1.0]]) { g.beginPath(); g.moveTo(x + a * s, y + s * 0.1); g.lineTo(x + b * s * 0.7, y + s * 0.55); g.stroke(); }
      if (horn) {
        g.lineWidth = s * 0.04;
        for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 0.62, y - s * 0.45); g.lineTo(x + s * (0.6 + sx * 0.12), y - s * 0.8); g.lineTo(x + s * (0.66 + sx * 0.18), y - s * 0.95); g.moveTo(x + s * (0.61 + sx * 0.06), y - s * 0.65); g.lineTo(x + s * (0.5 + sx * 0.2), y - s * 0.72); g.stroke(); }
      }
    };
    if (motiv === 'slott') {
      g.fillStyle = BLA; g.beginPath(); g.moveTo(0, ih * 0.78); g.bezierCurveTo(iw * 0.3, ih * 0.7, iw * 0.6, ih * 0.9, iw, ih * 0.74); g.lineTo(iw, ih * 0.82); g.bezierCurveTo(iw * 0.6, ih * 0.98, iw * 0.3, ih * 0.78, 0, ih * 0.86); g.fill();
      g.fillStyle = GRON[3]; g.beginPath(); g.moveTo(iw * 0.18, ih * 0.62); g.quadraticCurveTo(iw * 0.5, ih * 0.3, iw * 0.82, ih * 0.62); g.fill();
      const sx = iw * 0.5, sy = ih * 0.47, sw = iw * 0.32;
      g.fillStyle = GRADD; g.fillRect(sx - sw / 2, sy - ih * 0.14, sw, ih * 0.14);
      for (const [tx, th] of [[-0.5, 0.26], [0.5, 0.26], [0, 0.32]]) {
        const x = sx + tx * sw, tw = iw * 0.06;
        g.fillStyle = GRADD; g.fillRect(x - tw / 2, sy - ih * th, tw, ih * th);
        g.fillStyle = ROD; g.beginPath(); g.moveTo(x - tw * 0.65, sy - ih * th); g.lineTo(x, sy - ih * (th + 0.1)); g.lineTo(x + tw * 0.65, sy - ih * th); g.fill();
      }
      g.fillStyle = '#3a3a3a';
      for (let i = 0; i < 6; i++) g.fillRect(sx - sw * 0.4 + i * sw * 0.15, sy - ih * 0.1, 5, 9);
      for (let i = 0; i < 4; i++) trad(iw * (0.06 + r() * 0.14), ih * (0.7 + r() * 0.15), ih * 0.2);
      for (let i = 0; i < 4; i++) trad(iw * (0.82 + r() * 0.14), ih * (0.7 + r() * 0.15), ih * 0.2);
      djur(iw * 0.3, ih * 0.9, ih * 0.1, BRUN, true);
    } else {
      for (let i = 0; i < 9; i++) trad(iw * (i / 8) + (r() - 0.5) * 30, ih * (0.6 + r() * 0.12), ih * (0.22 + r() * 0.08));
      const rx = iw * 0.32, ry = ih * 0.76, s = ih * 0.2; // ryttaren
      djur(rx, ry, s, '#7a5a3a', false);
      g.fillStyle = ROD; g.fillRect(rx - s * 0.12, ry - s * 0.6, s * 0.22, s * 0.42);
      g.fillStyle = '#d8b898'; g.beginPath(); g.arc(rx, ry - s * 0.7, s * 0.09, 0, 7); g.fill();
      g.fillStyle = '#2a2420'; g.fillRect(rx - s * 0.13, ry - s * 0.82, s * 0.26, s * 0.06);
      g.strokeStyle = OCKRA; g.lineWidth = 3; g.beginPath(); g.moveTo(rx + s * 0.05, ry - s * 0.45); g.lineTo(rx + s * 0.55, ry - s * 0.95); g.stroke(); // spjutet
      djur(iw * 0.7, ih * 0.72, ih * 0.16, OCKRA, true); // hjorten
      djur(iw * 0.52, ih * 0.88, ih * 0.08, '#d0c0a0', false); djur(iw * 0.6, ih * 0.92, ih * 0.08, BRUN, false); // hundarna
    }
    // Millefleurs i förgrunden
    for (let i = 0; i < 90; i++) { g.fillStyle = [ROD, GRADD, OCKRA, BLA][(r() * 4) | 0]; g.beginPath(); g.arc(r() * iw, ih * (0.8 + r() * 0.2), 1.5 + r() * 2, 0, 7); g.fill(); }
    g.restore();
    // Bården: mörkblå med rankor och ett rött band innanför
    g.fillStyle = '#2e3644'; g.fillRect(0, 0, w, B); g.fillRect(0, h - B, w, B); g.fillRect(0, 0, B, h); g.fillRect(w - B, 0, B, h);
    g.strokeStyle = OCKRA; g.lineWidth = 2;
    for (let x = 0; x < w; x += 22) for (const y of [B / 2, h - B / 2]) { g.beginPath(); g.arc(x, y, 6, 0, Math.PI); g.stroke(); g.fillStyle = ROD; g.beginPath(); g.arc(x + 11, y - 2, 3, 0, 7); g.fill(); }
    for (let y = 0; y < h; y += 22) for (const x of [B / 2, w - B / 2]) { g.beginPath(); g.arc(x, y, 6, -Math.PI / 2, Math.PI / 2); g.stroke(); g.fillStyle = ROD; g.beginPath(); g.arc(x - 2, y + 11, 3, 0, 7); g.fill(); }
    g.strokeStyle = ROD; g.lineWidth = 3; g.strokeRect(B - 2, B - 2, iw + 4, ih + 4);
    // Väven: täta inslag, blekning och nötning
    for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(${y % 4 ? '255,240,210' : '30,20,10'},${0.06 + r() * 0.04})`; g.fillRect(0, y, w, 1); }
    for (let x = 0; x < w; x += 3) { g.fillStyle = 'rgba(30,20,10,0.05)'; g.fillRect(x, 0, 1, h); }
    g.fillStyle = 'rgba(150,130,100,0.18)'; g.fillRect(0, 0, w, h);
    gravyr(g, w, h, 0.08, 157 + seed);
  });
}

// ---- Fjällhotellet (foremal/fjall.js) ----

/** En bräda liggande pärlspont i gulnad furu: ådring och kvistar längs brädan, fogen och pärlan i överkant. */
export function parlspont(farg = '#c49a62') {
  return skapa('parlspont' + farg, 512, 32, (g, w, h) => {
    g.fillStyle = farg; g.fillRect(0, 0, w, h);
    const r = rng(161);
    for (let i = 0; i < 16; i++) {
      g.strokeStyle = `rgba(90,50,15,${0.07 + r() * 0.16})`; g.lineWidth = 0.6 + r();
      const y = 9 + r() * (h - 10);
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 6, w * 0.7, y + (r() - 0.5) * 6, w, y + (r() - 0.5) * 3); g.stroke();
    }
    for (let i = 0; i < 2; i++) {
      const x = r() * w, y = 14 + r() * (h - 20);
      g.fillStyle = 'rgba(95,48,14,0.5)'; g.beginPath(); g.ellipse(x, y, 5 + r() * 3, 3, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(95,48,14,0.2)'; g.beginPath(); g.ellipse(x, y, 10, 5, 0, 0, 7); g.stroke();
    }
    g.fillStyle = 'rgba(22,12,4,0.8)'; g.fillRect(0, 0, w, 2); // fogen
    g.fillStyle = 'rgba(255,236,200,0.35)'; g.fillRect(0, 3, w, 2); // pärlans högdager
    g.fillStyle = 'rgba(40,22,8,0.5)'; g.fillRect(0, 7, w, 1.5); // spåret under pärlan
    g.fillStyle = 'rgba(20,10,0,0.18)'; g.fillRect(0, h - 3, w, 3);
    gravyr(g, w, h, 0.05, 163);
  });
}

/** Byggplast: halvgenomskinlig, med ljusa veck och skrynklor och lite byggdamm nedtill. */
export function byggplast() {
  return skapa('byggplast', 256, 256, (g, w, h) => {
    g.fillStyle = 'rgba(214,224,230,0.3)'; g.fillRect(0, 0, w, h);
    const r = rng(167);
    for (let i = 0; i < 26; i++) { // veck från upphängningen och nedåt
      const x = r() * w, b = 2 + r() * 7;
      g.strokeStyle = `rgba(255,255,255,${0.08 + r() * 0.25})`; g.lineWidth = b;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 40, h * 0.35, x + (r() - 0.5) * 40, h * 0.7, x + (r() - 0.5) * 30, h); g.stroke();
    }
    for (let i = 0; i < 30; i++) { // skrynklor
      const x = r() * w, y = r() * h, l = 5 + r() * 14, a = r() * Math.PI;
      g.strokeStyle = `rgba(255,255,255,${0.08 + r() * 0.16})`; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.lineTo(x + Math.cos(a + 0.6) * l * 1.4, y + Math.sin(a + 0.6) * l * 0.6); g.stroke();
    }
    const dg = g.createLinearGradient(0, h * 0.7, 0, h); dg.addColorStop(0, 'rgba(170,150,120,0)'); dg.addColorStop(1, 'rgba(170,150,120,0.35)');
    g.fillStyle = dg; g.fillRect(0, h * 0.7, w, h * 0.3);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(150,130,100,${r() * 0.3})`; g.fillRect(r() * w, h * 0.5 + r() * h * 0.5, 1.5, 1.5); }
  });
}

/** Spindelväv i ett hörn: trådar ut från hörnet uppe till vänster och bågar mellan dem, på genomskinlig grund. */
export function spindelvav() {
  return skapa('spindelvav', 128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = rng(173), n = 7, vinklar = [];
    for (let i = 0; i < n; i++) vinklar.push((i / (n - 1)) * Math.PI / 2 + (r() - 0.5) * 0.12);
    g.strokeStyle = 'rgba(235,235,230,0.55)'; g.lineWidth = 1;
    for (const a of vinklar) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w * 1.2, Math.sin(a) * h * 1.2); g.stroke(); }
    for (let k = 1; k < 9; k++) {
      const R = k * 13 + r() * 4;
      g.strokeStyle = `rgba(235,235,230,${0.25 + r() * 0.3})`;
      g.beginPath();
      vinklar.forEach((a, i) => {
        const x = Math.cos(a) * R, y = Math.sin(a) * R;
        if (i === 0) g.moveTo(x, y); else { const m = (a + vinklar[i - 1]) / 2; g.quadraticCurveTo(Math.cos(m) * R * 0.88, Math.sin(m) * R * 0.88, x, y); }
      });
      g.stroke();
    }
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(210,205,190,${r() * 0.4})`; g.fillRect(r() * w * 0.7, r() * h * 0.7, 1.5, 1.5); }
  });
}

/** Brun kartong: fläckig och lite nött. */
export function kartong(farg = '#9a7650') {
  return skapa('kartong' + farg, 128, 128, (g, w, h) => {
    g.fillStyle = farg; g.fillRect(0, 0, w, h);
    const r = rng(179);
    for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? `rgba(255,230,190,${r() * 0.07})` : `rgba(40,25,10,${r() * 0.08})`; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 18, 4 + r() * 10, r() * 3, 0, 7); g.fill(); }
    for (let x = 0; x < w; x += 5) { g.fillStyle = 'rgba(40,25,10,0.04)'; g.fillRect(x, 0, 2, h); }
    gravyr(g, w, h, 0.08, 181);
  });
}

/** Stående träådring för dörrblad och karmar. */
export function traDorr(farg = '#4a2c16') {
  const t = skapa('tradorr' + farg, 256, 512, (g, w, h) => {
    const r = rng(191 + farg.charCodeAt(1) * 7);
    const bas = new THREE.Color(farg);
    g.fillStyle = farg; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) {
      const c = bas.clone().offsetHSL(0, 0, (r() - 0.5) * 0.045);
      g.fillStyle = '#' + c.getHexString(); g.fillRect(x, 0, 64, h);
    }
    for (let i = 0; i < 120; i++) {
      const x = r() * w;
      const mork = r() < 0.65;
      g.strokeStyle = mork ? `rgba(14,8,3,${0.08 + r() * 0.16})` : `rgba(225,192,152,${0.03 + r() * 0.055})`;
      g.lineWidth = 0.7 + r() * 1.6;
      g.beginPath(); g.moveTo(x, 0);
      g.bezierCurveTo(x + (r() - 0.5) * 10, h * 0.3, x + (r() - 0.5) * 12, h * 0.7, x + (r() - 0.5) * 6, h);
      g.stroke();
    }
    // Lätt åldrad vertikal skugga i sidorna
    const sg = g.createLinearGradient(0, 0, w, 0);
    sg.addColorStop(0, 'rgba(0,0,0,0.12)'); sg.addColorStop(0.15, 'rgba(0,0,0,0)'); sg.addColorStop(0.85, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,0.12)');
    g.fillStyle = sg; g.fillRect(0, 0, w, h);
    gravyr(g, w, h, 0.03, 193);
  });
  t.userData = { ...(t.userData || {}), pbr: 'traDorr' };
  return t;
}

/** Mjuk radiell ljusgloria för väggsken bakom lampetter och vägglampor. */
export function ljusgloria() {
  return skapa('ljusgloria', 128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 58, 0, 64, 62, 62);
    gr.addColorStop(0, 'rgba(255,214,145,0.88)');
    gr.addColorStop(0.32, 'rgba(255,192,108,0.28)');
    gr.addColorStop(0.68, 'rgba(255,168,78,0.06)');
    gr.addColorStop(1, 'rgba(255,160,70,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
}

/** Mjuk mörk radiell kontaktskugga under stående/sittande karaktärer. */
export function skuggaBlobb() {
  return skapa('skuggablobb', 128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60);
    gr.addColorStop(0, 'rgba(8,6,4,0.75)');
    gr.addColorStop(0.45, 'rgba(8,6,4,0.34)');
    gr.addColorStop(0.78, 'rgba(8,6,4,0.08)');
    gr.addColorStop(1, 'rgba(8,6,4,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
}

/** Linjär skuggremsa för subtil golv- och tak-AO längs rumsväggar (mörk upptill -> transparent nedtill). */
export function aoRemsa() {
  return skapa('aoremsa', 16, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(10,7,4,0.52)');
    gr.addColorStop(0.4, 'rgba(10,7,4,0.18)');
    gr.addColorStop(1, 'rgba(10,7,4,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

/** Mjuk kallvit/isblå snöflinga (för NormalBlending utan orange glöd). */
export function snoflinga() {
  return skapa('snoflinga', 32, 32, (g) => {
    g.clearRect(0, 0, 32, 32);
    const gr = g.createRadialGradient(16, 16, 0, 16, 16, 14);
    gr.addColorStop(0, 'rgba(236,244,255,0.95)');
    gr.addColorStop(0.45, 'rgba(220,234,250,0.68)');
    gr.addColorStop(1, 'rgba(210,226,248,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  });
}

/** Kall nordisk natthimmel för utomhusrum utan tak. */
export function natthimmel() {
  return skapa('natthimmel', 512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#070b16');
    gr.addColorStop(0.45, '#0d1526');
    gr.addColorStop(0.82, '#142034');
    gr.addColorStop(1, '#182436');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(211);
    // Tunna drivande molnslöjor
    for (let i = 0; i < 16; i++) {
      const cx = r() * w, cy = h * (0.2 + r() * 0.7), rx = 45 + r() * 90, ry = 10 + r() * 20;
      const cg = g.createRadialGradient(cx, cy, 0, cx, cy, rx);
      cg.addColorStop(0, `rgba(48,66,94,${0.10 + r() * 0.10})`);
      cg.addColorStop(1, 'rgba(12,18,32,0)');
      g.fillStyle = cg; g.save(); g.translate(cx, cy); g.scale(1, ry / rx); g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
    }
    // Diskreta kalla stjärnprickar i zenit
    for (let i = 0; i < 64; i++) {
      const x = r() * w, y = r() * h * 0.68, a = 0.25 + r() * 0.55;
      g.fillStyle = `rgba(218,230,248,${a})`;
      g.beginPath(); g.arc(x, y, 0.6 + r() * 0.85, 0, 7); g.fill();
    }
  });
}

/** Sömlös yllematt-löpare för trappor (bårder endast längs vänster/höger kant, upprepas rent längs V). */
export function trapplopare() {
  return skapa('trapplopare', 256, 256, (g, w, h) => {
    g.fillStyle = '#5c251d'; g.fillRect(0, 0, w, h);
    // Yttre mörk kant och smal guld- och bordeauxbård längs sidorna
    g.fillStyle = '#2d1412'; g.fillRect(0, 0, 14, h); g.fillRect(w - 14, 0, 14, h);
    g.fillStyle = '#a07e46'; g.fillRect(14, 0, 10, h); g.fillRect(w - 24, 0, 10, h);
    g.fillStyle = '#27191f'; g.fillRect(24, 0, 10, h); g.fillRect(w - 34, 0, 10, h);
    g.fillStyle = '#8d6e3e'; g.fillRect(34, 0, 3, h); g.fillRect(w - 37, 0, 3, h);
    // Subtil vävd mitt-rand och ullstruktur utan upprepade tvärbårder
    g.fillStyle = 'rgba(28,12,10,0.16)'; g.fillRect(w / 2 - 22, 0, 44, h);
    g.fillStyle = 'rgba(160,126,70,0.14)'; g.fillRect(w / 2 - 2, 0, 4, h);
    for (let y = 0; y < h; y += 4) {
      g.fillStyle = y % 8 ? 'rgba(0,0,0,0.09)' : 'rgba(255,235,210,0.04)';
      g.fillRect(0, y, w, 1.5);
    }
    for (let x = 0; x < w; x += 3) {
      g.fillStyle = x % 6 ? 'rgba(0,0,0,0.06)' : 'rgba(255,235,210,0.025)';
      g.fillRect(x, 0, 1, h);
    }
    gravyr(g, w, h, 0.045, 223);
  }, { upprepa: [1, 1] });
}

/** Diskret vävd tygtextur för gardiner och yllefiltar. */
export function tyg(farg = '#d4c7ae') {
  return skapa('tyg' + farg, 128, 128, (g, w, h) => {
    g.fillStyle = farg; g.fillRect(0, 0, w, h);
    const r = rng(229 + farg.charCodeAt(1) * 3);
    for (let y = 0; y < h; y += 3) {
      g.fillStyle = y % 6 ? `rgba(10,8,5,${0.05 + r() * 0.03})` : 'rgba(255,250,240,0.04)';
      g.fillRect(0, y, w, 1);
    }
    for (let x = 0; x < w; x += 3) {
      g.fillStyle = x % 6 ? `rgba(10,8,5,${0.04 + r() * 0.03})` : 'rgba(255,250,240,0.03)';
      g.fillRect(x, 0, 1, h);
    }
    gravyr(g, w, h, 0.035, 231);
  }, { upprepa: [2, 3] });
}

/** Mjuk rundad rektangulär kontaktskugga under möbler (slås ihop i ett ritanrop per rum). */
export function skuggaRekt() {
  return skapa('skuggarekt', 128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const id = g.createImageData(w, h);
    const d = id.data;
    const smoothstep = (a, b, x) => {
      const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    for (let y = 0; y < h; y++) {
      const ny = Math.abs((y + 0.5) / h * 2 - 1);
      for (let x = 0; x < w; x++) {
        const nx = Math.abs((x + 0.5) / w * 2 - 1);
        // Mjuk superellips (rundad rektangel) med ~22 % uttoning runt kanten
        const dx = Math.max(0, nx - 0.36) / 0.64;
        const dy = Math.max(0, ny - 0.36) / 0.64;
        const dist = Math.hypot(dx, dy);
        const a = (1 - smoothstep(0.0, 1.0, dist)) * 0.72;
        const i = (y * w + x) * 4;
        d[i] = 8; d[i + 1] = 6; d[i + 2] = 4; d[i + 3] = Math.round(a * 255);
      }
    }
    g.putImageData(id, 0, 0);
  });
}

/** Sömlös tangent-space normal map med fin vävd ylle-/kypertstruktur för karaktärers kläder. */
export function tygNormal() {
  return skapa('tygnormal', 128, 128, (g, w, h) => {
    const id = g.createImageData(w, h);
    const d = id.data;
    const r = rng(307);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const twill = Math.sin(((x + y) % 8) / 8 * Math.PI * 2);
        const varp = Math.sin((x % 4) / 4 * Math.PI * 2) * 0.55;
        const inslag = Math.sin((y % 4) / 4 * Math.PI * 2) * 0.55;
        const brus = (r() - 0.5) * 0.25;
        const gx = Math.max(-14, Math.min(14, Math.round((twill * 0.65 + varp + brus) * 9)));
        const gy = Math.max(-14, Math.min(14, Math.round((-twill * 0.45 + inslag + brus) * 9)));
        const i = (y * w + x) * 4;
        d[i] = 128 + gx;
        d[i + 1] = 128 + gy;
        d[i + 2] = 255;
        d[i + 3] = 255;
      }
    }
    g.putImageData(id, 0, 0);
  }, { upprepa: [12, 12], farg: false });
}

/** Sömlös genomskinlig textur med vinddriven snöyra att rulla över tågfönster och luckor. */
export function fonsterSno() {
  return skapa('fonstersno', 256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = rng(311);
    const ritaSomo = (x, y, fn) => {
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
        if (x + ox < -30 || x + ox > w + 30 || y + oy < -30 || y + oy > h + 30) continue;
        fn(x + ox, y + oy);
      }
    };
    // Tunna sneda vindstreck
    g.lineCap = 'round';
    for (let i = 0; i < 36; i++) {
      const x = r() * w, y = r() * h, len = 10 + r() * 18;
      const a = 0.08 + r() * 0.14;
      g.strokeStyle = `rgba(220,235,252,${a})`;
      g.lineWidth = 0.8 + r() * 0.9;
      ritaSomo(x, y, (px, py) => {
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + len, py + len * 0.45); g.stroke();
      });
    }
    // Mjuka suddiga flingor
    for (let i = 0; i < 110; i++) {
      const x = r() * w, y = r() * h, rad = 1.2 + r() * 3.0;
      const a = 0.25 + r() * 0.50;
      ritaSomo(x, y, (px, py) => {
        const gr = g.createRadialGradient(px, py, 0, px, py, rad);
        gr.addColorStop(0, `rgba(236,244,255,${a})`);
        gr.addColorStop(1, 'rgba(220,235,252,0)');
        g.fillStyle = gr;
        g.beginPath(); g.arc(px, py, rad, 0, Math.PI * 2); g.fill();
      });
    }
  });
}

/** Sömlös genomskinlig textur med snedställda stormregnstreck och glesa droppar på glas. */
export function fonsterRegn() {
  return skapa('fonsterregn', 256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const r = rng(317);
    const ritaSomo = (x, y, fn) => {
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
        if (x + ox < -30 || x + ox > w + 30 || y + oy < -40 || y + oy > h + 40) continue;
        fn(x + ox, y + oy);
      }
    };
    g.lineCap = 'round';
    for (let i = 0; i < 72; i++) {
      const x = r() * w, y = r() * h, len = 14 + r() * 24;
      const a = 0.14 + r() * 0.24;
      g.strokeStyle = `rgba(195,216,238,${a})`;
      g.lineWidth = 0.7 + r() * 0.8;
      ritaSomo(x, y, (px, py) => {
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + len * 0.20, py + len); g.stroke();
      });
    }
    for (let i = 0; i < 24; i++) {
      const x = r() * w, y = r() * h, rx = 0.9 + r() * 1.1;
      ritaSomo(x, y, (px, py) => {
        g.fillStyle = `rgba(215,232,250,${0.18 + r() * 0.22})`;
        g.beginPath(); g.ellipse(px, py, rx, rx * 1.9, 0.18, 0, Math.PI * 2); g.fill();
      });
    }
  });
}

/** Mjuk fönsterljus-gradient för golvsken och svaga ljusstråk (ljusast vid övre kant y=0, spröjskors i mitten). */
export function fonsterLjus() {
  return skapa('fonsterljus', 64, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const id = g.createImageData(w, h);
    const d = id.data;
    const smoothstep = (a, b, x) => {
      const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    for (let y = 0; y < h; y++) {
      const v = (y + 0.5) / h; // 0 vid fönstret, 1 längst in i rummet
      const fram = Math.pow(1 - v, 1.55) * smoothstep(0.0, 0.10, v);
      const tvars = 1 - 0.34 * Math.exp(-Math.pow((v - 0.44) / 0.032, 2));
      for (let x = 0; x < w; x++) {
        const u = (x + 0.5) / w;
        const kant = 1 - smoothstep(0.55, 1.0, Math.abs(u * 2 - 1));
        const mitt = 1 - 0.42 * Math.exp(-Math.pow((u - 0.5) / 0.038, 2));
        const a = Math.max(0, Math.min(1, fram * kant * mitt * tvars));
        const i = (y * w + x) * 4;
        d[i] = 255; d[i + 1] = 255; d[i + 2] = 255; d[i + 3] = Math.round(a * 255);
      }
    }
    g.putImageData(id, 0, 0);
  });
}
