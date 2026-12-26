// Lampor och ljuskällor. Föremål med eget ljus använder ctx.ljus(...).
// Konventioner: se foremal/grund.js.
import * as THREE from '../../../vendor/three/three.module.min.js';
import { prefabs, mat, box, cyl, sph, massing, glas, flamma } from './grund.js';
import * as T from '../texturer.js';

function laga(g, x, y, z, r = 0.014, gloriaStorlek = 0.16) {
  const f = sph(g, r, flamma(), x, y, z, 8);
  f.scale.set(0.65, 1.6, 0.65);
  f.renderOrder = 1;
  f.userData.flamma = true;
  f.userData.basScale = [0.65, 1.6, 0.65];
  const s = new THREE.Sprite(new THREE.SpriteMaterial({
    map: T.ljusgloria(), transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  s.scale.setScalar(gloriaStorlek);
  s.position.set(x, y + r * 0.4, z);
  s.userData.ejSkugga = true;
  s.userData.gloria = true;
  s.userData.basSkala = gloriaStorlek;
  s.userData.basOp = 0.36;
  s.raycast = () => {};
  g.add(s);
}

function oljelampa(d, ctx) {
  const g = new THREE.Group();
  cyl(g, 0.07, 0.09, 0.06, massing(), 0, 0.03, 0, 12);
  cyl(g, 0.08, 0.05, 0.12, massing(), 0, 0.12, 0, 12);
  cyl(g, 0.03, 0.05, 0.22, glas(), 0, 0.3, 0, 12);
  laga(g, 0, 0.265, 0, 0.018, 0.20);
  if (d.ljus) ctx.ljus(g, new THREE.Vector3(0, 0.35, 0), '#ffb768', d.styrka ?? 2.4, 7);
  return { grupp: g, kollision: false };
}

function ljusstake(d, ctx, foralder, pos) {
  const g = new THREE.Group();
  const mM = massing();
  cyl(g, 0.052, 0.088, 0.022, mM, 0, 0.011, 0, 14);
  cyl(g, 0.022, 0.036, 0.028, mM, 0, 0.034, 0, 12);
  cyl(g, 0.013, 0.016, 0.26, mM, 0, 0.175, 0, 10);
  // Mjuka svängda armar
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.007, 6, 12, Math.PI), mM);
    arm.position.set(sx * 0.072, 0.305, 0);
    arm.rotation.z = Math.PI;
    g.add(arm);
  }
  const vax = mat('#f4ecdc', { glans: 0.78 });
  for (const x of [-0.144, 0, 0.144]) {
    const basY = x === 0 ? 0.315 : 0.305;
    cyl(g, 0.026, 0.014, 0.016, mM, x, basY, 0, 10);
    const lh = x === 0 ? 0.18 : 0.15;
    cyl(g, 0.011, 0.013, lh, vax, x, basY + 0.008 + lh / 2, 0, 8);
    laga(g, x, basY + lh + 0.028, 0, 0.011, 0.13);
  }
  if (d.ljus) ctx.ljus(g, new THREE.Vector3(0, 0.6, 0), '#ffc27a', d.styrka ?? 1.6, 5, true);
  if (foralder) { g.position.copy(pos); foralder.add(g); }
  return { grupp: g, kollision: false };
}

function ljuskrona(d, ctx) {
  const g = new THREE.Group();
  cyl(g, 0.01, 0.01, 0.6, massing(), 0, -0.3, 0, 6);
  cyl(g, 0.35, 0.1, 0.08, massing(), 0, -0.65, 0, 14);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    cyl(g, 0.012, 0.014, 0.12, mat('#f4ecdc', { glans: 0.78 }), Math.sin(a) * 0.35, -0.55, Math.cos(a) * 0.35, 6);
    laga(g, Math.sin(a) * 0.35, -0.47, Math.cos(a) * 0.35, 0.012, 0.14);
  }
  ctx.ljus(g, new THREE.Vector3(0, -0.6, 0), '#ffc983', d.styrka ?? 2.2, 9, true);
  return { grupp: g, kollision: false };
}

function vagglampa(d, ctx) {
  const g = new THREE.Group();
  box(g, 0.06, 0.12, 0.04, massing(), 0, 0, 0.02);
  cyl(g, 0.012, 0.012, 0.12, massing(), 0, 0.02, 0.08, 6).rotation.x = Math.PI / 2;
  cyl(g, 0.05, 0.07, 0.1, mat('#f6e6c0', { emissive: '#a07a30', transparent: true, opacity: 0.9 }), 0, 0.06, 0.15, 10);
  if (d.ljus !== false) {
    const gloria = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.72),
      new THREE.MeshBasicMaterial({ map: T.ljusgloria(), transparent: true, opacity: 0.24, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    gloria.position.set(0, 0.06, 0.008);
    gloria.userData.ejSkugga = true;
    gloria.userData.gloria = true;
    gloria.userData.behall = true;
    gloria.userData.basOp = 0.24;
    gloria.raycast = () => {};
    g.add(gloria);
    ctx.ljus(g, new THREE.Vector3(0, 0.05, 0.3), d.farg || '#ffcf8a', d.styrka ?? 1.3, d.rackvidd ?? 5, !!d.flimrar);
  }
  return { grupp: g, kollision: false };
}

/** Gaslykta på stolpe. */
function gaslykta(d, ctx) {
  const g = new THREE.Group();
  const j = mat('#1e2226');
  cyl(g, 0.06, 0.09, 0.3, j, 0, 0.15, 0, 8);
  cyl(g, 0.035, 0.045, 2.6, j, 0, 1.6, 0, 8);
  box(g, 0.3, 0.04, 0.3, j, 0, 2.95, 0);
  box(g, 0.24, 0.32, 0.24, mat('#ffe6a8', { emissive: '#d89a3a', transparent: true, opacity: 0.92 }), 0, 3.12, 0);
  cyl(g, 0.02, 0.2, 0.12, j, 0, 3.34, 0, 4);
  ctx.ljus(g, new THREE.Vector3(0, 3.0, 0), '#ffc27a', d.styrka ?? 3.2, d.rackvidd ?? 9, true);
  return { grupp: g };
}

/** Fyrlins med fotogenlåga: glasringar runt en ljuskälla. */
function lins(d, ctx) {
  const g = new THREE.Group();
  cyl(g, 0.35, 0.45, 0.8, mat('#3a3a36'), 0, 0.4, 0, 12);
  const glasM = mat('#e8f0e8', { transparent: true, opacity: 0.45, emissive: '#5a5030' });
  for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.42 - Math.abs(i - 3) * 0.05, 0.035, 6, 20), glasM); t.rotation.x = Math.PI / 2; t.position.y = 0.95 + i * 0.12; g.add(t); }
  cyl(g, 0.38, 0.38, 0.85, mat('#fff4d0', { transparent: true, opacity: 0.25, emissive: '#806a30' }), 0, 1.32, 0, 16);
  sph(g, 0.09, flamma(), 0, 1.32, 0, 8);
  cyl(g, 0.3, 0.3, 0.04, massing(), 0, 1.78, 0, 16);
  if (d.ljus !== false) ctx.ljus(g, new THREE.Vector3(0, 1.4, 0), '#ffdc8a', d.styrka ?? 3.5, 8, true);
  return { grupp: g };
}

Object.assign(prefabs, { oljelampa, ljusstake, ljuskrona, vagglampa, gaslykta, lins });
