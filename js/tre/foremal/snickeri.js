// Finsnickeri och textil för den verkliga stilen: profilerade fyllningar, foder, taklister, bröstpaneler, svarvade
// ben och dukar som faller i veck. Allt räknas ut i rätt mått, så att inga modeller behöver sträckas.
// Geometrierna har egna UV i meter (userData.meterUv), så att träets ådring och tygets väv får rätt storlek.
import * as THREE from '../../../vendor/three/three.module.min.js';

/** Samlar trianglar till en indexerad geometri med plana normaler per yta. */
class Bygge {
  constructor() { this.p = []; this.n = []; this.u = []; this.i = []; }
  /** Fyrhörning a-b-c-d (moturs sedd framifrån). fiber: 'x' eller 'y' – åt vilket håll ådringen går. */
  yta(a, b, c, d, fiber = 'x', slump = 0) {
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    let l = Math.hypot(...n);
    if (l < 1e-9) { const e3 = [c[0] - b[0], c[1] - b[1], c[2] - b[2]]; n = [e1[1] * e3[2] - e1[2] * e3[1], e1[2] * e3[0] - e1[0] * e3[2], e1[0] * e3[1] - e1[1] * e3[0]]; l = Math.hypot(...n) || 1; }
    n = n.map((x) => x / l);
    const k = this.p.length / 3;
    for (const q of [a, b, c, d]) {
      this.p.push(...q); this.n.push(...n);
      const tvars = Math.abs(n[1]) > 0.7 || Math.abs(n[0]) > 0.7 ? q[2] : 0;
      if (fiber === 'x') this.u.push(q[0] + slump * 0.37, q[1] + tvars + slump); else this.u.push(q[1] + slump * 0.37, q[0] + tvars + slump);
    }
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setIndex(this.i); g.userData.meterUv = true;
    return g;
  }
}

/**
 * Ram med geringssågade hörn runt rektangeln [x0,y0]–[x1,y1]. profil: [[inåt, z], …] från ytterkant (inåt 0) och in.
 * lock: fyller mitten på sista profilpunktens höjd. oppenNere: utan underkant (dörrfoder).
 */
function ram(b, x0, y0, x1, y1, profil, { lock = false, oppenNere = false, slump = 0, fiberMitt = 'y' } = {}) {
  for (let k = 0; k < profil.length - 1; k++) {
    const [i0, z0] = profil[k], [i1, z1] = profil[k + 1];
    const A = [x0 + i0, y0 + (oppenNere ? 0 : i0)], B = [x1 - i0, y0 + (oppenNere ? 0 : i0)], C = [x1 - i0, y1 - i0], D = [x0 + i0, y1 - i0];
    const a = [x0 + i1, y0 + (oppenNere ? 0 : i1)], c = [x1 - i1, y1 - i1], bb = [x1 - i1, y0 + (oppenNere ? 0 : i1)], d = [x0 + i1, y1 - i1];
    if (!oppenNere) b.yta([...A, z0], [...B, z0], [...bb, z1], [...a, z1], 'x', slump);
    b.yta([...B, z0], [...C, z0], [...c, z1], [...bb, z1], 'y', slump + 0.21);
    b.yta([...C, z0], [...D, z0], [...d, z1], [...c, z1], 'x', slump + 0.43);
    b.yta([...D, z0], [...A, z0], [...a, z1], [...d, z1], 'y', slump + 0.67);
  }
  if (lock) { const [i, z] = profil[profil.length - 1]; b.yta([x0 + i, y0 + i, z], [x1 - i, y0 + i, z], [x1 - i, y1 - i, z], [x0 + i, y1 - i, z], fiberMitt, slump + 0.83); }
}

const FYLLNING = [[0, 0], [0.004, 0.009], [0.012, 0.0125], [0.02, 0.0115], [0.026, 0.004], [0.032, 0.001], [0.042, 0.001], [0.082, 0.009], [0.086, 0.0105]];
/** Upphöjd spegel med karnislist, för dörrar och lådfronter. Centrerad i origo, baksidan i z = 0. */
export function fyllningGeo(w, h, { liten = false } = {}) {
  const b = new Bygge(), k = liten ? Math.min(0.45, Math.min(w, h) / 0.24) : Math.min(1, Math.min(w, h) / 0.3);
  ram(b, -w / 2, -h / 2, w / 2, h / 2, FYLLNING.map(([i, z]) => [i * k, z * (liten ? 0.8 : 1)]), { lock: true, slump: (w * 7.3 + h * 3.1) % 1, fiberMitt: w > h * 1.3 ? 'x' : 'y' });
  return b.geo();
}

/** Dörrfoder: profilerad omfattning runt öppningen (bredd × höjd), öppen nedtill. z = 0 i väggplanet. */
export function foderGeo(bredd, hojd, brett = 0.115) {
  const b = new Bygge();
  const p = [[0, 0], [0, 0.03], [0.006, 0.036], [0.018, 0.036], [0.026, 0.026], [0.04, 0.022], [0.084, 0.018], [0.09, 0.024], [0.1, 0.024], [0.108, 0.016], [brett, 0.014], [brett, -0.05]];
  ram(b, -bredd / 2 - brett, 0, bredd / 2 + brett, hojd + brett, p, { oppenNere: true, slump: 0.3 });
  return b.geo();
}

/** Bröstpanel med ram och speglar från x = a till b (väggens koordinater), höjd h. */
export function brostpanelGeo(a, b, h = 0.9) {
  const g = new Bygge(), sw = b - a, z = 0.03;
  const n = Math.max(1, Math.round(sw / 0.5)), falt = sw / n;
  const y0 = 0.17, y1 = h - 0.085, st = Math.min(0.05, falt * 0.2);
  g.yta([a, 0, z], [b, 0, z], [b, y0, z], [a, y0, z], 'x', 0.1);
  g.yta([a, y1, z], [b, y1, z], [b, h, z], [a, h, z], 'x', 0.7);
  g.yta([a, h, z], [b, h, z], [b, h, 0], [a, h, 0], 'x', 0.7);
  for (const s of [a, b]) { const f = s === a ? 0 : z; g.yta([s, 0, f], [s, 0, z - f], [s, h, z - f], [s, h, f], 'y'); }
  const p = [[0, z], [0.003, 0.024], [0.011, 0.021], [0.016, 0.013], [0.024, 0.010], [0.036, 0.010], [0.07, 0.0195], [0.073, 0.0215]];
  const k = Math.min(1, (falt - 2 * st) / 0.26);
  for (let i = 0; i < n; i++) {
    const x0 = a + i * falt, x1 = x0 + falt, sl = ((i * 0.618 + a * 1.7) % 1 + 1) % 1;
    g.yta([x0, y0, z], [x0 + st, y0, z], [x0 + st, y1, z], [x0, y1, z], 'y', sl);
    g.yta([x1 - st, y0, z], [x1, y0, z], [x1, y1, z], [x1 - st, y1, z], 'y', sl + 0.4);
    ram(g, x0 + st, y0, x1 - st, y1, p.map(([i2, zz]) => [i2 * k, zz]), { lock: true, slump: sl });
  }
  return g.geo();
}

/** Profil utdragen längs x (längd L, mitt i origo). profil: [[y, z], …] uppifrån och ned, sedd från rummet. */
export function listGeo(L, profil) {
  const b = new Bygge();
  for (let k = 0; k < profil.length - 1; k++) {
    const [y0, z0] = profil[k], [y1, z1] = profil[k + 1];
    b.yta([-L / 2, y1, z1], [L / 2, y1, z1], [L / 2, y0, z0], [-L / 2, y0, z0], 'x', k * 0.02);
  }
  return b.geo();
}
/** Taklist i gips: hålkäl med stav och platta. y = 0 i taket. */
export const TAKLIST = [[0, 0.135], [-0.012, 0.135], [-0.018, 0.128], [-0.022, 0.118], [-0.03, 0.112], [-0.042, 0.096], [-0.058, 0.076], [-0.078, 0.058], [-0.098, 0.046], [-0.106, 0.044], [-0.11, 0.036], [-0.122, 0.034], [-0.128, 0.022], [-0.142, 0.018], [-0.146, 0.0]];
export const TAKLIST_LITEN = TAKLIST.map(([y, z]) => [y * 0.6, z * 0.55]);
/** Golvsockel: hög med profilerad överkant. y = 0 i golvet. */
export const SOCKEL = [[0.13, 0], [0.129, 0.008], [0.122, 0.013], [0.114, 0.012], [0.108, 0.018], [0.1, 0.021], [0, 0.022]];

/** Svarvat bordsben: fyrkantigt block upptill, balusterform och kula nedtill. Fot i y = 0. */
export function svarvatBen(h, r = 0.03) {
  const p = [[0.45, 0], [0.62, 0.012], [0.7, 0.03], [0.62, 0.05], [0.42, 0.062], [0.5, 0.075], [0.5, 0.085], [0.4, 0.1], [0.46, 0.2], [0.6, 0.36], [0.8, 0.52], [0.98, 0.62], [1.02, 0.67], [0.9, 0.715], [0.62, 0.74], [0.6, 0.752], [0.86, 0.765], [0.92, 0.78], [0.78, 0.795], [0.6, 0.805]];
  const g = new THREE.LatheGeometry(p.map(([a, y]) => new THREE.Vector2(a * r, y * h)), 14);
  const u = g.attributes.uv, q = g.attributes.position;
  for (let i = 0; i < u.count; i++) u.setXY(i, q.getY(i), u.getX(i) * r * 6.3);
  g.userData.meterUv = true;
  return g;
}

/**
 * Bordsduk som faller i mjuka veck. w × d = bordsskivans mått, fall = hur långt duken hänger, y = 0 på skivan.
 * Kanten följer en rundad rektangel; vecken växer nedåt och hörnen fälls ut som strutar.
 */
export function dukGeo(w, d, fall, { rund = false, fro = 1 } = {}) {
  const pos = [], uv = [], idx = [];
  const R = rund ? w / 2 : 0.02, hx = w / 2 - R + 0.004, hz = d / 2 - R + 0.004;
  // Punkter runt kanten, tätare i hörnen
  const kant = [];
  const horn = (cx, cz, v0) => { const n = rund ? 24 : 8; for (let i = 0; i <= n; i++) { const v = v0 + (i / n) * Math.PI / 2; kant.push([cx + Math.cos(v) * R, cz + Math.sin(v) * R, Math.cos(v), Math.sin(v), 1 - Math.abs(i / n * 2 - 1)]); } };
  const rak = (x0, z0, x1, z1, nx, nz) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.028)); for (let i = 1; i < n; i++) { const t = i / n; kant.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, nx, nz, 0]); } };
  horn(hx, hz, 0); if (!rund) rak(hx, hz + R, -hx, hz + R, 0, 1);
  horn(-hx, hz, Math.PI / 2); if (!rund) rak(-hx - R, hz, -hx - R, -hz, -1, 0);
  horn(-hx, -hz, Math.PI); if (!rund) rak(-hx, -hz - R, hx, -hz - R, 0, -1);
  horn(hx, -hz, Math.PI * 1.5); if (!rund) rak(hx + R, -hz, hx + R, hz, 1, 0);
  const N = kant.length, rader = 9;
  let s = 0; const lang = kant.map((k, i) => { if (i) s += Math.hypot(k[0] - kant[i - 1][0], k[1] - kant[i - 1][1]); return s; });
  const veck = (l) => 0.5 * Math.sin(l * 21 + fro) + 0.32 * Math.sin(l * 34.7 + fro * 2.1) + 0.3 * Math.sin(l * 9.3 + fro * 0.7);
  for (let r = 0; r <= rader; r++) {
    const t = r / rader, vik = Math.min(1, t * 6), y = -fall * t;
    for (let i = 0; i < N; i++) {
      const [x, z, nx, nz, ho] = kant[i];
      const v = veck(lang[i]) * (rund ? 1.4 : 1);
      const ut = 0.012 * Math.sin(vik * Math.PI / 2) + t * (0.022 + 0.026 * v) * Math.min(1, fall / 0.2) + (rund ? 0 : ho * ho * t * 0.09 * Math.min(1, fall / 0.3));
      const yy = r === 0 ? 0 : y - 0.004 * (1 - Math.cos(vik * Math.PI / 2)) - (r === rader && !rund ? ho * 0.05 * Math.min(1, fall / 0.3) : 0);
      pos.push(x + nx * ut, yy, z + nz * ut); uv.push(lang[i], fall * t + 0.3);
    }
  }
  for (let r = 0; r < rader; r++) for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, a = r * N + i, b = r * N + j, c = a + N, e = b + N;
    idx.push(a, b, c, b, e, c);
  }
  // Skivans yta
  const m = pos.length / 3; pos.push(0, 0, 0); uv.push(0, 0);
  for (let i = 0; i < N; i++) { pos.push(kant[i][0], 0, kant[i][1]); uv.push(kant[i][0], kant[i][1]); }
  for (let i = 0; i < N; i++) idx.push(m, m + 1 + ((i + 1) % N), m + 1 + i);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals(); g.userData.meterUv = true;
  return g;
}

/** Tallrik med brätte (radie r), svarvad i ett stycke. */
export function tallrikGeo(r = 0.12) {
  const p = [[0, 0.004], [0.52, 0.004], [0.6, 0.006], [0.66, 0.012], [0.72, 0.0145], [0.97, 0.021], [1, 0.0215], [0.995, 0.0195], [0.72, 0.011], [0.62, 0.003], [0.55, 0], [0, 0]];
  return new THREE.LatheGeometry(p.map(([a, y]) => new THREE.Vector2(a * r, y * (r / 0.12))), 32);
}

/** Meterskaliga UV för en vanlig låda/cylinder: ådringen följer delens längsta sida. */
export function meterUv(geo) {
  if (geo.userData.meterUv) return geo.attributes.uv.array;
  const p = geo.attributes.position, n = geo.attributes.normal;
  geo.computeBoundingBox();
  const s = geo.boundingBox.getSize(new THREE.Vector3());
  const lang = s.y >= s.x && s.y >= s.z ? 1 : s.x >= s.z ? 0 : 2;
  const ut = new Float32Array(p.count * 2), slump = (s.x * 13.7 + s.y * 7.9 + s.z * 23.1) % 1;
  for (let i = 0; i < p.count; i++) {
    const c = [p.getX(i), p.getY(i), p.getZ(i)], a = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const ax = a[0] > a[1] && a[0] > a[2] ? 0 : a[1] > a[2] ? 1 : 2;
    const plan = [0, 1, 2].filter((k) => k !== ax);
    const u = plan.includes(lang) ? lang : plan[0], v = plan.find((k) => k !== u);
    ut[i * 2] = c[u] + slump * 1.7; ut[i * 2 + 1] = c[v] + slump;
  }
  return ut;
}

/**
 * Låda med avfasade kanter som fångar ljuset. Samma 24 hörnpunkter som en vanlig låda, men sidorna är indragna och
 * springorna mellan dem fylls med smala ytor vars normaler tonar från den ena sidan till den andra.
 */
export function fasadLada(w, h, d) {
  const f = Math.min(0.007, Math.min(w, h, d) * 0.2);
  const g = new THREE.BoxGeometry(w, h, d);
  if (f < 0.0008) return g;
  const p = g.attributes.position, n = g.attributes.normal, ix = Array.from(g.index.array), nyckel = new Map();
  for (let i = 0; i < p.count; i++) {
    const sg = [Math.sign(p.getX(i)), Math.sign(p.getY(i)), Math.sign(p.getZ(i))];
    const ax = Math.abs(n.getX(i)) > 0.5 ? 0 : Math.abs(n.getY(i)) > 0.5 ? 1 : 2;
    nyckel.set(`${sg.join()}|${ax}`, i);
    const m = [w / 2, h / 2, d / 2].map((x, k) => sg[k] * (k === ax ? x : x - f));
    p.setXYZ(i, ...m);
  }
  const V = (sg, ax) => nyckel.get(`${sg.join()}|${ax}`);
  const P = (i) => [p.getX(i), p.getY(i), p.getZ(i)];
  const tri = (a, b, c) => { // vänd så att ytan pekar utåt
    const A = P(a), B = P(b), C = P(c), e = [0, 1, 2].map((k) => B[k] - A[k]), q = [0, 1, 2].map((k) => C[k] - A[k]);
    const nx = e[1] * q[2] - e[2] * q[1], ny = e[2] * q[0] - e[0] * q[2], nz = e[0] * q[1] - e[1] * q[0];
    if (nx * (A[0] + B[0] + C[0]) + ny * (A[1] + B[1] + C[1]) + nz * (A[2] + B[2] + C[2]) >= 0) ix.push(a, b, c); else ix.push(a, c, b);
  };
  for (const ax of [0, 1, 2]) {
    const [u, v] = [0, 1, 2].filter((k) => k !== ax);
    for (const su of [-1, 1]) for (const sv of [-1, 1]) {
      const h0 = [0, 0, 0], h1 = [0, 0, 0]; h0[ax] = -1; h1[ax] = 1; h0[u] = h1[u] = su; h0[v] = h1[v] = sv;
      const a = V(h0, u), b = V(h1, u), c = V(h1, v), e = V(h0, v);
      tri(a, b, c); tri(a, c, e);
    }
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(V([x, y, z], 0), V([x, y, z], 1), V([x, y, z], 2));
  g.setIndex(ix); g.computeBoundingBox();
  return g;
}

/** Skiva w × d med profilerad kant och tjocklek t, liggande i xy-planet med ovansidan i z = 0 (vrids på plats). */
export function fyllningSkiva(w, d, t) {
  const b = new Bygge();
  const p = [[0.03, -t], [0.012, -t], [0.008, -t * 0.82], [0.002, -t * 0.72], [0, -t * 0.55], [0, -t * 0.34], [0.003, -t * 0.26], [0.004, -t * 0.12], [0.009, -t * 0.03], [0.015, 0]];
  ram(b, -w / 2, -d / 2, w / 2, d / 2, p, { lock: true, slump: (w * 3.7 + d) % 1, fiberMitt: w >= d ? 'x' : 'y' });
  return b.geo();
}
