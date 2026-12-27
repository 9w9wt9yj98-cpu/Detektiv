// Riktiga 3D-modeller (glTF med skelett) för personer i den verkliga stilen (se tre/stil.js).
// Bygger på CC0-modeller från MakeHuman (modeller/person_man.glb och modeller/person_kvinna.glb, se modeller/KALLOR.md).
// Färgar kläder, hår och hud efter fallets JSON, ställer in stående/sittande/liggande pose, fäster
// tillbehör (hatt, mössa, sjalett, glasögon, skägg, förkläde, spjälkat ben) på skelettets ben och
// ger personerna en lätt andning samt att huvudet vänder sig svagt mot spelaren på nära håll.
import * as THREE from '../../vendor/three/three.module.min.js';
import { GLTFLoader } from '../../vendor/three/addons/loaders/GLTFLoader.js';
import { clone as klonaSkelett } from '../../vendor/three/addons/utils/SkeletonUtils.js';
import { DELADE, mat, box, cyl, sph, massing, HUD } from './foremal/grund.js';
import * as T from './texturer.js';
import { doljMesh, INGEN_TRAFF } from './hjalp.js';
import { VERKLIG } from './stil.js';

const FILER = {
  m: 'modeller/person_man.glb',
  k: 'modeller/person_kvinna.glb',
};
const laddare = new GLTFLoader();
const cache = new Map();

/** Laddar en personmodell (scen + poseklipp) en gång. Geometrier delas och frigörs inte vid rumsbyte. */
export function laddaPersonModell(kon) {
  const fil = FILER[kon === 'k' ? 'k' : 'm'];
  if (VERKLIG) laddaModellfil(HARFIL).catch(() => {});
  return laddaModellfil(fil);
}
function laddaModellfil(fil) {
  if (!cache.has(fil)) {
    const p = laddare.loadAsync(fil).then((gltf) => {
      gltf.scene.traverse((o) => {
        if (!o.isMesh) return;
        DELADE.add(o.geometry);
        for (const m of [].concat(o.material)) DELADE.add(m);
      });
      return gltf;
    });
    p.catch(() => cache.delete(fil));
    cache.set(fil, p);
  }
  return cache.get(fil);
}

/**
 * Färgar materialzonerna på en klonad personmodell utifrån personens fält i fallets JSON.
 * Varje person får egna materialkloner så att färger inte delas mellan olika personer i samma rum.
 */
function fargaMaterial(rot, def, hudTex = null) {
  const kvinna = def.kon === 'k';
  const rockFarg = def.rock || '#3b3a44';
  const byxFarg = def.byxor || (kvinna ? rockFarg : '#2a2a30');
  const skjortFarg = def.skjorta || '#efe6d2';
  const slipsFarg = def.slips || (def.rock ? rockFarg : '#2a2420');
  const harFarg = def.har || '#4a3420';
  const hudBas = def.hud || HUD[(def.seed || 0) % HUD.length];

  // Nästan svarta tyger lyfts en aning så att veck och sömmar syns i filmbilden (riktig svart ull reflekterar ca 4 %).
  const tyg = (f) => { const c = new THREE.Color(f), h = c.getHSL({}, THREE.SRGBColorSpace); if (h.l < 0.32) c.setHSL(h.h, h.s * 0.9, h.l + 0.11 * (1 - h.l / 0.32), THREE.SRGBColorSpace); return c; };
  const tygN = T.tygNormal();
  const klonade = new Map();
  const byt = (m) => {
    if (klonade.has(m)) return klonade.get(m);
    const nm = m.clone();
    const namn = (m.name || '').replace(/\.\d+$/, '');
    if (namn === 'rock') {
      nm.color.copy(tyg(rockFarg));
      nm.metalness = 0; nm.roughnessMap = null; nm.roughness = 0.94;
      nm.normalMap = tygN; nm.normalScale = new THREE.Vector2(0.35, 0.35);
    } else if (namn === 'byxor') {
      nm.color.copy(tyg(byxFarg));
      nm.metalness = 0; nm.roughnessMap = null; nm.roughness = 0.94;
      nm.normalMap = tygN; nm.normalScale = new THREE.Vector2(0.35, 0.35);
    } else if (namn === 'kjol') {
      nm.color.copy(tyg(def.byxor || rockFarg));
      nm.metalness = 0; nm.roughnessMap = null; nm.roughness = 0.94;
      nm.normalMap = tygN; nm.normalScale = new THREE.Vector2(0.35, 0.35);
    } else if (namn === 'skjorta') {
      nm.color.copy(tyg(skjortFarg));
      nm.metalness = 0; nm.roughnessMap = null; nm.roughness = 0.92;
      nm.normalMap = tygN; nm.normalScale = new THREE.Vector2(0.35, 0.35);
    } else if (namn === 'slips') {
      nm.color.copy(tyg(slipsFarg));
      nm.metalness = 0; nm.roughnessMap = null; nm.roughness = 0.65;
    } else if (namn === 'ogon') {
      nm.roughness = 0.10; nm.metalness = 0.04;
    } else if (namn === 'skor') {
      nm.roughness = 0.34; nm.metalness = 0.06;
    } else if (namn === 'knappar' && kvinna) {
      // Kvinnofigurens blus ligger i samma materialzon som knapparna
      nm.color.copy(tyg(def.skjorta || '#d8cfbc')).multiplyScalar(0.8);
      nm.metalness = 0; nm.roughness = 0.82; nm.normalMap = tygN; nm.normalScale = new THREE.Vector2(0.3, 0.3);
    } else if (namn === 'knappar') {
      nm.roughness = 0.28; nm.metalness = 0.65;
    } else if (namn === 'har') {
      nm.color.set(harFarg);
      nm.transparent = false;
      nm.alphaTest = kvinna && m.name === 'har' ? 0.46 : 0.35; // smalare ögonbryn på kvinnorna
      nm.depthWrite = true;
      nm.side = THREE.DoubleSide;
      nm.metalness = 0; nm.roughnessMap = null; nm.roughness = 0.86;
    } else if (namn === 'hud') {
      // Håll ansiktstexturen naturlig: blanda försiktigt mot personens hudton.
      const c = new THREE.Color(hudBas);
      const ref = new THREE.Color('#e4bfa0');
      nm.color.setRGB(
        Math.min(1.12, 0.72 + 0.28 * (c.r / Math.max(0.1, ref.r))),
        Math.min(1.12, 0.72 + 0.28 * (c.g / Math.max(0.1, ref.g))),
        Math.min(1.12, 0.72 + 0.28 * (c.b / Math.max(0.1, ref.b))),
      );
      if (hudTex) nm.map = hudTex;
      nm.vertexColors = true;
      nm.metalness = 0; nm.roughnessMap = null; nm.roughness = 0.62;
    }
    nm.needsUpdate = true;
    klonade.set(m, nm);
    return nm;
  };

  rot.traverse((o) => {
    if (!o.isMesh) return;
    o.material = Array.isArray(o.material) ? o.material.map(byt) : byt(o.material);
  });
}

const HARFIL = 'modeller/person_har.glb';
const hudCache = new Map();
/** Hud för medelålders och äldre personer (samma UV som grundfigurens hud). */
function laddaHud(fil) {
  if (!hudCache.has(fil)) {
    const p = new THREE.TextureLoader().loadAsync(fil).then((t) => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; DELADE.add(t); return t; });
    p.catch(() => hudCache.delete(fil)); hudCache.set(fil, p);
  }
  return hudCache.get(fil);
}
/** Ålder och frisyr ur personens fält: gråhåriga är äldre, fotsida kjolar bär hårknut. "alder" och "frisyr" i JSON går före. */
export function utseende(def) {
  const kvinna = def.kon === 'k', seed = Math.abs(def.seed || 0);
  const h = new THREE.Color(def.har || '#4a3420').getHSL({}, THREE.SRGBColorSpace);
  const alder = def.alder || (h.l > 0.42 && h.s < 0.22 ? 'aldre' : seed % 3 === 1 ? 'medel' : 'ung');
  const frisyr = def.frisyr || (kvinna
    ? (def.kjol === 'lang' || alder === 'aldre' ? 'knut' : ['page', 'knut', 'short03'][seed % 3])
    : ['kort', 'short04', 'short02', 'short03'][seed % 4]);
  return { alder, frisyr };
}
/** Byter frisyr: den inbyggda göms och en ny fästs på huvudbenet (modeller/person_har.glb är byggd i benets koordinater). */
async function bytFrisyr(modell, def, frisyr) {
  if (frisyr === 'kort' || frisyr === 'page') return;
  const gltf = await laddaModellfil(HARFIL);
  const org = gltf.scene.getObjectByName(`${def.kon === 'k' ? 'k' : 'm'}_${frisyr}`), huvud = modell.getObjectByName('head');
  if (!org || !huvud) return;
  modell.traverse((o) => { if (o.isMesh && [].concat(o.material).some((m) => m.name === 'har.001')) { o.visible = false; o.userData.gomd = true; } });
  const har = new THREE.Group(); har.add(org.clone()); // kvantiserade modeller har egen skala på noden
  har.traverse((o) => {
    if (!o.isMesh) return;
    o.material = o.material.clone();
    o.material.color.set(def.har || '#4a3420').multiplyScalar(1.55);
    Object.assign(o.material, { transparent: false, alphaTest: 0.35, depthWrite: true, side: THREE.DoubleSide, metalness: 0, roughness: 0.62 });
  });
  if (frisyr === 'knut') { har.scale.setScalar(1.05); har.position.y = 0.002; } // lite mer volym i det uppsatta håret
  huvud.add(har);
}
/**
 * Egna ansiktsdrag för varje person: käke, haka, näsa, kinder och läppar flyttas några millimeter utifrån personens id.
 * Ögon och ögonbryn rörs inte, så att de fortsätter att passa.
 */
function formaAnsikte(modell, def) {
  let fro = 7 + Math.abs(def.seed || 0) * 131; for (const c of String(def.id || '')) fro = (fro * 31 + c.charCodeAt(0)) % 2147483647;
  const r = () => { fro = (fro * 16807) % 2147483647; return (fro / 2147483647) * 2 - 1; }; r(); r();
  const kvinna = def.kon === 'k', y0 = kvinna ? -0.175 : 0, k = kvinna ? 0.75 : 1;
  const d = { kak: r() * 0.10 * k - (kvinna ? 0.07 : 0), haka: r() * 0.007 * k, hakaZ: r() * 0.005 * k, nasaZ: r() * 0.006, nasaY: r() * 0.004, nasaB: r() * 0.22, kind: r() * 0.05, mun: r() * 0.10 };
  const mjuk = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  modell.traverse((o) => {
    if (!o.isSkinnedMesh || !/^hud/.test([].concat(o.material)[0].name)) return;
    const ben = o.skeleton.bones.findIndex((b) => b.name === 'head'); if (ben < 0) return;
    const geo = o.geometry.clone(), p = geo.attributes.position, si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
    const till = o.skeleton.boneInverses[ben].clone().multiply(o.bindMatrix), fran = till.clone().invert(), v = new THREE.Vector3();
    const ny = new Float32Array(p.count * 3), farg = new Float32Array(p.count * 3).fill(1);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      let w = 0; for (let j = 0; j < 4; j++) if (si.getComponent(i, j) === ben) w += sw.getComponent(i, j);
      if (w > 0.4) {
        v.applyMatrix4(till);
        const y = v.y - y0, fram = mjuk(0.0, 0.05, v.z), ned = 1 - mjuk(0.055, 0.105, y);
        v.x *= 1 + w * (d.kak * ned + d.kind * fram * Math.exp(-(((y - 0.09) / 0.02) ** 2)));
        const h = w * fram * (1 - mjuk(0.035, 0.065, y)); v.y -= d.haka * h; v.z += d.hakaZ * h;
        const n = w * Math.exp(-((v.x / 0.014) ** 2)) * mjuk(0.075, 0.09, y) * (1 - mjuk(0.112, 0.13, y)) * mjuk(0.085, 0.105, v.z);
        v.z += d.nasaZ * n; v.y -= d.nasaY * n; v.x *= 1 + d.nasaB * n;
        v.x *= 1 + d.mun * w * Math.exp(-(((y - 0.067) / 0.009) ** 2)) * mjuk(0.07, 0.09, v.z);
        if (kvinna) { // läppar och kinder får lite mer färg
          const lapp = Math.exp(-(((y - 0.066) / 0.0075) ** 2)) * Math.exp(-((v.x / 0.021) ** 4)) * mjuk(0.078, 0.09, v.z), kind = Math.exp(-(((y - 0.088) / 0.018) ** 2 + ((Math.abs(v.x) - 0.042) / 0.018) ** 2)) * fram;
          farg.set([1, 1 - 0.42 * lapp - 0.10 * kind, 1 - 0.36 * lapp - 0.08 * kind], i * 3);
        }
        v.applyMatrix4(fran);
      }
      ny.set([v.x, v.y, v.z], i * 3);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(ny, 3)); geo.setAttribute('color', new THREE.BufferAttribute(farg, 3));
    o.geometry = geo;
  });
}

/** Fotsid kjol ovanpå modellens knäkorta (före ungefär 1915): från midjan till strax ovanför golvet, med mjuka veck. */
function langKjol(def) {
  const profil = [[0.145, 1.04], [0.165, 0.98], [0.186, 0.88], [0.192, 0.74], [0.215, 0.50], [0.262, 0.22], [0.315, 0.035]].map(([x, y]) => new THREE.Vector2(x, y));
  const geo = new THREE.LatheGeometry(profil, 40);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), v = Math.atan2(z, x);
    const veck = 1 + 0.045 * Math.sin(v * 11) * Math.min(1, Math.max(0, (1.0 - y) / 0.8));
    p.setXYZ(i, x * veck, y, z * veck * 0.88);
  }
  geo.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(def.byxor || def.rock || '#3b3a44').multiplyScalar(0.55), roughness: 0.94, metalness: 0, side: THREE.DoubleSide });
  m.normalMap = T.tygNormal(); m.normalScale = new THREE.Vector2(0.35, 0.35);
  const kjol = new THREE.Mesh(geo, m);
  if (!def.forklade) return kjol;
  const grupp = new THREE.Group();
  const f = new THREE.Mesh(new THREE.LatheGeometry(profil.slice(0, 6).map((q) => new THREE.Vector2(q.x + 0.014, q.y)), 14, -0.62, 1.24), new THREE.MeshStandardMaterial({ color: '#e8e2d4', roughness: 0.95, side: THREE.DoubleSide }));
  f.scale.z = 0.92;
  grupp.add(kjol, f);
  return grupp;
}

/** Fäster hatt, mössa, sjalett, glasögon, skägg, förkläde och spjälkat ben på skelettets ben. */
function laggTillbehor(rot, def) {
  const kvinna = def.kon === 'k';
  const huvud = rot.getObjectByName('head');
  const brost = rot.getObjectByName('spine_01') || rot.getObjectByName('pelvis');
  const harFarg = def.har || '#4a3420';

  if (huvud) {
    // I huvudbenets koordinater: +y = upp mot hjässan, +z = framåt, +x = åt vänster.
    // Kvinnofigurens huvud ligger 17,5 cm lägre i förhållande till benets bas än mansfigurens.
    const acc = new THREE.Group();
    if (kvinna) acc.position.y = -0.175;
    const s = kvinna ? 0.94 : 1.0;
    if (def.hatt === 'mossa') {
      const f = mat(def.hattfarg || '#1e2433', { glans: 0.92 });
      cyl(acc, 0.110 * s, 0.104 * s, 0.068 * s, f, 0, 0.210 * s, 0.015 * s, 18);
      box(acc, 0.138 * s, 0.011 * s, 0.078 * s, mat('#111', { glans: 0.35 }), 0, 0.175 * s, 0.102 * s, 0.14);
      box(acc, 0.072 * s, 0.016 * s, 0.008 * s, massing(), 0, 0.216 * s, 0.112 * s);
    } else if (def.hatt === 'hatt') {
      const f = mat(def.hattfarg || '#2b2420', { glans: 0.92 });
      cyl(acc, 0.185 * s, 0.185 * s, 0.01 * s, f, 0, 0.185 * s, 0.01 * s, 22);
      cyl(acc, 0.092 * s, 0.106 * s, 0.108 * s, f, 0, 0.238 * s, 0.01 * s, 18);
      cyl(acc, 0.107 * s, 0.107 * s, 0.022 * s, mat('#1a1410', { glans: 0.80 }), 0, 0.198 * s, 0.01 * s, 18);
    } else if (def.hatt === 'sjalett') {
      // Sjaletten läggs som en öppen hätta som lutar bakåt över hjässan så att den aldrig täcker ögonen
      const f = mat(def.hattfarg || '#5a2e2a', { glans: 0.95, side: THREE.DoubleSide });
      const hjassa = new THREE.Mesh(
        new THREE.SphereGeometry(0.122 * s, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
        f,
      );
      hjassa.position.set(0, 0.168 * s, -0.022 * s);
      hjassa.rotation.x = -0.34;
      hjassa.scale.set(1.06, 0.94, 1.06);
      acc.add(hjassa);
      const nacke = cyl(acc, 0.098 * s, 0.068 * s, 0.105 * s, f, 0, 0.078 * s, -0.062 * s, 16);
      nacke.scale.set(1.08, 1, 0.62);
      const knut = sph(acc, 0.025 * s, f, 0, 0.028 * s, -0.094 * s, 10);
      knut.scale.set(1.2, 0.85, 0.8);
    }
    if (def.glasogon) {
      const b = mat('#3a2a18', { glans: 0.30, metall: 0.65 });
      const linsM = mat('#dce8ee', { transparent: true, opacity: 0.22, glans: 0.08, side: THREE.DoubleSide });
      const linsGeo = new THREE.CircleGeometry(0.020 * s, 14);
      for (const sx of [-1, 1]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.021 * s, 0.0022 * s, 6, 18), b);
        ring.position.set(sx * 0.034 * s, 0.125 * s, 0.102 * s);
        acc.add(ring);
        const lins = new THREE.Mesh(linsGeo, linsM);
        lins.position.set(sx * 0.034 * s, 0.125 * s, 0.102 * s);
        acc.add(lins);
        // Skalmar som löper bak mot öronen
        box(acc, 0.003 * s, 0.003 * s, 0.085 * s, b, sx * 0.055 * s, 0.128 * s, 0.060 * s);
      }
      box(acc, 0.028 * s, 0.0035 * s, 0.0035 * s, b, 0, 0.129 * s, 0.104 * s);
    }
    if (def.skagg) {
      const hm = mat(harFarg, { glans: 0.96, metall: 0 });
      // Format rundat hakskägg och smal mustasch utan utstickande hörn på kinderna
      const haka = sph(acc, 0.044 * s, hm, 0, 0.043 * s, 0.060 * s, 16);
      haka.scale.set(1.16, 0.72, 0.66);
      haka.rotation.x = -0.18;
      for (const sx of [-1, 1]) {
        const sid = sph(acc, 0.026 * s, hm, sx * 0.028 * s, 0.049 * s, 0.050 * s, 12);
        sid.scale.set(0.68, 0.70, 0.96);
        sid.rotation.set(0.20, sx * 0.25, 0);
      }
      const must = sph(acc, 0.017 * s, hm, 0, 0.071 * s, 0.096 * s, 12);
      must.scale.set(1.45, 0.26, 0.34);
    }
    if (acc.children.length) huvud.add(acc);
  }

  if (def.forklade && brost) {
    const f = new THREE.Group();
    box(f, 0.30, 0.56, 0.012, mat('#f2ede0', { glans: 0.95 }), 0, -0.22, 0.145);
    box(f, 0.34, 0.028, 0.016, mat('#e2dccd', { glans: 0.95 }), 0, 0.04, 0.148);
    brost.add(f);
  }

  if (def.spjalk) {
    const vad = rot.getObjectByName(def.spjalk === 'h' ? 'calf_r' : 'calf_l');
    if (vad) {
      const sp = new THREE.Group();
      const brada = mat('#a6875a', { glans: 0.90 }), linne = mat('#dcd4c2', { glans: 0.96 });
      // Tätt lindat oblekt linnebandage med två slanka träspjälor
      cyl(sp, 0.058, 0.050, 0.32, linne, 0, 0.21, 0, 14);
      for (const s of [-1, 1]) box(sp, 0.010, 0.36, 0.036, brada, s * 0.056, 0.21, 0);
      for (const y of [0.07, 0.16, 0.25, 0.34]) cyl(sp, 0.062, 0.057, 0.032, linne, 0, y, 0, 14);
      vad.add(sp);
    }
  }
}

/**
 * Byter ut prefabens enkla figur mot en riktig riggad 3D-personmodell i den verkliga stilen.
 * Returnerar en uppdateringsfunktion `(t, kameraPos) => void` för subtil andning och blick, eller null.
 */
export async function ersattPerson(g, def, { klickId = null, aktiv = () => true } = {}) {
  let gltf;
  try {
    gltf = await laddaPersonModell(def.kon);
  } catch (e) {
    console.warn('Kunde inte ladda personmodellen', def.id, e);
    return null;
  }
  if (!aktiv()) return null;

  const { alder, frisyr } = utseende(def);
  const kv = def.kon === 'k';
  const hudTex = alder === 'ung' ? null : await laddaHud(`texturer/hud_${kv ? 'kvinna' : 'man'}_${alder}.webp`).catch(() => null);
  const modell = klonaSkelett(gltf.scene);
  await bytFrisyr(modell, def, frisyr).catch((e) => console.warn('Frisyren kunde inte laddas', e));
  if (!aktiv()) return null;
  formaAnsikte(modell, def);
  fargaMaterial(modell, def, hudTex);

  // Välj bakad pose: sittande, liggande (alltid avslappnad 'sta') eller en av två stående varianter utifrån seed.
  const pose = def.pose || 'sta';
  const klippNamn = pose === 'sitta' ? 'sitta' : pose === 'ligga' ? 'sta' : ((def.seed || 0) % 2 === 1 ? 'sta2' : 'sta');
  const klipp = gltf.animations?.find((a) => a.name === klippNamn) || gltf.animations?.[0];
  if (klipp) {
    const mixer = new THREE.AnimationMixer(modell);
    mixer.clipAction(klipp).play();
    mixer.update(0);
  }
  if (!kv) for (const n of ['upperarm_l', 'upperarm_r']) modell.getObjectByName(n)?.position.multiplyScalar(0.84); // smalare axlar än grundfigurens

  if (def.kjol === 'lang' && pose === 'sta') {
    // För ut armarna en aning så att händerna hänger utanför kjolen
    const uL = modell.getObjectByName('upperarm_l'), uR = modell.getObjectByName('upperarm_r');
    if (uL) uL.rotation.z += 0.17;
    if (uR) uR.rotation.z -= 0.17;
  }

  // Lägg till tillbehör på benen och rätta skuggor/raycast.
  laggTillbehor(modell, def);

  const yttre = new THREE.Group();
  yttre.add(modell);

  // Justera skalning lätt så modellen stämmer med rummets mått (prefab man ~1.72m, kvinna ~1.62m)
  const skala = def.kon === 'k' ? 1.0 : 0.955;
  modell.scale.setScalar(skala);

  if (pose === 'ligga') {
    // Slappna av armar, händer, lår och fötter så liggande pose inte ser stel ut
    const uL = modell.getObjectByName('upperarm_l'), uR = modell.getObjectByName('upperarm_r');
    const lL = modell.getObjectByName('lowerarm_l'), lR = modell.getObjectByName('lowerarm_r');
    const hL = modell.getObjectByName('hand_l'), hR = modell.getObjectByName('hand_r');
    const tL = modell.getObjectByName('thigh_l'), tR = modell.getObjectByName('thigh_r');
    const fL = modell.getObjectByName('foot_l'), fR = modell.getObjectByName('foot_r');
    if (uL) uL.rotation.z -= 0.16;
    if (uR) uR.rotation.z += 0.16;
    if (lL) lL.rotation.x -= 0.26;
    if (lR) lR.rotation.x -= 0.26;
    if (hL) { hL.rotation.z -= 0.18; hL.rotation.x += 0.15; }
    if (hR) { hR.rotation.z += 0.18; hR.rotation.x += 0.15; }
    if (tL) tL.rotation.z += 0.06;
    if (tR) tR.rotation.z -= 0.06;
    if (fL) { fL.rotation.x += 0.48; fL.rotation.y += 0.14; }
    if (fR) { fR.rotation.x += 0.48; fR.rotation.y -= 0.14; }
    yttre.rotation.x = -Math.PI / 2;
    yttre.position.set(0, def.lagHojd ?? 0.5, 0.8);
  } else if (pose === 'sitta') {
    // Justera sittdjupet lätt så personen sitter rakt i stolen/bänken
    yttre.position.set(0, 0, 0.04);
  }

  yttre.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true;
    o.receiveShadow = true;
    if (o.isSkinnedMesh) o.frustumCulled = false;
    if (def.interaktiv || def.funktion || def.gar_till) o.userData.interaktivId = klickId || def.id;
  });

  if (def.kjol === 'lang' && pose === 'sta') yttre.add(langKjol(def));

  doljMesh(g);
  g.add(yttre);

  if (pose !== 'ligga') {
    // Mjuk kontaktskugga under personen så fötterna står stadigt på golvet
    const skugga = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.68),
      new THREE.MeshBasicMaterial({ map: T.skuggaBlobb(), transparent: true, opacity: 0.40, depthWrite: false }),
    );
    skugga.rotation.x = -Math.PI / 2;
    skugga.position.y = 0.004;
    skugga.userData.ejSkugga = true;
    skugga.raycast = INGEN_TRAFF;
    g.add(skugga);
  }

  // Liggande personer (t.ex. Johan på köksbänken eller offer) rör sig inte.
  if (pose === 'ligga') return null;

  const spine1 = modell.getObjectByName('spine_01');
  const brost = modell.getObjectByName('spine_02');
  const nacke = modell.getObjectByName('neck_01');
  const huvud = modell.getObjectByName('head');
  const axL = modell.getObjectByName('clavicle_l');
  const axR = modell.getObjectByName('clavicle_r');
  const armL = modell.getObjectByName('upperarm_l');
  const armR = modell.getObjectByName('upperarm_r');
  const underL = modell.getObjectByName('lowerarm_l');
  const underR = modell.getObjectByName('lowerarm_r');

  const xAx = new THREE.Vector3(1, 0, 0);
  const yAx = new THREE.Vector3(0, 1, 0);
  const zAx = new THREE.Vector3(0, 0, 1);
  const qTmp = new THREE.Quaternion();
  const qTmp2 = new THREE.Quaternion();
  const laggRot = (ben, axel, vinkel) => {
    if (!ben || !vinkel) return;
    qTmp.setFromAxisAngle(axel, vinkel);
    ben.quaternion.multiply(qTmp);
  };

  // Fler naturliga pose-variationer (stilla) baserat på seed – sparas in i bas-quaternions.
  const seed = Math.abs(def.seed || 0);
  const arSittande = pose === 'sitta';
  if (arSittande) {
    const varS = seed % 3;
    if (varS === 1) {
      // Lätt framåtlutad lyssnande sittställning
      laggRot(spine1, xAx, 0.07);
      laggRot(underL, xAx, -0.09);
      laggRot(underR, xAx, -0.09);
    } else if (varS === 2) {
      // Lätt tillbakalutad, diskret vriden
      laggRot(spine1, xAx, -0.05);
      laggRot(spine1, yAx, seed % 2 === 0 ? 0.07 : -0.07);
    }
  } else {
    const varSt = seed % 4;
    if (varSt === 2) {
      // Fundersam hållning: mjukt böjda underarmar och diskret huvudlutning
      laggRot(armL, zAx, -0.06);
      laggRot(armR, zAx, 0.06);
      laggRot(underL, xAx, -0.18);
      laggRot(underR, xAx, -0.20);
      laggRot(huvud, zAx, 0.04);
    } else if (varSt === 3) {
      // Rak, auktoritär hållning
      laggRot(brost, xAx, -0.055);
      laggRot(brost, yAx, (seed % 8) < 4 ? 0.06 : -0.06);
      laggRot(armL, zAx, -0.04);
      laggRot(armR, zAx, 0.04);
    }
  }

  const basSpine1 = spine1 ? spine1.quaternion.clone() : null;
  const basBrost = brost ? brost.quaternion.clone() : null;
  const basNacke = nacke ? nacke.quaternion.clone() : null;
  const basHuvud = huvud ? huvud.quaternion.clone() : null;
  const basAxL = axL ? axL.quaternion.clone() : null;
  const basAxR = axR ? axR.quaternion.clone() : null;
  const basArmL = armL ? armL.quaternion.clone() : null;
  const basArmR = armR ? armR.quaternion.clone() : null;
  const basUnderR = underR ? underR.quaternion.clone() : null;

  const vLokal = new THREE.Vector3();
  const fas = (def.seed || 0) * 1.7;
  let aktuellYaw = 0;
  let aktuellPitch = 0;
  let aktuellBrostYaw = 0;
  let iFokus = false;
  let fokusNick = 0;
  let reaktionTid = 0;

  const uppdatera = (t, kameraPos, dt = 0.016) => {
    for (let o = g; o; o = o.parent) if (!o.visible) return;
    const sdt = Math.max(0.001, dt);

    if (fokusNick > 0) fokusNick = Math.max(0, fokusNick - sdt);
    if (reaktionTid > 0) reaktionTid = Math.max(0, reaktionTid - sdt);
    const gestStyrka = reaktionTid > 0 ? Math.sin(Math.min(1, reaktionTid / 2.6) * Math.PI) : 0;

    // Naturlig tyngdöverföring och långsam livsrytm i bålen
    if (spine1 && basSpine1) {
      qTmp.setFromAxisAngle(zAx, Math.sin(t * 0.68 + fas) * (arSittande ? 0.008 : 0.016));
      qTmp2.setFromAxisAngle(yAx, Math.cos(t * 0.42 + fas) * (arSittande ? 0.006 : 0.012));
      spine1.quaternion.copy(basSpine1).multiply(qTmp).multiply(qTmp2);
    }

    // Mänsklig blick delad mellan nacke (40 %) och huvud (60 %), starkare vid fokus/samtal
    let malYaw = 0, malPitch = 0, malLut = 0;
    if ((nacke || huvud) && kameraPos) {
      vLokal.copy(kameraPos);
      g.worldToLocal(vLokal);
      const dist = Math.hypot(vLokal.x, vLokal.z);
      const maxDist = iFokus || reaktionTid > 0 ? 5.2 : 4.2;
      if (dist < maxDist && vLokal.z > 0.14) {
        const vinkel = Math.atan2(vLokal.x, vLokal.z);
        if (iFokus || reaktionTid > 0) {
          malYaw = Math.max(-0.62, Math.min(0.62, vinkel * 0.88));
        } else {
          malYaw = Math.max(-0.48, Math.min(0.48, vinkel * 0.65));
        }
        const ogonY = arSittande ? 1.18 : 1.56;
        const dy = Math.max(-0.8, Math.min(0.8, vLokal.y - ogonY));
        malPitch = Math.max(-0.22, Math.min(0.22, -Math.atan2(dy, Math.max(0.55, dist)) * (iFokus || reaktionTid > 0 ? 0.68 : 0.55)));
      } else {
        malYaw = Math.sin(t * 0.31 + fas) * 0.09 + Math.sin(t * 0.73 + fas * 1.4) * 0.05;
        malPitch = Math.sin(t * 0.27 + fas * 0.9) * 0.025;
        malLut = Math.sin(t * 0.38 + fas * 1.2) * 0.03;
      }
    }

    // Diskret välkomstnick vid fokus och naturlig dubbelnick under samtal
    const nickFokus = fokusNick > 0 ? Math.sin((1 - fokusNick / 0.65) * Math.PI) * 0.095 : 0;
    const nickSamtal = reaktionTid > 0 ? Math.sin(((2.6 - reaktionTid) / 2.6) * Math.PI * 2 * 1.8) * 0.085 * gestStyrka : 0;
    malPitch = Math.max(-0.28, Math.min(0.28, malPitch + nickFokus + nickSamtal));

    const damp = 1 - Math.exp(-(iFokus || reaktionTid > 0 ? 8 : 5) * sdt);
    aktuellYaw += (malYaw - aktuellYaw) * damp;
    aktuellPitch += (malPitch - aktuellPitch) * damp;
    const malBrostYaw = iFokus || reaktionTid > 0 ? aktuellYaw * 0.25 : 0;
    aktuellBrostYaw += (malBrostYaw - aktuellBrostYaw) * damp;

    // Subtil andning i bröstkorg, axlar och överarmar + lätt samtalsgest
    const andning = Math.sin(t * 1.35 + fas);
    if (brost && basBrost) {
      qTmp.setFromAxisAngle(xAx, andning * 0.014);
      qTmp2.setFromAxisAngle(yAx, aktuellBrostYaw);
      brost.quaternion.copy(basBrost).multiply(qTmp).multiply(qTmp2);
    }
    if (axL && basAxL) {
      qTmp.setFromAxisAngle(zAx, -andning * 0.012);
      axL.quaternion.copy(basAxL).multiply(qTmp);
    }
    if (axR && basAxR) {
      qTmp.setFromAxisAngle(zAx, andning * 0.012);
      axR.quaternion.copy(basAxR).multiply(qTmp);
    }
    if (armL && basArmL) {
      qTmp.setFromAxisAngle(zAx, -Math.sin(t * 1.35 + fas - 0.35) * 0.014);
      armL.quaternion.copy(basArmL).multiply(qTmp);
    }
    if (armR && basArmR) {
      const gestArm = gestStyrka * 0.14 * Math.sin(((2.6 - reaktionTid) / 2.6) * Math.PI);
      qTmp.setFromAxisAngle(zAx, Math.sin(t * 1.35 + fas - 0.35) * 0.014 + gestArm * 0.4);
      qTmp2.setFromAxisAngle(xAx, -gestArm);
      armR.quaternion.copy(basArmR).multiply(qTmp).multiply(qTmp2);
    }
    if (underR && basUnderR) {
      const gestUnder = gestStyrka * 0.18;
      qTmp.setFromAxisAngle(xAx, -gestUnder);
      underR.quaternion.copy(basUnderR).multiply(qTmp);
    }

    if (nacke && basNacke) {
      qTmp.setFromAxisAngle(yAx, aktuellYaw * 0.40);
      qTmp2.setFromAxisAngle(xAx, aktuellPitch * 0.40);
      nacke.quaternion.copy(basNacke).multiply(qTmp).multiply(qTmp2);
    }
    if (huvud && basHuvud) {
      qTmp.setFromAxisAngle(yAx, aktuellYaw * 0.60);
      qTmp2.setFromAxisAngle(xAx, aktuellPitch * 0.60);
      huvud.quaternion.copy(basHuvud).multiply(qTmp).multiply(qTmp2);
      if (malLut) {
        qTmp.setFromAxisAngle(zAx, malLut);
        huvud.quaternion.multiply(qTmp);
      }
    }
  };

  uppdatera.sattFokus = (aktivFokus) => {
    const ny = !!aktivFokus;
    if (ny && !iFokus) fokusNick = 0.65;
    iFokus = ny;
  };
  uppdatera.reagera = (kameraPos) => {
    reaktionTid = 2.6;
    if (kameraPos) {
      uppdatera(0, kameraPos, 0.25);
      uppdatera(0, kameraPos, 0.25);
    }
  };
  uppdatera.poseInfo = () => ({ pose, arSittande, varNr: arSittande ? seed % 3 : seed % 4, iFokus, reaktionTid });
  return uppdatera;
}
