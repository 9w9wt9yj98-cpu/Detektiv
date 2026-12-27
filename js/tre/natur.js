// Naturen i den verkliga stilen: himmel, vatten, gräs, blommor, träd och buskar för utomhusrum och verandor.
// Himlen är ett fotograferat panorama (texturer/himmel_kvall.webp, halva varvet; andra halvan är spegelvänd med solen i
// skarven). Träden ligger i modeller/natur_*.glb. Källor i texturer/KALLOR.md och modeller/KALLOR.md.
import * as THREE from '../../vendor/three/three.module.min.js';
import { laddaModell } from './modeller.js';
import { INGEN_TRAFF } from './hjalp.js';
import { tid } from './lov.js';

const R = 48;
const laddare = new THREE.TextureLoader();
const cache = new Map();
const tex = (fil, farg) => {
  if (!cache.has(fil)) {
    const p = laddare.loadAsync(fil).then((t) => { if (farg) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; });
    p.catch(() => cache.delete(fil)); cache.set(fil, p);
  }
  return cache.get(fil);
};
const slump = (fro) => { let s = fro * 9301 + 49297; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

/** Himmelsvalv med solen i riktningen `sol`. */
async function himmel(grupp, sol, y) {
  const t = await tex('texturer/himmel_kvall.webp', true);
  t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1);
  const m = new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false });
  m.color.setScalar(1.35);
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat lj = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b));\ndiffuseColor.rgb *= 1.0 + 3.5 * smoothstep(0.80, 1.35, lj);'); };
  const kupa = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 28, 0, Math.PI * 2, 0, Math.PI * 0.6), m);
  kupa.position.y = y; kupa.rotation.y = Math.atan2(-sol.z, sol.x); kupa.renderOrder = -10; kupa.frustumCulled = false;
  kupa.raycast = INGEN_TRAFF; kupa.userData.ejSkugga = true;
  grupp.add(kupa);
}

/** Vattenyta med krusningar som rör sig. */
async function vatten(grupp, y, { z0 = null, vag = 0.5 } = {}) {
  const n = await tex('texturer/vagor_nor.webp');
  n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(16, 16);
  const m = new THREE.MeshStandardMaterial({ color: '#0f2a33', roughness: 0.07, metalness: 0, normalMap: n, fog: false });
  m.normalScale.set(vag, vag);
  const djup = z0 === null ? 2 * R : R + z0;
  const v = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, djup), m);
  v.rotation.x = -Math.PI / 2; v.position.set(0, y, z0 === null ? 0 : z0 - djup / 2);
  v.raycast = INGEN_TRAFF; v.userData.ejSkugga = true; v.receiveShadow = false; grupp.add(v);
  return (t) => { n.offset.set(t * 0.006, t * 0.011); };
}

/** Gräsmark med fotograferad yta och svaga skiftningar. */
async function mark(grupp, y, { z0 = null, farg = '#ffffff' } = {}) {
  const t = await tex('texturer/gras_diff.webp', true);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1);
  const djup = z0 === null ? 2 * R : R - z0, geo = new THREE.PlaneGeometry(2 * R, djup, 48, 48);
  const p = geo.attributes.position, uv = geo.attributes.uv, f = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getY(i);
    uv.setXY(i, x / 2.6, z / 2.6);
    const v = 0.5 + 0.5 * Math.sin(x * 0.31 + Math.sin(z * 0.23) * 2) * Math.cos(z * 0.37 + Math.sin(x * 0.17) * 2);
    f.set([1.45 + v * 0.55, 1.95 + v * 0.35, 1.2 + v * 0.25], i * 3);
    if (z0 !== null) p.setZ(i, -0.7 * (Math.max(0, (p.getY(i) - djup / 2 + 2.5) / 2.5) ** 2) + 0.03 * Math.sin(x * 1.7) * Math.sin(z * 1.3)); // strandkant
  }
  geo.setAttribute('color', new THREE.BufferAttribute(f, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, color: farg, vertexColors: true, roughness: 1 }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, y, z0 === null ? 0 : z0 + djup / 2);
  m.raycast = INGEN_TRAFF; m.receiveShadow = true; grupp.add(m);
}

/** Grusgångar med ojämn kant mot gräset. grus: [[x, z, bredd, djup], …] */
async function grusgangar(grupp, grus) {
  if (!grus.length) return;
  const [d, n] = await Promise.all([tex('texturer/grus_diff.webp', true), tex('texturer/grus_nor.webp')]);
  for (const t of [d, n]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ map: d, normalMap: n, roughness: 0.95, color: '#fff4e2' });
  for (const [x, z, w, dj] of grus) {
    const nx = Math.ceil(w / 0.25), nz = Math.ceil(dj / 0.25), geo = new THREE.PlaneGeometry(w, dj, nx, nz), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      let px = p.getX(i), pz = p.getY(i); const wx = px + x, wz = -pz + z;
      if (Math.abs(Math.abs(px) - w / 2) < 0.01) px += 0.07 * Math.sin(wz * 5.1) + 0.05 * Math.sin(wz * 11.7);
      if (Math.abs(Math.abs(pz) - dj / 2) < 0.01) pz += 0.07 * Math.sin(wx * 4.7) + 0.05 * Math.sin(wx * 12.3);
      p.setXYZ(i, px, pz, 0); uv.setXY(i, wx / 1.6, wz / 1.6);
    }
    const g = new THREE.Mesh(geo, m); g.rotation.x = -Math.PI / 2; g.position.set(x, 0.006, z); g.receiveShadow = true; g.raycast = INGEN_TRAFF; grupp.add(g);
  }
}

/** Klär midsommarstången, tvärslån och kransarna med löv (samma mått som i foremal/ute.js). */
async function lovaStang(grupp, def) {
  const org = await laddaModell('modeller/natur_buske.glb'); let bladMat = null;
  org.traverse((o) => { if (o.isMesh && o.material.name === 'blad') bladMat = o.material; });
  if (!bladMat) return;
  const r = slump(71), H = def.hojd || 6, [x0, y0, z0] = def.pos, vr = ((def.rot || 0) * Math.PI) / 180, pos = [], nor = [], uv = [], farg = [], idx = [];
  const lagg = (px, py, pz, ux, uy, uz, s) => { // ett blad-kort som pekar i riktningen u
    const u = new THREE.Vector3(ux, uy, uz).normalize(), v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).cross(u).normalize(), k = pos.length / 3, l = 0.75 + r() * 0.4;
    for (const [a, b] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]) { pos.push(px + v.x * a * s + u.x * b * s, py + v.y * a * s + u.y * b * s, pz + v.z * a * s + u.z * b * s); nor.push(u.x, u.y * 0.5 + 0.4, u.z); uv.push(a + 0.5, 1 - b); farg.push(l, l, l); }
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  for (let i = 0; i < 520; i++) { const a = r() * 6.283, y = 0.35 + r() * (H - 0.45); lagg(Math.cos(a) * 0.09, y, Math.sin(a) * 0.09, Math.cos(a), -0.5 + r() * 1.2, Math.sin(a), 0.2 + r() * 0.12); }
  for (let i = 0; i < 130; i++) { const a = r() * 6.283; lagg((r() - 0.5) * 2.6, H * 0.72 + Math.cos(a) * 0.08, Math.sin(a) * 0.08, r() - 0.5, Math.cos(a), Math.sin(a), 0.2 + r() * 0.08); }
  for (const sx of [-1, 1]) for (let i = 0; i < 150; i++) { const a = r() * 6.283, b = r() * 6.283, c = Math.cos(b); lagg(sx * 1.05 + Math.cos(a) * (0.55 + c * 0.07), H * 0.72 - 0.6 + Math.sin(a) * (0.55 + c * 0.07), Math.sin(b) * 0.07, Math.cos(a) * c - Math.sin(a) * 0.6, Math.sin(a) * c + Math.cos(a) * 0.6, Math.sin(b), 0.15 + r() * 0.07); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(farg, 3)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, bladMat); m.position.set(x0, y0 || 0, z0); m.rotation.y = vr; m.castShadow = true; m.receiveShadow = true; m.raycast = INGEN_TRAFF; grupp.add(m);
}

/** En tuva: smala, böjda strån med mörk fot och ljus spets. */
function tuvaGeo(stran, r) {
  const pos = [], nor = [], farg = [], idx = [];
  for (let i = 0; i < stran; i++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 0.09, x = Math.cos(a) * d, z = Math.sin(a) * d, b = r() * 6.283, w = 0.0035 + r() * 0.003;
    const h = 0.55 + r() * 0.45, lut = 0.10 + r() * 0.3, dx = Math.cos(b), dz = Math.sin(b), k = pos.length / 3;
    for (const [t, br] of [[0, 1], [0.55, 0.8], [1, 0]]) for (const s of br ? [-1, 1] : [0]) {
      pos.push(x + dx * lut * t * t * 0.6 - dz * s * w * br, h * t, z + dz * lut * t * t * 0.6 + dx * s * w * br);
      nor.push(dx * 0.25, 1, dz * 0.25);
      const l = 0.35 + 0.75 * t; farg.push(l * (0.85 + 0.3 * t), l, l * 0.75);
    }
    idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(farg, 3)); g.setIndex(idx);
  return g;
}
function gras(grupp, punkter, { stran = 9, mobil = false } = {}) {
  if (!punkter.length) return;
  const r = slump(17), m = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, side: THREE.DoubleSide, roughness: 0.85 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTid = tid;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTid;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat vf = instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 1.3;\ntransformed.x += sin(uTid * 1.5 + vf) * position.y * position.y * 0.12;');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);\nnonPerturbedNormal = normal;');
  };
  const im = new THREE.InstancedMesh(tuvaGeo(mobil ? Math.ceil(stran * 0.7) : stran, r), m, punkter.length);
  const o = new THREE.Object3D(), c = new THREE.Color();
  punkter.forEach(([x, y, z, h, torr = 0], i) => {
    o.position.set(x, y, z); o.rotation.y = r() * 6.28; o.scale.set(0.9 + r() * 0.5, h, 0.9 + r() * 0.5); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    c.setHSL(0.235 - torr * 0.09 - r() * 0.035, 0.42 + r() * 0.12, 0.20 + r() * 0.08 + torr * 0.08); im.setColorAt(i, c);
  });
  im.raycast = INGEN_TRAFF; im.receiveShadow = true; im.castShadow = false; im.userData.ejSkugga = true; im.frustumCulled = false;
  grupp.add(im);
}
/** Ängsblommor: prästkragar, smörblommor och blåklockor. */
function blommor(grupp, punkter) {
  if (!punkter.length) return;
  const r = slump(5), g = new THREE.CircleGeometry(0.016, 7); g.rotateX(-1.2);
  const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), punkter.length);
  const o = new THREE.Object3D(), c = new THREE.Color(), F = ['#f4f1e6', '#f4f1e6', '#e8c52a', '#7d7fc4', '#d892b0'];
  punkter.forEach(([x, y, z, h], i) => { o.position.set(x, y + h, z); o.rotation.set((r() - 0.5) * 0.6, r() * 6.28, 0); o.scale.setScalar(0.7 + r() * 0.7); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(F[Math.floor(r() * F.length)])); });
  im.raycast = INGEN_TRAFF; im.userData.ejSkugga = true; im.frustumCulled = false; grupp.add(im);
}

/** Många likadana träd eller buskar i ett ritanrop per material. platser: [x, y, z, skala, vridning]. */
async function dunge(grupp, fil, platser, { skugga = true } = {}) {
  if (!platser.length) return;
  const org = await laddaModell(fil);
  org.updateMatrixWorld(true);
  const o = new THREE.Object3D(), m4 = new THREE.Matrix4();
  org.traverse((me) => {
    if (!me.isMesh) return;
    const im = new THREE.InstancedMesh(me.geometry, me.material, platser.length);
    platser.forEach(([x, y, z, s, v = 0], i) => { o.position.set(x, y, z); o.rotation.set(0, v, 0); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, m4.multiplyMatrices(o.matrix, me.matrixWorld)); });
    im.raycast = INGEN_TRAFF; im.castShadow = skugga; im.userData.ejSkugga = !skugga; im.receiveShadow = true; im.frustumCulled = false; grupp.add(im);
  });
}

/**
 * Bygger omgivningen. typ: 'gard' (gräsmatta runt om), 'veranda' (trädgård ned mot en fjärd) eller 'hav' (öppet vatten runt ett däck).
 * undvik: [{ x, z, r }] eller [{ x0, x1, z0, z1 }] där inget gräs får växa (föremål, grusgångar). Returnerar en uppdaterare.
 */
export async function byggNatur(scen, { typ, W, D, sol, undvik = [], grus = [], stang = null, mobil = false, aktiv = () => true }) {
  const g = new THREE.Group(), r = slump(23), uppd = [(t) => { tid.value = t; }];
  const fri = (x, z) => !undvik.some((u) => (u.r ? Math.hypot(x - u.x, z - u.z) < u.r : x > u.x0 && x < u.x1 && z > u.z0 && z < u.z1));
  if (typ === 'hav') {
    await himmel(g, sol, -2.6);
    uppd.push(await vatten(g, -4.6, { vag: 0.22 }));
  } else if (typ === 'veranda') {
    const y = -0.4, strand = -D / 2 - 10;
    await himmel(g, sol, -0.1);
    uppd.push(await vatten(g, y - 0.45, { z0: strand + 1.8 }));
    await mark(g, y, { z0: strand });
    const p = [], b = [];
    for (let i = 0; i < (mobil ? 2600 : 5200); i++) {
      const x = (r() - 0.5) * 30, z = -D / 2 - 0.3 - r() * 9.4;
      const kant = Math.min(1, Math.max(0, (-z - D / 2 - 6) / 3.4));
      p.push([x, y - 0.02, z, 0.09 + kant * (0.25 + r() * 0.35) + r() * 0.05, kant * r()]); if (r() < 0.04) b.push([x, y, z, 0.12 + r() * 0.08]);
    }
    for (let i = 0; i < (mobil ? 500 : 1100); i++) { const s = r() < 0.5 ? -1 : 1; p.push([s * (W / 2 + 0.4 + r() * 8), y - 0.02, (r() - 0.6) * D * 1.4, 0.1 + r() * 0.06, 0]); }
    gras(g, p, { mobil }); blommor(g, b);
    const z = -D / 2;
    await dunge(g, 'modeller/natur_buske.glb', [[-6.2, y, z - 1.3, 0.95, 0], [-4.4, y, z - 1.7, 0.75, 1.6], [4.6, y, z - 1.5, 0.85, 2.6], [6.4, y, z - 1.2, 1.0, 4.1], [-W / 2 - 1.7, y, -0.4, 0.9, 5], [W / 2 + 1.8, y, 0.8, 0.95, 3.3], [-8.6, y, z - 3.4, 1.15, 2.1], [8.8, y, z - 3.8, 1.2, 0.7]]);
    await dunge(g, 'modeller/natur_bjork_a.glb', [[-7.4, y, z - 6.2, 1.05, 0.4], [9.8, y, z - 5.0, 1.15, 2.2], [-12.5, y, z - 3.5, 1.2, 4]]);
    await dunge(g, 'modeller/natur_bjork_b.glb', [[-10.2, y, z - 7.4, 1.1, 1.1], [7.2, y, z - 7.6, 0.95, 5]]);
    if (!mobil) await dunge(g, 'modeller/natur_ek.glb', [[13.5, y, z - 1.5, 1.35, 1], [-15, y, 1, 1.4, 3]]);
  } else {
    await himmel(g, sol, 0.7);
    await mark(g, 0);
    await grusgangar(g, grus);
    if (stang) await lovaStang(g, stang);
    const p = [], b = [], hW = W / 2, hD = D / 2;
    for (let i = 0; i < (mobil ? 5200 : 11000); i++) {
      const x = (r() - 0.5) * (W + 14), z = (r() - 0.5) * (D + 14);
      const ut = Math.max(Math.abs(x) - hW, Math.abs(z) - hD);
      if (!fri(x, z)) continue;
      const hog = ut > -0.25 ? Math.min(1, (ut + 0.25) * 1.2) : 0;
      p.push([x, -0.015, z, 0.055 + r() * 0.045 + hog * (0.2 + r() * 0.3), hog * r() * 0.7]); if (r() < (hog ? 0.09 : 0.012)) b.push([x, 0, z, hog ? 0.25 + r() * 0.15 : 0.07]);
    }
    gras(g, p, { mobil }); blommor(g, b);
    const ring = (n, r0, r1, fas) => Array.from({ length: n }, (_, i) => { const v = ((i + r() * 0.7) / n) * 6.283 + fas, d = r0 + r() * (r1 - r0); return [Math.cos(v) * d, 0, Math.sin(v) * d, 0.95 + r() * 0.5, r() * 6]; });
    await dunge(g, 'modeller/natur_gran.glb', ring(mobil ? 7 : 12, 19, 30, 0.2), { skugga: false });
    await dunge(g, 'modeller/natur_bjork_b.glb', ring(mobil ? 5 : 8, 16, 24, 1.1), { skugga: false });
    await dunge(g, 'modeller/natur_ek.glb', ring(mobil ? 3 : 5, 18, 26, 0.7), { skugga: false });
    await dunge(g, 'modeller/natur_buske.glb', ring(mobil ? 7 : 12, 12.5, 17, 0.5), { skugga: false });
  }
  if (!aktiv()) return null;
  scen.add(g);
  return (t) => { for (const f of uppd) f(t); };
}
