// Dörrar, fönster, trappor och andra delar av själva byggnaden.
// Konventioner: se foremal/grund.js.
import * as THREE from '../../../vendor/three/three.module.min.js';
import * as T from '../texturer.js';
import { VERKLIG } from '../stil.js';
import { fyllningGeo, foderGeo } from './snickeri.js';
import { DELADE, tramat, mat, box, cyl, sph, plan, massing, glas, prefabs, MORKTRA, MAHOGNY, VIT, JARN } from './grund.js';

function gardinDraperi(g, x, yMitt, z, bredd, hojd, m, antal = 4) {
  const n = Math.max(2, antal);
  const segX = Math.max(12, n * 5);
  const geo = new THREE.PlaneGeometry(bredd, hojd, segX, 6);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i), py = pos.getY(i);
    const u = (px / bredd) + 0.5;
    const v = 0.5 - (py / hojd); // 0 vid stång, 1 vid golv
    const veckDjup = 0.020 + v * 0.008;
    const dz = Math.sin(u * Math.PI * n * 2) * veckDjup + Math.sin(v * Math.PI) * 0.008;
    pos.setZ(i, dz);
  }
  geo.computeVertexNormals();
  const tygMat = mat('#ffffff', { map: T.tyg('#' + m.color.getHexString()), glans: 0.95, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, tygMat);
  mesh.position.set(x, yMitt, z);
  g.add(mesh);
  return mesh;
}

function dorr(d) {
  const g = new THREE.Group();
  const farg = d.farg || '#4a2c16';
  const m = tramat(farg, 0.5);
  const spegelFarg = '#' + new THREE.Color(farg).multiplyScalar(0.76).getHexString();
  const spegelM = tramat(spegelFarg, 0.55);
  const listM = mat('#' + new THREE.Color(farg).multiplyScalar(0.55).getHexString(), { glans: 0.58 });
  const karmM = tramat(MORKTRA, 0.5);
  box(g, 1.2, 0.1, 0.12, karmM, 0, 2.29, 0.03);
  box(g, 0.1, 2.34, 0.12, karmM, -0.55, 1.17, 0.03);
  box(g, 0.1, 2.34, 0.12, karmM, 0.55, 1.17, 0.03);
  if (VERKLIG) { const f = new THREE.Mesh(foderGeo(1.0, 2.24), karmM); f.position.z = 0.09; g.add(f); }
  let blad = null;
  if (!d.utanBlad) {
    blad = new THREE.Group(); blad.position.set(-0.51, 0, 0.03); g.add(blad);
    box(blad, 1.02, 2.25, 0.06, m, 0.51, 1.125, 0);
    const mM = massing(), halM = mat('#111');
    // Två mässingsgångjärn på gångjärnssidan
    for (const gy of [0.42, 1.82]) cyl(blad, 0.011, 0.011, 0.09, mM, 0.01, gy, 0.032, 8);
    for (const s of [1, -1]) {
      // Fasade spegelramar och innerfält på båda sidor
      for (const [y, sh] of [[0.52, 0.68], [1.58, 0.80]]) {
        if (VERKLIG) {
          const f = new THREE.Mesh(fyllningGeo(0.74, sh + 0.02), m); f.position.set(0.51, y, s * 0.03);
          if (s < 0) f.rotation.y = Math.PI;
          blad.add(f); continue;
        }
        box(blad, 0.72, sh, 0.014, listM, 0.51, y, s * 0.031);
        box(blad, 0.62, sh - 0.1, 0.016, spegelM, 0.51, y, s * 0.035);
      }
      // Långskylt, nyckelhål och L-format mässingshandtag (rosett + hals + tryckarm)
      box(blad, 0.052, 0.21, 0.01, mM, 0.89, 1.01, s * 0.036);
      cyl(blad, 0.016, 0.016, 0.014, mM, 0.89, 1.055, s * 0.044, 10).rotation.x = Math.PI / 2;
      cyl(blad, 0.0085, 0.0085, 0.048, mM, 0.89, 1.055, s * 0.068, 8).rotation.x = Math.PI / 2;
      const arm = cyl(blad, 0.01, 0.008, 0.115, mM, 0.838, 1.055, s * 0.088, 8);
      arm.rotation.z = Math.PI / 2;
      box(blad, 0.014, 0.038, 0.008, halM, 0.89, 0.945, s * 0.042);
    }
    if (d.oppen) blad.rotation.y = -(d.oppen === true ? 0.9 : d.oppen);
  }
  if (d.morker && !d.genomgang) plan(g, 1.02, 2.25, mat('#0e0904'), 0, 1.125, 0.005);
  return { grupp: g, blad, kollision: false, haloPos: new THREE.Vector3(0, 1.3, 0.12) };
}

function kallardorr(d, ctx) {
  // I ett hus är öppningen ett riktigt hål med en trappa bakom (byggKallarschakt i tre/hus.js), annars bara mörker.
  return prefabs.dorr({ ...d, oppen: 0.7, morker: !d.schakt, farg: '#3e2614' }, ctx);
}

function kupedorr(d) {
  const g = new THREE.Group();
  const farg = d.farg || MAHOGNY;
  const tra = tramat(farg, 0.45), ram = mat('#2a120a', { glans: 0.58 });
  const mM = massing();
  box(g, 0.95, 0.08, 0.1, ram, 0, 2.06, 0.03); box(g, 0.07, 2.06, 0.1, ram, -0.47, 1.03, 0.03); box(g, 0.07, 2.06, 0.1, ram, 0.47, 1.03, 0.03);
  // Övre skjutskena från vänster karm till öppet blads kant (sticker inte ut i luften)
  box(g, 1.42, 0.024, 0.026, mM, 0.24, 2.02, 0.068);
  let blad = null;
  if (!d.utanBlad) {
    blad = new THREE.Group(); blad.position.set(d.oppen ? 0.55 : 0, 0, 0.04); g.add(blad);
    box(blad, 0.86, 2.0, 0.05, tra, 0, 1.0, 0);
    const laderMat = mat('#ffffff', { map: T.lader('#5a3020'), glans: 0.74 });
    const listM = mat('#241008', { glans: 0.55 });
    for (const s of [1, -1]) {
      box(blad, 0.56, 0.56, 0.012, listM, 0, 1.45, s * 0.025);
      const spegel = plan(blad, 0.5, 0.5, laderMat, 0, 1.45, s * 0.032);
      if (s < 0) spegel.rotation.y = Math.PI;
      // Nedre träfyllning
      box(blad, 0.56, 0.62, 0.01, listM, 0, 0.56, s * 0.024);
      // Infällt skjuthandtag i mässing
      box(blad, 0.052, 0.16, 0.01, mM, 0.35, 1.0, s * 0.029);
      box(blad, 0.024, 0.1, 0.008, mat('#1e140e'), 0.35, 1.0, s * 0.033);
    }
    if (d.kedja) {
      const k = mat('#c9c2b0', { emissive: '#333' });
      const ogla = (x, y) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 4, 8), k); t.position.set(x, y, 0.08); blad.add(t); };
      box(blad, 0.08, 0.03, 0.02, mM, 0.3, 1.25, 0.05);
      if (d.kedja === 'hakad') for (let i = 0; i < 6; i++) ogla(0.32 + i * 0.03, 1.25 - (i % 2) * 0.01);
      else { for (let i = 0; i < 4; i++) ogla(0.3, 1.22 - i * 0.032); }
      box(g, 0.05, 0.08, 0.03, mM, 0.5, 1.25, 0.07);
    }
  }
  if ((d.morker || d.oppen) && !d.genomgang) plan(g, 0.86, 2.0, mat('#0d0805'), d.oppen ? -0.2 : 0, 1.0, 0.012);
  if (d.nummer) { plan(g, 0.16, 0.12, mat('#ffffff', { map: T.skylt(String(d.nummer), { bredd: 128, hojd: 96, grund: '#d8b26a', storlek: 60 }) }), 0, 2.2, 0.05); }
  return { grupp: g, blad, skjut: true, kollision: false, haloPos: new THREE.Vector3(0.2, 1.3, 0.2) };
}

function mellandorr(d) {
  const g = new THREE.Group();
  const tra = tramat(d.farg || '#55291a', 0.5);
  box(g, 0.7, 0.06, 0.08, mat('#2a120a'), 0, 1.93, 0.02);
  box(g, 0.62, 1.9, 0.05, tra, 0, 0.95, 0.03);
  for (const y of [0.5, 1.35]) box(g, 0.44, 0.6, 0.02, mat('#3e1c10'), 0, y, 0.06);
  // Regeln på den här sidan
  box(g, 0.05, 0.12, 0.03, massing(), 0.24, 1.05, 0.07);
  box(g, 0.16, 0.025, 0.025, massing(), d.regel === 'stangd' ? 0.3 : 0.18, 1.05, 0.09);
  box(g, 0.04, 0.06, 0.03, massing(), 0.36, 1.05, 0.07);
  return { grupp: g, kollision: false, haloPos: new THREE.Vector3(0.25, 1.1, 0.2) };
}

function fonster(d) {
  const g = new THREE.Group();
  const y0 = 0.9, W = 1.3, H = 1.7;
  plan(g, W, H, mat('#ffffff', { map: T.natt() }), 0, y0 + H / 2, 0.01);
  const ram = mat('#d9ccb0');
  box(g, W + 0.16, 0.1, 0.12, ram, 0, y0 + H + 0.05, 0.05);
  box(g, 0.08, H, 0.12, ram, -W / 2 - 0.04, y0 + H / 2, 0.05);
  box(g, 0.08, H, 0.12, ram, W / 2 + 0.04, y0 + H / 2, 0.05);
  // Fönsterbleck med orört lövskräp och damm (lov: false – rent bleck, t.ex. en vinternatt)
  box(g, W + 0.3, 0.05, 0.32, mat('#bfb39a'), 0, y0 - 0.02, 0.12);
  if (d.lov !== false) {
    const lov = mat('#6a4a22');
    const r = [0.1, -0.35, 0.42, -0.1, 0.25, -0.5, 0.55];
    r.forEach((x, i) => box(g, 0.07, 0.008, 0.05, lov, x, y0 + 0.01, 0.06 + (i % 3) * 0.07, 0, i, 0));
  }
  // Fönsterbågar: vänster stängd, höger öppen inåt
  const bage = (x, oppen) => {
    const p = new THREE.Group(); p.position.set(x, y0, 0.06); g.add(p);
    const sgn = x < 0 ? 1 : -1;
    box(p, 0.05, H, 0.05, ram, 0, H / 2, 0); box(p, 0.05, H, 0.05, ram, sgn * (W / 2 - 0.05), H / 2, 0);
    box(p, W / 2, 0.05, 0.05, ram, sgn * W / 4, 0.03, 0); box(p, W / 2, 0.05, 0.05, ram, sgn * W / 4, H - 0.03, 0);
    box(p, W / 2, 0.03, 0.03, ram, sgn * W / 4, H / 2, 0);
    plan(p, W / 2 - 0.06, H - 0.08, glas(), sgn * W / 4, H / 2, 0);
    if (oppen) p.rotation.y = sgn * -1.1;
  };
  bage(-W / 2, false); bage(W / 2, !!d.oppet);
  const gard = mat('#d4c7ae', { glans: 0.94 });
  const gV = gardinDraperi(g, -W / 2 - 0.24, 1.32, 0.145, 0.3, 2.48, gard, 5);
  const gH = gardinDraperi(g, W / 2 + 0.24, 1.32, 0.145, 0.3, 2.48, gard, 5);
  if (d.oppet) {
    gV.renderOrder = 1; gV.userData.gardinVind = -1;
    gH.renderOrder = 1; gH.userData.gardinVind = 1;
  }
  const stang = cyl(g, 0.016, 0.016, W + 0.92, massing(), 0, 2.58, 0.155, 8);
  stang.rotation.z = Math.PI / 2;
  for (const sx of [-1, 1]) sph(g, 0.028, massing(), sx * (W / 2 + 0.47), 2.58, 0.155, 8);
  return { grupp: g, kollision: false };
}

function tagfonster(d) {
  const g = new THREE.Group();
  const W = d.bredd || 0.9, H = d.hojd || 0.75, y0 = d.y0 ?? 1.0;
  plan(g, W, H, mat('#ffffff', { map: T.snostorm() }), 0, y0 + H / 2, 0.01);
  if (d.isig !== false) plan(g, W, H, mat('#ffffff', { map: T.frost(), transparent: true, opacity: 0.9 }), 0, y0 + H / 2, 0.02);
  const ram = mat(d.ram || '#3a1a0e');
  box(g, W + 0.12, 0.07, 0.08, ram, 0, y0 + H + 0.03, 0.03); box(g, W + 0.12, 0.07, 0.1, ram, 0, y0 - 0.03, 0.04);
  box(g, 0.06, H, 0.08, ram, -W / 2 - 0.03, y0 + H / 2, 0.03); box(g, 0.06, H, 0.08, ram, W / 2 + 0.03, y0 + H / 2, 0.03);
  box(g, W, 0.03, 0.04, ram, 0, y0 + H * 0.72, 0.03);
  if (d.isig !== false) box(g, W - 0.02, 0.025, 0.05, mat('#dfe8f0', { emissive: '#1c2430' }), 0, y0 + 0.012, 0.05);
  const gard = mat(d.gardin || '#2e3a5a', { glans: 0.94 });
  gardinDraperi(g, -W / 2 - 0.055, y0 + H / 2 + 0.04, 0.065, 0.14, H + 0.22, gard, 3);
  gardinDraperi(g, W / 2 + 0.055, y0 + H / 2 + 0.04, 0.065, 0.14, H + 0.22, gard, 3);
  if (d.gardinspringa) gardinDraperi(g, -W * 0.27, y0 + H / 2, 0.055, W * 0.42, H * 0.95, gard, 4);
  const stang = cyl(g, 0.01, 0.01, W + 0.28, massing(), 0, y0 + H + 0.15, 0.072, 6);
  stang.rotation.z = Math.PI / 2;
  return { grupp: g, kollision: false, haloPos: new THREE.Vector3(0, y0 + H / 2, 0.15) };
}

/** Dagsljusfönster med spröjs, valfritt med gardiner. */
/** Utsikt i dagsljus: ett utsnitt ur det fotograferade himmelspanoramat (samma som naturen utomhus använder). */
let dagsM = null;
function dagsutsikt() {
  if (dagsM) return dagsM;
  const t = new THREE.TextureLoader().load('texturer/himmel_kvall.webp');
  t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(0.15, 0.30); t.offset.set(0.13, 0.178); // från horisonten och uppåt, så att den passar både på land och till sjöss
  dagsM = new THREE.MeshBasicMaterial({ map: t, fog: false }); dagsM.color.setScalar(1.25);
  DELADE.add(dagsM); DELADE.add(t);
  return dagsM;
}
/**
 * Gemensam stomme för korsfönster: utsikt bakom glaset, karm, fönsterbleck och ett spröjskors.
 * `karm` är karmens bredd; överstycket är 2 cm högre och blecket sticker ut 2 cm per sida.
 */
function korsfonster(g, { W, H, y0, utsikt, sken, ram, karm, sprojs, dag = false }) {
  plan(g, W, H, VERKLIG && dag ? dagsutsikt() : mat('#ffffff', { map: utsikt, emissive: sken }), 0, y0 + H / 2, 0.01);
  // Fönsterglas som speglar rummet svagt
  if (VERKLIG) { const gl = plan(g, W, H, mat('#dfe8ee', { transparent: true, opacity: 0.10, glans: 0.03 }), 0, y0 + H / 2, 0.022); gl.userData.ejSkugga = true; }
  const ov = karm + 0.02;
  box(g, W + 2 * karm, ov, 0.1, ram, 0, y0 + H + ov / 2, 0.04); box(g, W + 2 * karm + 0.04, 0.05, 2 * karm + 0.1, ram, 0, y0 - 0.02, 0.08);
  for (const sx of [-1, 1]) box(g, karm, H, 0.1, ram, sx * (W / 2 + karm / 2), y0 + H / 2, 0.04);
  box(g, sprojs, H, 0.04, ram, 0, y0 + H / 2, 0.04); box(g, W, sprojs, 0.04, ram, 0, y0 + H / 2, 0.04);
}

function dagfonster(d) {
  const g = new THREE.Group();
  const W = d.bredd || 1.0, H = d.hojd || 1.3, y0 = d.y0 ?? 0.9;
  // natt: true – mörker utanför (t.ex. nyårsnatten i fall 8) i stället för dagsljus.
  korsfonster(g, { W, H, y0, utsikt: d.natt ? T.natt() : T.dagsljus(), sken: d.natt ? '#0a0e12' : '#3a3a30', dag: !d.natt, ram: mat(d.ram || VIT), karm: 0.06, sprojs: 0.04 });
  if (d.gardin) {
    const tyg = mat(d.gardin === true ? '#dfd6c2' : d.gardin, { glans: 0.94 });
    if (d.dragen) gardinDraperi(g, 0, y0 + H / 2, 0.125, W + 0.22, H + 0.24, tyg, 8);
    else for (const sx of [-1, 1]) gardinDraperi(g, sx * (W / 2 + 0.16), y0 + H / 2, 0.125, 0.24, H + 0.36, tyg, 4);
    const stang = cyl(g, 0.013, 0.013, W + 0.62, massing(), 0, y0 + H + 0.2, 0.135, 6);
    stang.rotation.z = Math.PI / 2;
    for (const sx of [-1, 1]) sph(g, 0.022, massing(), sx * (W / 2 + 0.32), y0 + H + 0.2, 0.135, 6);
  }
  return { grupp: g, kollision: false };
}

/** Fönster mot stormen. Väggföremål. */
function stormfonster(d) {
  const g = new THREE.Group();
  const W = d.bredd || 0.8, H = d.hojd || 1.0, y0 = d.y0 ?? 1.0;
  korsfonster(g, { W, H, y0, utsikt: T.stormnatt(), sken: '#0a0e12', ram: mat(d.ram || '#e8e2d2'), karm: 0.05, sprojs: 0.035 });
  return { grupp: g, kollision: false };
}

/** Lanternans glasvägg: järnbröstning med nitar, stora rutor mot stormnatten i järnspröjs. Väggföremål; langd längs väggen. */
function lanternglas(d) {
  const g = new THREE.Group();
  const L = d.langd || 3, y0 = d.y0 ?? 0.95, H = d.hojd || 1.8, n = Math.max(1, Math.round(L / 0.9));
  const j = mat('#1f2326'), rost = mat('#3a3430');
  box(g, L, y0, 0.06, rost, 0, y0 / 2, 0.03);
  for (let i = 0; i < n * 3; i++) sph(g, 0.012, mat('#5a5048'), -L / 2 + (i + 0.5) * L / (n * 3), y0 - 0.06, 0.065, 4);
  box(g, L, 0.06, 0.18, j, 0, y0, 0.09);
  const glasW = L / n;
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + (i + 0.5) * glasW;
    plan(g, glasW - 0.04, H, mat('#ffffff', { map: T.stormnatt(), emissive: '#0c1218' }), x, y0 + H / 2, 0.012);
  }
  for (let i = 0; i <= n; i++) box(g, 0.05, H, 0.07, j, -L / 2 + i * glasW, y0 + H / 2, 0.04);
  for (const y of [y0 + H / 2, y0 + H]) box(g, L, 0.04, 0.06, j, 0, y, 0.04);
  return { grupp: g, kollision: false };
}

/** Fönster med uppbruten fönsterlucka och snöyra utanför. Väggföremål. */
function lucka(d) {
  const g = new THREE.Group();
  const W = d.bredd || 0.9, H = d.hojd || 1.2, y0 = d.y0 ?? 0.9;
  plan(g, W, H, mat('#ffffff', { map: T.snostorm() }), 0, y0 + H / 2, 0.01);
  const ram = mat('#3a2a1c');
  box(g, W + 0.12, 0.08, 0.1, ram, 0, y0 + H + 0.04, 0.04); box(g, W + 0.16, 0.06, 0.24, ram, 0, y0 - 0.02, 0.1);
  for (const sx of [-1, 1]) box(g, 0.06, H, 0.1, ram, sx * (W / 2 + 0.03), y0 + H / 2, 0.04);
  box(g, 0.04, H, 0.04, ram, 0, y0 + H / 2, 0.04);
  // Snö på fönsterbrädan
  box(g, W, 0.03, 0.2, mat('#eef2f6'), 0, y0 + 0.02, 0.12);
  // Luckan: den ena halvan hänger snett i ett gångjärn, den andra ligger på golvet
  const lm = mat('#4a3a2a');
  const hang = box(g, W / 2, H * 0.95, 0.04, lm, -W / 2 - W / 4 + 0.02, y0 + H / 2 - 0.1, 0.32); hang.rotation.set(0.05, 1.2, 0.12);
  const golvL = box(g, W / 2, 0.04, H * 0.9, lm, 0.25, 0.03, 0.75); golvL.rotation.y = 0.4;
  const jarn = mat('#6a6a6a');
  const bryt = box(g, 0.05, 0.02, 0.02, jarn, W / 2 - 0.05, y0 + H / 2, 0.12); bryt.rotation.z = 0.4;
  for (let i = 0; i < 6; i++) { const s = box(g, 0.08, 0.01, 0.015, mat('#c8a878'), 0.1 + (i % 3) * 0.12, 0.01, 0.5 + i * 0.07); s.rotation.y = i; }
  return { grupp: g, kollision: false, haloPos: new THREE.Vector3(W / 2, y0 + H / 2, 0.15) };
}

/** Spiraltrappa runt en mittpelare. */
function spiraltrappa(d) {
  const g = new THREE.Group();
  const R = d.radie || 1.0, H = d.hojd || 3.2, N = d.steg || 16, varv = d.varv ?? 0.9;
  const sten = mat('#9a9286'), jarn = mat(JARN);
  cyl(g, 0.12, 0.12, H, sten, 0, H / 2, 0, 10);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 * varv, y = (i + 1) * (H / N);
    const s = box(g, R, 0.06, 0.32, sten, Math.cos(a) * R / 2, y, -Math.sin(a) * R / 2); s.rotation.y = a;
    cyl(g, 0.012, 0.012, 0.8, jarn, Math.cos(a) * R * 0.98, y + 0.4, -Math.sin(a) * R * 0.98, 4);
  }
  return { grupp: g };
}

function racke(d) {
  const g = new THREE.Group();
  const L = d.langd || 4;
  const m = mat('#e8e0cc');
  box(g, L, 0.06, 0.08, m, 0, 0.95, 0); box(g, L, 0.05, 0.06, m, 0, 0.12, 0);
  for (let x = -L / 2; x <= L / 2 + 0.01; x += 0.14) box(g, 0.035, 0.8, 0.035, m, x, 0.53, 0);
  for (let x = -L / 2; x <= L / 2 + 0.01; x += L / Math.max(1, Math.round(L / 1.6))) box(g, 0.1, 1.0, 0.1, m, x, 0.5, 0);
  return { grupp: g };
}

function skylt(d) {
  const g = new THREE.Group();
  const [w, h] = d.storlek || [0.5, 0.18];
  const px = Math.round(512 * Math.min(1, w / Math.max(w, h)));
  const tex = T.skylt(d.text || '', { bredd: 512, hojd: Math.max(64, Math.round((512 * h) / w)), grund: d.grund || '#e9dcbc', farg: d.farg || '#2b1a0a', storlek: d.textstorlek || 44, kant: d.kant !== false, typsnitt: d.typsnitt || 'Georgia, serif' });
  void px;
  plan(g, w, h, mat('#ffffff', { map: tex }), 0, 0, 0.012);
  if (d.ram !== false) box(g, w + 0.03, h + 0.03, 0.015, mat(d.ramfarg || '#3a2412'), 0, 0, 0.002);
  return { grupp: g, kollision: false };
}

Object.assign(prefabs, { dorr, kallardorr, kupedorr, mellandorr, fonster, tagfonster, dagfonster, stormfonster, lanternglas, lucka, spiraltrappa, racke, skylt });
