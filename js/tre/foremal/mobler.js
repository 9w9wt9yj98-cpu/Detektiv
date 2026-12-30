// Möbler, mattor och inredning som står på golvet.
// Konventioner: se foremal/grund.js.
import * as THREE from '../../../vendor/three/three.module.min.js';
import * as T from '../texturer.js';
import { mattTextur } from '../mattor.js';
import { VERKLIG } from '../stil.js';
import { dukGeo, fyllningGeo, fyllningSkiva, svarvatBen, tallrikGeo } from './snickeri.js';
import { tramat, mat, box, cyl, sph, plan, massing, glas, flamma, prefabs, TRA, MORKTRA, MARMOR, TYG, MAHOGNY, JARN } from './grund.js';

function matta(d) {
  const g = new THREE.Group();
  const [w, l] = d.storlek || [3, 2];
  plan(g, w, l, mat('#ffffff', { map: mattTextur(d, w, l) }), 0, 0.006, 0, -Math.PI / 2);
  return { grupp: g, kollision: false };
}

/** Skrivbord/matbord i den verkliga stilen: profilerad skiva, sarg med lådor och svarvade ben, byggt i exakta mått. */
function fintBord(d) {
  const g = new THREE.Group();
  const [w, h, dj] = d.storlek || [1, 0.75, 0.6];
  const farg = d.farg || '#4a2c18', m = tramat(farg, 0.42);
  const skiva = new THREE.Mesh(skivaGeo(w, dj, 0.034), m); skiva.position.y = h; g.add(skiva);
  const lang = Math.max(w, dj), sarg = h < 0.5 ? 0.06 : Math.min(0.13, h * 0.17), r = Math.min(0.036, Math.max(0.022, lang * 0.028)), ben = h - 0.034;
  const bx = w / 2 - r - 0.035, bz = dj / 2 - r - 0.035;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const b = new THREE.Mesh(svarvatBen(ben - sarg * 0.02, r), m); b.position.set(sx * bx, 0, sz * bz); g.add(b);
    const blockH = Math.max(sarg + 0.02, ben * 0.2);
    box(g, r * 1.75, blockH, r * 1.75, m, sx * bx, ben - blockH / 2, sz * bz);
  }
  for (const sz of [-1, 1]) box(g, 2 * bx, sarg, 0.022, m, 0, ben - sarg / 2, sz * (bz + r * 0.35));
  for (const sx of [-1, 1]) box(g, 0.022, sarg, 2 * bz, m, sx * (bx + r * 0.35), ben - sarg / 2, 0);
  // Lådor på framsidan
  if (sarg > 0.09 && w > 0.5) {
    const n = w > 1.15 ? 2 : 1, plats = (2 * bx - r * 2) / n, zf = bz + r * 0.35 + 0.011;
    for (let i = 0; i < n; i++) {
      const x = -bx + r + plats * (i + 0.5), lw = Math.min(plats - 0.05, 0.62);
      const f = new THREE.Mesh(fyllningGeo(lw, sarg - 0.03, { liten: true }), m); f.position.set(x, ben - sarg / 2, zf); g.add(f);
      cyl(g, 0.006, 0.006, 0.016, massing(), x, ben - sarg / 2, zf + 0.014, 8).rotation.x = Math.PI / 2;
      sph(g, 0.011, massing(), x, ben - sarg / 2, zf + 0.026, 10);
    }
  }
  if (d.duk) { const t = new THREE.Mesh(dukGeo(w + 0.01, dj + 0.01, 0.17, { fro: w * 3 }), linne()); t.position.y = h + 0.004; t.userData.behall = true; g.add(t); }
  return { grupp: g };
}
/** Bordsskiva med karnisprofil runt kanten; ovansidan i y = 0. */
function skivaGeo(w, d, t) {
  const g = fyllningSkiva(w, d, t); g.rotateX(-Math.PI / 2); g.userData.meterUv = true; return g;
}
/** Linneduk: tätt vävt, matt tyg. */
const linne = () => mat('#e9e4d8', { glans: 0.95, side: THREE.DoubleSide });

function bord(d) {
  if (VERKLIG && !d.rund) return fintBord(d);
  const g = new THREE.Group();
  const [w, h, dj] = d.storlek || [1, 0.75, 0.6];
  const m = mat(d.farg || TRA);
  if (d.rund) {
    cyl(g, w / 2, w / 2, 0.04, m, 0, h - 0.02, 0, 16);
    cyl(g, 0.04, 0.05, h - 0.04, m, 0, (h - 0.04) / 2, 0, 8);
    cyl(g, 0.2, 0.22, 0.04, m, 0, 0.02, 0, 12);
  } else {
    box(g, w, 0.05, dj, m, 0, h - 0.025, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.05, h - 0.05, 0.05, m, sx * (w / 2 - 0.05), (h - 0.05) / 2, sz * (dj / 2 - 0.05));
  }
  if (d.duk) box(g, w + 0.06, 0.01, dj + 0.06, mat('#ffffff', { map: T.duk() }), 0, h + 0.003, 0).userData.behall = true; // duken står kvar med 3D-modell
  return { grupp: g };
}

function byra(d) {
  const g = new THREE.Group();
  const [w, h, dj] = d.storlek || [1.2, 0.85, 0.5];
  const m = mat(TRA);
  box(g, w, h - 0.1, dj, m, 0, (h - 0.1) / 2 + 0.1, 0);
  box(g, w + 0.04, 0.03, dj + 0.04, mat(MORKTRA), 0, h - 0.015, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.05, 0.1, 0.05, m, sx * (w / 2 - 0.05), 0.05, sz * (dj / 2 - 0.05));
  for (let i = 0; i < 3; i++) {
    const y = 0.25 + i * 0.2;
    box(g, w - 0.1, 0.16, 0.01, mat('#4e3119'), 0, y, dj / 2 + 0.005);
    for (const sx of [-0.25, 0.25]) sph(g, 0.018, massing(), sx * w, y, dj / 2 + 0.02, 6);
  }
  return { grupp: g };
}

function sang() {
  const g = new THREE.Group();
  const m = mat(TRA);
  box(g, 1.5, 0.35, 2.1, m, 0, 0.25, 0);
  box(g, 1.44, 0.2, 2.0, mat('#e8dcc2'), 0, 0.52, 0);
  box(g, 1.48, 0.06, 1.5, mat('#9a7b56'), 0, 0.64, 0.25);
  box(g, 0.5, 0.12, 0.3, mat('#f1e7d2'), -0.35, 0.68, -0.8); box(g, 0.5, 0.12, 0.3, mat('#f1e7d2'), 0.35, 0.68, -0.8);
  box(g, 1.5, 1.1, 0.08, m, 0, 0.95, -1.05);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 0.04, 0.04, 2.2, m, sx * 0.72, 1.1, sz * 1.02, 8);
  box(g, 1.56, 0.12, 2.16, mat('#8a6a48'), 0, 2.2, 0);
  return { grupp: g };
}

function bokhylla(d) {
  const g = new THREE.Group();
  const m = mat(MORKTRA);
  const W = 1.1, H = 2.0, D = 0.35;
  box(g, W, H, 0.03, m, 0, H / 2, -D / 2 + 0.015);
  box(g, 0.04, H, D, m, -W / 2, H / 2, 0); box(g, 0.04, H, D, m, W / 2, H / 2, 0);
  const farger = ['#6a2a1a', '#2e3a4a', '#4a3a1a', '#3a4a2a', '#5a4630', '#7a5a2a'];
  for (let i = 0; i < 5; i++) {
    const y = 0.1 + i * 0.45;
    box(g, W, 0.03, D, m, 0, y, 0);
    if (i === 4) break;
    let x = -W / 2 + 0.05;
    let n = 0;
    while (x < W / 2 - 0.08) {
      const bw = 0.04 + ((n * 37) % 5) * 0.008, bh = 0.26 + ((n * 13) % 4) * 0.03;
      if (!(d.lucka && i === 2 && n >= 5 && n < 8)) box(g, bw, bh, 0.24, mat(farger[(n + i) % farger.length]), x + bw / 2, y + 0.015 + bh / 2, 0.02);
      x += bw + 0.004; n++;
    }
  }
  return { grupp: g };
}

function stol(d) {
  const g = new THREE.Group();
  const m = mat(d.farg || '#4a2e18');
  box(g, 0.45, 0.05, 0.45, m, 0, 0.46, 0);
  box(g, 0.45, 0.04, 0.3, mat(d.dyna || '#b49a6a'), 0, 0.5, 0.0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.04, 0.46, 0.04, m, sx * 0.19, 0.23, sz * 0.19);
  box(g, 0.04, 0.55, 0.04, m, -0.19, 0.75, -0.2); box(g, 0.04, 0.55, 0.04, m, 0.19, 0.75, -0.2);
  for (let i = 0; i < 3; i++) box(g, 0.38, 0.05, 0.02, m, 0, 0.6 + i * 0.16, -0.2);
  if (d.nummer) {
    // Platsnumren står kvar när en 3D-modell ersätter stolen (userData.behall).
    const s = plan(g, 0.14, 0.14, mat('#ffffff', { map: T.siffra(String(d.nummer)), transparent: true }), 0, 0.88, -0.225, 0, Math.PI);
    s.renderOrder = 2; s.userData.behall = true;
    const s2 = plan(g, 0.14, 0.14, mat('#ffffff', { map: T.siffra(String(d.nummer)), transparent: true }), 0, 0.88, -0.185);
    s2.renderOrder = 2; s2.userData.behall = true;
  }
  return { grupp: g };
}

function stolModern(d) {
  const g = new THREE.Group();
  const m = mat(d.farg || '#e8e2d2');
  box(g, 0.44, 0.04, 0.42, m, 0, 0.45, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.035, 0.45, 0.035, m, sx * 0.19, 0.225, sz * 0.18);
  for (let i = 0; i < 4; i++) box(g, 0.025, 0.45, 0.025, m, -0.15 + i * 0.1, 0.7, -0.19);
  box(g, 0.44, 0.04, 0.04, m, 0, 0.93, -0.19);
  return { grupp: g };
}

function fatolj() {
  const g = new THREE.Group();
  const m = mat(TYG), b = mat(MORKTRA);
  box(g, 0.8, 0.2, 0.75, m, 0, 0.35, 0);
  box(g, 0.8, 0.7, 0.18, m, 0, 0.75, -0.3, -0.12);
  box(g, 0.14, 0.32, 0.7, m, -0.36, 0.55, 0); box(g, 0.14, 0.32, 0.7, m, 0.36, 0.55, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.06, 0.25, 0.06, b, sx * 0.33, 0.125, sz * 0.3);
  // Mjukt draperad yllesjal över högra armstödets utsida (behålls med 3D-modellen)
  const sjalM = mat('#ffffff', { map: T.tyg('#2b344d'), glans: 0.95, side: THREE.DoubleSide });
  const topp = cyl(g, 0.055, 0.060, 0.28, sjalM, 0.37, 0.625, 0.05, 10);
  topp.rotation.x = Math.PI / 2; topp.scale.set(1.25, 1, 0.55); topp.userData.behall = true;
  const sjalGeo = new THREE.PlaneGeometry(0.28, 0.36, 10, 6);
  const sp = sjalGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const px = sp.getX(i), py = sp.getY(i);
    const u = px / 0.28 + 0.5, v = 0.5 - py / 0.36;
    sp.setZ(i, Math.sin(u * Math.PI * 3) * (0.010 + v * 0.012) + v * 0.032);
  }
  sjalGeo.computeVertexNormals();
  const fall = new THREE.Mesh(sjalGeo, sjalM);
  fall.position.set(0.435, 0.445, 0.05);
  fall.rotation.y = Math.PI / 2;
  fall.userData.behall = true;
  g.add(fall);
  return { grupp: g };
}

function langbord(d, ctx) {
  const g = new THREE.Group();
  const [w, h, l] = d.storlek || [1.1, 0.76, 4];
  if (VERKLIG) {
    const t = new THREE.Mesh(dukGeo(w + 0.04, l + 0.04, 0.3, { fro: l }), linne()); t.position.y = h + 0.012; g.add(t);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const b = new THREE.Mesh(svarvatBen(h - 0.05, 0.045), tramat(MORKTRA, 0.45)); b.position.set(sx * (w / 2 - 0.1), 0, sz * (l / 2 - 0.12)); g.add(b); }
  } else {
  box(g, w, 0.06, l, mat(TRA), 0, h - 0.03, 0);
  const dukM = mat('#ffffff', { map: T.duk(), glans: 0.92 });
  box(g, w + 0.1, 0.012, l + 0.1, dukM, 0, h + 0.006, 0);
  box(g, w + 0.1, 0.25, 0.01, dukM, 0, h - 0.12, l / 2 + 0.05); box(g, w + 0.1, 0.25, 0.01, dukM, 0, h - 0.12, -l / 2 - 0.05);
  box(g, 0.01, 0.25, l + 0.1, dukM, w / 2 + 0.05, h - 0.12, 0); box(g, 0.01, 0.25, l + 0.1, dukM, -w / 2 - 0.05, h - 0.12, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.07, h - 0.06, 0.07, mat(MORKTRA), sx * (w / 2 - 0.08), (h - 0.06) / 2, sz * (l / 2 - 0.1));
  }
  const tall = mat('#f5f1e8', { glans: VERKLIG ? 0.12 : 0.26 }), kant = mat('#b89a5a', { glans: 0.30, metall: 0.50 }), servett = mat('#ffffff', { map: T.tyg('#e8e0d0'), glans: 0.94 }), skugga = mat('#8f8470', { transparent: true, opacity: 0.34, glans: 1 });
  const kuvert = d.kuvert || 0;
  const perSida = Math.ceil(kuvert / 2);
  for (let i = 0; i < kuvert; i++) {
    const sida = i % 2 ? 1 : -1, idx = Math.floor(i / 2);
    const z = -l / 2 + 0.4 + (idx * (l - 0.8)) / Math.max(1, perSida - 1);
    const px = sida * (w / 2 - 0.2);
    if (VERKLIG) {
      const t = new THREE.Mesh(tallrikGeo(0.13), tall); t.position.set(px, h + 0.0125, z); g.add(t);
      const kr = new THREE.Mesh(new THREE.TorusGeometry(0.127, 0.0014, 5, 40), kant); kr.rotation.x = Math.PI / 2; kr.position.set(px, h + 0.0345, z); g.add(kr);
      box(g, 0.085, 0.014, 0.13, servett, px, h + 0.0255, z, 0, sida * 0.08, 0);
      continue;
    }
    cyl(g, 0.126, 0.126, 0.002, skugga, px, h + 0.012, z, 14);
    cyl(g, 0.122, 0.114, 0.007, kant, px, h + 0.0155, z, 18);
    cyl(g, 0.116, 0.106, 0.008, tall, px, h + 0.0165, z, 18);
    box(g, 0.09, 0.012, 0.13, servett, px, h + 0.026, z, 0, sida * 0.08, 0);
  }
  for (const z of d.ljusstakar || []) prefabs.ljusstake({}, ctx, g, new THREE.Vector3(0, h + 0.01, z));
  if (d.stolar) {
    for (let i = 0; i < kuvert; i++) {
      const sida = i % 2 ? 1 : -1, idx = Math.floor(i / 2);
      const z = -l / 2 + 0.4 + (idx * (l - 0.8)) / Math.max(1, perSida - 1);
      const s = prefabs.stol({}).grupp; s.position.set(sida * (w / 2 + 0.3), 0, z); s.rotation.y = sida * -Math.PI / 2; s.userData.del = 'stol'; g.add(s);
    }
  }
  return { grupp: g };
}

function skank(d) {
  const g = new THREE.Group();
  const [w, h, dj] = d.storlek || [1.6, 0.95, 0.5];
  box(g, w, h - 0.12, dj, mat(TRA), 0, (h - 0.12) / 2 + 0.12, 0);
  box(g, w + 0.06, 0.04, dj + 0.06, mat(MORKTRA), 0, h - 0.02, 0);
  for (let i = 0; i < 3; i++) box(g, w / 3 - 0.06, h - 0.3, 0.01, mat('#4a2e16'), -w / 3 + i * (w / 3), h / 2 + 0.03, dj / 2 + 0.005);
  for (const sx of [-1, 1]) box(g, 0.06, 0.12, 0.06, mat(MORKTRA), sx * (w / 2 - 0.06), 0.06, 0);
  return { grupp: g };
}

function hylla(d) {
  const g = new THREE.Group();
  const m = mat(TRA);
  const W = d.storlek?.[0] || 1.4;
  box(g, W, 2.0, 0.03, m, 0, 1.0, -0.2);
  for (const sx of [-1, 1]) box(g, 0.035, 2.0, 0.4, m, sx * (W / 2 - 0.018), 1.0, 0);
  const glasBurk = [
    mat('#6b4722', { transparent: true, opacity: 0.62, glans: 0.12 }),
    mat('#3d4c32', { transparent: true, opacity: 0.58, glans: 0.12 }),
    mat('#c8d4d2', { transparent: true, opacity: 0.38, glans: 0.08 }),
  ];
  const kork = mat('#8c6b48', { glans: 0.92 }), etikett = mat('#efe7d4', { glans: 0.9 }), porslin = mat('#eae3d6', { glans: 0.3 });
  for (let i = 0; i < 4; i++) {
    const y = 0.3 + i * 0.5;
    box(g, W, 0.03, 0.4, m, 0, y, 0);
    let idx = 0;
    for (let x = -W / 2 + 0.14; x < W / 2 - 0.12; x += 0.21) {
      const k = (idx + i * 3) % 7;
      if (k === 2 || k === 5) {
        // Liten trave med porslinstallrikar
        for (let t = 0; t < 3; t++) cyl(g, 0.075, 0.068, 0.014, porslin, x, y + 0.024 + t * 0.016, 0.02, 12);
      } else {
        // Apoteks-/skafferiburk med korkpropp och pappersettikett
        const bh = 0.13 + ((idx * 7 + i * 5) % 4) * 0.032;
        const br = 0.038 + ((idx + i) % 3) * 0.01;
        const gm = glasBurk[(idx + i) % glasBurk.length];
        cyl(g, br, br * 1.04, bh, gm, x, y + 0.015 + bh / 2, (idx % 2 ? 0.04 : -0.02), 10);
        cyl(g, br * 0.55, br * 0.6, 0.03, gm, x, y + 0.015 + bh + 0.015, (idx % 2 ? 0.04 : -0.02), 8);
        cyl(g, br * 0.48, br * 0.44, 0.022, kork, x, y + 0.015 + bh + 0.036, (idx % 2 ? 0.04 : -0.02), 8);
        box(g, br * 1.1, bh * 0.34, 0.004, etikett, x, y + 0.015 + bh * 0.48, (idx % 2 ? 0.04 : -0.02) + br * 1.02);
      }
      idx++;
    }
  }
  return { grupp: g };
}

function pulpet() {
  const g = new THREE.Group();
  const m = mat(TRA), mork = mat(MORKTRA), mM = massing();
  // Sockel, sidostycken, frontpanel med spegelram och fotlist
  box(g, 0.74, 0.08, 0.54, mork, 0, 0.04, 0);
  for (const sx of [-1, 1]) box(g, 0.045, 0.94, 0.48, m, sx * 0.32, 0.54, 0);
  box(g, 0.60, 0.90, 0.03, m, 0, 0.53, -0.225);
  box(g, 0.60, 0.84, 0.03, m, 0, 0.50, 0.225);
  box(g, 0.46, 0.58, 0.012, mork, 0, 0.52, 0.242);
  box(g, 0.38, 0.50, 0.014, m, 0, 0.52, 0.246);
  // Profilerad skrivskiva med stopplist och mässingshörn
  const top = new THREE.Group(); top.position.set(0, 1.05, 0); top.rotation.x = 0.25; g.add(top);
  box(top, 0.82, 0.045, 0.62, m, 0, 0, 0);
  box(top, 0.84, 0.025, 0.03, mork, 0, 0.03, 0.295);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(top, 0.045, 0.05, 0.045, mM, sx * 0.39, 0, sz * 0.29);
  box(top, 0.32, 0.018, 0.42, mat('#ffffff', { map: T.papper() }), -0.17, 0.032, 0, 0, 0, 0.05);
  box(top, 0.32, 0.018, 0.42, mat('#ffffff', { map: T.papper() }), 0.17, 0.032, 0, 0, 0, -0.05);
  // Detaljerat glasbläckhorn med mässingskrage och lock
  cyl(g, 0.034, 0.038, 0.048, mat('#1b2a3c', { transparent: true, opacity: 0.82, glans: 0.12 }), -0.29, 1.155, -0.19, 12);
  cyl(g, 0.022, 0.024, 0.018, mM, -0.29, 1.186, -0.19, 10);
  sph(g, 0.014, mM, -0.29, 1.20, -0.19, 8);
  return { grupp: g };
}

function koj(d) {
  const g = new THREE.Group();
  const [w, l] = [d.bredd || 0.8, d.langd || 1.9];
  const tra = mat(MAHOGNY, { glans: 0.58 });
  const tygM = mat('#ffffff', { map: T.tyg(d.tyg || '#2e3a5a'), glans: 0.94 });
  const lakanM = mat('#e8dcc2', { glans: 0.94 });
  const kuddeM = mat('#f1e7d2', { glans: 0.95 });
  box(g, w, 0.42, l, tra, 0, 0.21, 0);
  box(g, w - 0.04, 0.12, l - 0.04, tygM, 0, 0.48, 0);
  box(g, w - 0.08, 0.04, l - 0.3, lakanM, 0, 0.56, 0.1);
  // Mjuk rundad kudde i stället för vass låda
  const k1 = sph(g, 0.20, kuddeM, 0, 0.60, -l / 2 + 0.24, 14);
  k1.scale.set((w - 0.22) / 0.4, 0.36, 0.72);
  if (d.overkoj !== false) {
    // Fyra hörnstolpar så överkojen aldrig svävar i tomma intet
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      box(g, 0.045, 1.66, 0.045, tra, sx * (w / 2 - 0.025), 0.83, sz * (l / 2 - 0.025));
    }
    box(g, w, 0.06, l, tra, 0, 1.55, 0);
    box(g, w - 0.04, 0.1, l - 0.04, tygM, 0, 1.63, 0);
    const k2 = sph(g, 0.19, kuddeM, 0, 1.71, -l / 2 + 0.24, 12);
    k2.scale.set((w - 0.24) / 0.38, 0.34, 0.68);
    // Skyddsribba längs överkojens yttre kant
    box(g, 0.025, 0.09, l * 0.62, tra, -w / 2 + 0.015, 1.72, -0.05);
    // Nätt mässingsstege på kojens utsida
    const mM = massing();
    for (const dz of [-0.14, 0.14]) cyl(g, 0.011, 0.011, 1.52, mM, -w / 2 - 0.025, 0.84, 0.42 + dz, 8);
    for (let i = 0; i < 4; i++) {
      const p = cyl(g, 0.009, 0.009, 0.28, mM, -w / 2 - 0.025, 0.34 + i * 0.36, 0.42, 6);
      p.rotation.x = Math.PI / 2;
    }
  }
  return { grupp: g };
}

function sittbank(d) {
  const g = new THREE.Group();
  const w = d.bredd || 1.0;
  const farg = d.tyg || '#3d4a36';
  const tyg = mat('#ffffff', { map: T.tyg(farg), glans: 0.94 });
  const somm = mat('#' + new THREE.Color(farg).multiplyScalar(0.68).getHexString(), { glans: 0.96 });
  const tra = mat(MAHOGNY, { glans: 0.48 }), mM = massing();
  // Trästomme och indragen sockel
  box(g, w, 0.36, 0.48, tra, 0, 0.21, -0.01);
  box(g, w - 0.06, 0.06, 0.42, mat(MORKTRA), 0, 0.03, -0.01);
  // Rundad sittdyna med mjuka framkanter
  box(g, w - 0.04, 0.095, 0.43, tyg, 0, 0.46, 0.015);
  const kant = cyl(g, 0.048, 0.048, w - 0.04, tyg, 0, 0.46, 0.225, 12);
  kant.rotation.z = Math.PI / 2;
  // Ryggstöd med pikerade vertikala segment
  box(g, w, 0.72, 0.09, tra, 0, 0.80, -0.22);
  const seg = Math.max(3, Math.round(w / 0.22));
  const sw = (w - 0.08) / seg;
  for (let i = 0; i < seg; i++) {
    const sx = -w / 2 + 0.04 + (i + 0.5) * sw;
    const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.48, 4, 10), tyg);
    p.scale.set((sw * 0.48) / 0.032, 1, 0.95);
    p.position.set(sx, 0.80, -0.155);
    g.add(p);
    if (i < seg - 1) box(g, 0.008, 0.52, 0.018, somm, sx + sw / 2, 0.80, -0.132);
  }
  // Sidokarmar i mahogny och mässingsstång längs ryggens överkant
  for (const s of [-1, 1]) {
    box(g, 0.045, 0.62, 0.48, tra, s * (w / 2 - 0.022), 0.31, 0.0);
    const arm = box(g, 0.055, 0.038, 0.46, tra, s * (w / 2 - 0.022), 0.62, 0.01);
    arm.rotation.x = 0.02;
    cyl(g, 0.012, 0.012, 0.08, mM, s * (w / 2 - 0.06), 1.18, -0.22, 8);
  }
  const stang = cyl(g, 0.011, 0.011, w - 0.12, mM, 0, 1.22, -0.22, 10);
  stang.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) sph(g, 0.018, mM, s * (w / 2 - 0.06), 1.22, -0.22, 8);
  return { grupp: g };
}

function bardisk(d) {
  const g = new THREE.Group();
  const [w, h, dj] = d.storlek || [1.6, 1.05, 0.55];
  box(g, w, h - 0.05, dj, mat(d.farg || MAHOGNY), 0, (h - 0.05) / 2, 0);
  box(g, w + 0.08, 0.05, dj + 0.08, mat(d.skiva || '#2a120a'), 0, h - 0.025, 0);
  for (let i = 0; i < 3; i++) box(g, w / 3 - 0.08, h - 0.3, 0.01, mat('#3a1a0e'), -w / 3 + i * (w / 3), h / 2, dj / 2 + 0.005);
  return { grupp: g };
}

function nyckelskap() {
  const g = new THREE.Group();
  const m = mat(TRA);
  box(g, 0.6, 0.7, 0.14, m, 0, 0, 0.07);
  box(g, 0.52, 0.62, 0.01, mat('#3a2210'), 0, 0, 0.145);
  const nyckel = mat('#6a5a40', { emissive: '#120c04' });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    if (r === 1 && c === 3) continue;
    cyl(g, 0.008, 0.008, 0.16, nyckel, -0.18 + c * 0.12, 0.12 - r * 0.28, 0.16, 6);
    const ogla = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 10), nyckel); ogla.position.set(-0.18 + c * 0.12, 0.22 - r * 0.28, 0.16); g.add(ogla);
  }
  const lucka = new THREE.Group(); lucka.position.set(0.3, 0, 0.15); lucka.rotation.y = 1.2; g.add(lucka);
  box(lucka, 0.6, 0.7, 0.03, m, -0.3, 0, 0);
  plan(lucka, 0.5, 0.6, glas(), -0.3, 0, 0.02);
  return { grupp: g, kollision: false };
}

function krokar(d) {
  const g = new THREE.Group();
  box(g, 1.2, 0.1, 0.04, mat(TRA), 0, 0, 0.02);
  for (let i = 0; i < 5; i++) { box(g, 0.02, 0.1, 0.02, massing(), -0.48 + i * 0.24, -0.02, 0.07, 0.6, 0, 0); }
  if (d.handskar) for (let i = 0; i < 2; i++) {
    box(g, 0.1, 0.24, 0.02, mat('#f4f1e8'), -0.48 + i * 0.24, -0.16, 0.08, 0, 0, 0.08);
    box(g, 0.1, 0.22, 0.02, mat('#ece6d8'), -0.44 + i * 0.24, -0.15, 0.1, 0, 0, -0.1);
  }
  return { grupp: g, kollision: false };
}

/** Urmakarbänk med lupp, verktyg och en liten lampa. */
function arbetsbank(d, ctx) {
  const g = new THREE.Group();
  const W = d.bredd || 1.4;
  const tra = mat(TRA);
  box(g, W, 0.06, 0.6, tra, 0, 0.9, 0);
  box(g, W, 0.86, 0.04, mat(MORKTRA), 0, 0.45, -0.28);
  for (const sx of [-1, 1]) box(g, 0.05, 0.9, 0.56, tra, sx * (W / 2 - 0.03), 0.45, 0);
  for (let i = 0; i < 4; i++) { box(g, 0.32, 0.1, 0.02, mat(MORKTRA), -W / 2 + 0.25 + i * 0.3, 0.8, 0.3); sph(g, 0.012, massing(), -W / 2 + 0.25 + i * 0.3, 0.8, 0.315, 6); }
  for (let i = 0; i < 7; i++) { const v = box(g, 0.12, 0.008, 0.012, mat('#9a9a96'), -0.4 + i * 0.07, 0.935, 0.12); v.rotation.y = i * 0.3; }
  const lupp = cyl(g, 0.025, 0.03, 0.04, mat('#1a1a1a'), 0.2, 0.95, 0.05, 10); void lupp;
  const urverk = cyl(g, 0.06, 0.06, 0.02, massing(), 0.0, 0.94, -0.05, 16); void urverk;
  // Lampa
  cyl(g, 0.012, 0.012, 0.4, mat(JARN), 0.5, 1.13, -0.15, 6);
  cyl(g, 0.02, 0.1, 0.08, mat('#2a3a2a'), 0.5, 1.33, -0.05, 12);
  sph(g, 0.03, flamma(), 0.5, 1.29, -0.05, 6);
  if (d.ljus !== false) ctx.ljus(g, new THREE.Vector3(0.5, 1.2, 0.05), '#ffc070', d.styrka ?? 1.8, 4, true);
  return { grupp: g };
}

/** Hylla med små ur på väggen. */
function urhylla(d) {
  const g = new THREE.Group();
  const W = d.bredd || 1.4;
  const tra = mat(TRA);
  for (const y of [1.2, 1.65]) {
    box(g, W, 0.03, 0.22, tra, 0, y, 0.11);
    for (let i = 0; i < 5; i++) {
      const x = -W / 2 + 0.16 + i * (W - 0.3) / 4;
      box(g, 0.16, 0.2, 0.1, mat(i % 2 ? '#6a3a1a' : '#3a2412'), x, y + 0.115, 0.1);
      plan(g, 0.1, 0.1, mat('#ffffff', { map: T.urtavlaTid((i * 3 + 10) % 12, (i * 17 + (y > 1.5 ? 5 : 40)) % 60) }), x, y + 0.13, 0.152);
    }
  }
  return { grupp: g, kollision: false };
}

/** Glasmonter på ben. tom: bara ett tomt stativ på sammetsbädden. */
function monter(d) {
  const g = new THREE.Group();
  const W = d.bredd || 1.1, D = d.djup || 0.55;
  const tra = mat(MORKTRA);
  box(g, W, 0.08, D, tra, 0, 0.82, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.05, 0.82, 0.05, tra, sx * (W / 2 - 0.04), 0.41, sz * (D / 2 - 0.04));
  box(g, W - 0.06, 0.02, D - 0.06, mat('#5a1a22'), 0, 0.87, 0);
  box(g, W, 0.36, D, glas(), 0, 1.06, 0);
  for (const sx of [-1, 1]) box(g, 0.03, 0.36, 0.03, massing(), sx * W / 2, 1.06, D / 2);
  box(g, W, 0.03, 0.03, massing(), 0, 1.24, D / 2);
  box(g, 0.06, 0.06, 0.012, massing(), 0, 0.82, D / 2 + 0.006);
  // Stativ för kronometern
  cyl(g, 0.07, 0.09, 0.03, massing(), 0, 0.895, 0, 12);
  box(g, 0.02, 0.1, 0.02, massing(), 0, 0.95, -0.03);
  if (!d.tom) { const k = cyl(g, 0.07, 0.07, 0.03, massing(), 0, 0.98, 0, 16); k.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 4; i++) { const u = cyl(g, 0.035, 0.035, 0.012, mat('#d8c890'), -W / 2 + 0.15 + i * 0.12 + (i > 1 ? 0.45 : 0), 0.89, 0.08, 12); void u; }
  return { grupp: g, haloPos: new THREE.Vector3(0, 1.0, 0) };
}

/** Järnspis med rör, försänkt eldstad, glöd och kopparkanna. */
function vedspis(d, ctx) {
  const g = new THREE.Group();
  const j = mat('#1d1e21', { glans: 0.62, metall: 0.45 });
  const hall = mat('#2f3034', { glans: 0.56, metall: 0.42 });
  const koppar = mat('#9e6438', { glans: 0.30, metall: 0.72 });
  box(g, 0.9, 0.75, 0.58, j, 0, 0.375, -0.01);
  box(g, 0.94, 0.04, 0.64, hall, 0, 0.77, 0);
  // Kokplattor med gjutjärnsringar
  for (const x of [-0.2, 0.2]) {
    cyl(g, 0.135, 0.135, 0.012, mat('#25262a', { glans: 0.6, metall: 0.45 }), x, 0.795, 0, 16);
    cyl(g, 0.08, 0.08, 0.016, mat('#1b1c1f', { glans: 0.62, metall: 0.45 }), x, 0.797, 0, 14);
  }
  // Försänkt eldstad med varm glödbädd bakom svarta gjutjärnsgaller
  box(g, 0.34, 0.24, 0.03, hall, -0.15, 0.40, 0.285);
  box(g, 0.28, 0.18, 0.02, mat('#100a08'), -0.15, 0.40, 0.292);
  box(g, 0.24, 0.055, 0.016, mat('#ff7422', { emissive: '#b83c08' }), -0.15, 0.335, 0.298);
  box(g, 0.20, 0.04, 0.012, mat('#ffaa4a', { emissive: '#e06010' }), -0.15, 0.365, 0.299);
  for (let i = 0; i < 5; i++) box(g, 0.011, 0.18, 0.012, j, -0.25 + i * 0.05, 0.40, 0.308);
  // Lucka bredvid och mässingshandtag
  box(g, 0.28, 0.24, 0.016, hall, 0.22, 0.40, 0.29);
  cyl(g, 0.008, 0.008, 0.06, massing(), 0.12, 0.40, 0.31, 6);
  // Rökrör upp mot tak
  cyl(g, 0.068, 0.068, 1.65, j, 0.3, 1.62, -0.2, 12);
  if (d.kanna !== false) {
    // Kopparkanna med lock, knopp, pip och båghandtag
    cyl(g, 0.068, 0.098, 0.145, koppar, 0.2, 0.865, 0, 14);
    cyl(g, 0.058, 0.068, 0.025, koppar, 0.2, 0.945, 0, 12);
    sph(g, 0.014, mat('#241a12'), 0.2, 0.968, 0, 8);
    const pip = cyl(g, 0.012, 0.020, 0.11, koppar, 0.105, 0.895, 0, 8);
    pip.rotation.z = 0.85;
    const htag = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.007, 6, 14, Math.PI), mat('#241c16'));
    htag.position.set(0.2, 0.935, 0);
    g.add(htag);
  }
  ctx.ljus(g, new THREE.Vector3(-0.15, 0.5, 0.7), '#ff8a3a', d.styrka ?? 1.4, 4, true);
  return { grupp: g };
}

function eldstad(d, ctx) {
  const g = new THREE.Group();
  const m = mat(MARMOR);
  box(g, 1.7, 0.08, 0.45, m, 0, 1.12, 0.22);
  box(g, 0.3, 1.08, 0.36, m, -0.7, 0.54, 0.18); box(g, 0.3, 1.08, 0.36, m, 0.7, 0.54, 0.18);
  box(g, 1.1, 0.3, 0.36, m, 0, 0.93, 0.18);
  box(g, 1.1, 0.78, 0.3, mat('#140b05'), 0, 0.39, 0.12);
  box(g, 1.8, 0.04, 0.6, mat('#7c6e5c'), 0, 0.02, 0.3);
  for (let i = 0; i < 3; i++) { const k = cyl(g, 0.04, 0.04, 0.5, mat('#3a2412'), -0.15 + i * 0.12, 0.08, 0.15, 6); k.rotation.z = Math.PI / 2; k.rotation.y = i * 0.4; }
  box(g, 0.6, 0.06, 0.2, mat('#ff7a2a', { emissive: '#c43f0a' }), 0, 0.05, 0.15);
  ctx.ljus(g, new THREE.Vector3(0, 0.5, 0.6), '#ff8a3a', d.styrka ?? 2.2, 6, true);
  return { grupp: g };
}

Object.assign(prefabs, { matta, bord, byra, sang, bokhylla, stol, stolModern, fatolj, langbord, skank, hylla, pulpet, koj, sittbank, bardisk, nyckelskap, krokar, arbetsbank, urhylla, monter, vedspis, eldstad });
