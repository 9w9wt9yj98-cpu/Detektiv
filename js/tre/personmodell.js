// Riktiga 3D-modeller (glTF med skelett) för personer i den verkliga stilen (se tre/stil.js).
// Bygger på CC0-modeller från MakeHuman (modeller/person_man.glb och modeller/person_kvinna.glb, se modeller/KALLOR.md).
// Färgar kläder, hår och hud efter fallets JSON, ställer in stående/sittande/liggande pose, fäster
// tillbehör (hatt, mössa, sjalett, glasögon, skägg, förkläde, spjälkat ben) på skelettets ben och
// ger personerna en lätt andning samt att huvudet vänder sig svagt mot spelaren på nära håll.
import * as THREE from '../../vendor/three/three.module.min.js';
import { GLTFLoader } from '../../vendor/three/addons/loaders/GLTFLoader.js';
import { clone as klonaSkelett } from '../../vendor/three/addons/utils/SkeletonUtils.js';
import { DELADE, mat, box, cyl, sph, massing, HUD } from './foremal/grund.js';

const FILER = {
  m: 'modeller/person_man.glb',
  k: 'modeller/person_kvinna.glb',
};
const laddare = new GLTFLoader();
const cache = new Map();

/** Laddar en personmodell (scen + poseklipp) en gång. Geometrier delas och frigörs inte vid rumsbyte. */
export function laddaPersonModell(kon) {
  const fil = FILER[kon === 'k' ? 'k' : 'm'];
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

/** Döljer den enkla prefabens delar utan att ta bort gruppen (så kollision, id och markör ligger kvar). */
function doljPrefab(rot) {
  rot.traverse((o) => {
    if (!o.isMesh) return;
    o.visible = false;
    o.layers.set(31);
  });
}

/**
 * Färgar materialzonerna på en klonad personmodell utifrån personens fält i fallets JSON.
 * Varje person får egna materialkloner så att färger inte delas mellan olika personer i samma rum.
 */
function fargaMaterial(rot, def) {
  const kvinna = def.kon === 'k';
  const rockFarg = def.rock || '#3b3a44';
  const byxFarg = def.byxor || (kvinna ? rockFarg : '#2a2a30');
  const skjortFarg = def.skjorta || '#efe6d2';
  const slipsFarg = def.slips || (def.rock ? rockFarg : '#2a2420');
  const harFarg = def.har || '#4a3420';
  const hudBas = def.hud || HUD[(def.seed || 0) % HUD.length];

  const klonade = new Map();
  const byt = (m) => {
    if (klonade.has(m)) return klonade.get(m);
    const nm = m.clone();
    const namn = (m.name || '').replace(/\.\d+$/, '');
    if (namn === 'rock') {
      nm.color.set(rockFarg);
      nm.roughness = 0.86;
    } else if (namn === 'byxor') {
      nm.color.set(byxFarg);
      nm.roughness = 0.88;
    } else if (namn === 'kjol') {
      nm.color.set(def.byxor || rockFarg);
      nm.roughness = 0.86;
    } else if (namn === 'skjorta') {
      nm.color.set(skjortFarg);
      nm.roughness = 0.82;
    } else if (namn === 'slips') {
      nm.color.set(slipsFarg);
      nm.roughness = 0.55;
    } else if (namn === 'har') {
      nm.color.set(harFarg);
      nm.transparent = false;
      nm.alphaTest = 0.35;
      nm.depthWrite = true;
      nm.side = THREE.DoubleSide;
      nm.roughness = 0.72;
    } else if (namn === 'hud') {
      // Håll ansiktstexturen naturlig: blanda försiktigt mot personens hudton.
      const c = new THREE.Color(hudBas);
      const ref = new THREE.Color('#e4bfa0');
      nm.color.setRGB(
        Math.min(1.12, 0.72 + 0.28 * (c.r / Math.max(0.1, ref.r))),
        Math.min(1.12, 0.72 + 0.28 * (c.g / Math.max(0.1, ref.g))),
        Math.min(1.12, 0.72 + 0.28 * (c.b / Math.max(0.1, ref.b))),
      );
      nm.roughness = 0.68;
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
      const f = mat(def.hattfarg || '#1e2433', { glans: 0.78 });
      cyl(acc, 0.110 * s, 0.104 * s, 0.068 * s, f, 0, 0.210 * s, 0.015 * s, 18);
      box(acc, 0.138 * s, 0.011 * s, 0.078 * s, mat('#111', { glans: 0.25 }), 0, 0.175 * s, 0.102 * s, 0.14);
      box(acc, 0.072 * s, 0.016 * s, 0.008 * s, massing(), 0, 0.216 * s, 0.112 * s);
    } else if (def.hatt === 'hatt') {
      const f = mat(def.hattfarg || '#2b2420', { glans: 0.85 });
      cyl(acc, 0.185 * s, 0.185 * s, 0.01 * s, f, 0, 0.185 * s, 0.01 * s, 22);
      cyl(acc, 0.092 * s, 0.106 * s, 0.108 * s, f, 0, 0.238 * s, 0.01 * s, 18);
      cyl(acc, 0.107 * s, 0.107 * s, 0.022 * s, mat('#1a1410', { glans: 0.7 }), 0, 0.198 * s, 0.01 * s, 18);
    } else if (def.hatt === 'sjalett') {
      const f = mat(def.hattfarg || '#5a2e2a', { glans: 0.88 });
      const k = sph(acc, 0.118 * s, f, 0, 0.155 * s, -0.052 * s, 16);
      k.scale.set(1.06, 0.96, 0.90);
      const knut = sph(acc, 0.042 * s, f, 0, 0.02 * s, -0.105 * s, 10);
      knut.scale.set(1.2, 0.8, 0.9);
    }
    if (def.glasogon) {
      const b = mat('#3a2a18', { glans: 0.3, metall: 0.65 });
      for (const sx of [-1, 1]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.020 * s, 0.0028 * s, 6, 16), b);
        ring.position.set(sx * 0.032 * s, 0.125 * s, 0.102 * s);
        acc.add(ring);
      }
      box(acc, 0.024 * s, 0.004 * s, 0.004 * s, b, 0, 0.129 * s, 0.104 * s);
    }
    if (def.skagg) {
      const hm = mat(harFarg, { glans: 0.88 });
      const haka = sph(acc, 0.056 * s, hm, 0, 0.032 * s, 0.064 * s, 14);
      haka.scale.set(1.08, 0.88, 0.78);
      const must = sph(acc, 0.024 * s, hm, 0, 0.068 * s, 0.101 * s, 12);
      must.scale.set(1.45, 0.36, 0.45);
    }
    if (acc.children.length) huvud.add(acc);
  }

  if (def.forklade && brost) {
    const f = new THREE.Group();
    box(f, 0.30, 0.56, 0.012, mat('#f2ede0', { glans: 0.9 }), 0, -0.22, 0.145);
    box(f, 0.34, 0.028, 0.016, mat('#e2dccd', { glans: 0.9 }), 0, 0.04, 0.148);
    brost.add(f);
  }

  if (def.spjalk) {
    const vad = rot.getObjectByName(def.spjalk === 'h' ? 'calf_r' : 'calf_l');
    if (vad) {
      const sp = new THREE.Group();
      const brada = mat('#b89868', { glans: 0.82 }), linne = mat('#e8e0cc', { glans: 0.92 });
      // Längs vadbenet (y = 0 vid knät, +y ned mot foten i benets koordinater)
      for (const s of [-1, 1]) box(sp, 0.022, 0.44, 0.072, brada, s * 0.078, 0.21, 0);
      for (const y of [0.06, 0.16, 0.26, 0.36]) cyl(sp, 0.088, 0.088, 0.045, linne, 0, y, 0, 12);
      vad.add(sp);
    }
  }
}

/**
 * Byter ut prefabens enkla figur mot en riktig riggad 3D-personmodell i den verkliga stilen.
 * Returnerar en uppdateringsfunktion `(t, kameraPos) => void` för subtil andning och blick, eller null.
 */
export async function ersattPerson(g, def) {
  let gltf;
  try {
    gltf = await laddaPersonModell(def.kon);
  } catch (e) {
    console.warn('Kunde inte ladda personmodellen', def.id, e);
    return null;
  }

  const modell = klonaSkelett(gltf.scene);
  fargaMaterial(modell, def);

  // Välj bakad pose: sittande, liggande (alltid avslappnad 'sta') eller en av två stående varianter utifrån seed.
  const pose = def.pose || 'sta';
  const klippNamn = pose === 'sitta' ? 'sitta' : pose === 'ligga' ? 'sta' : ((def.seed || 0) % 2 === 1 ? 'sta2' : 'sta');
  const klipp = gltf.animations?.find((a) => a.name === klippNamn) || gltf.animations?.[0];
  if (klipp) {
    const mixer = new THREE.AnimationMixer(modell);
    mixer.clipAction(klipp).play();
    mixer.update(0);
  }

  // Lägg till tillbehör på benen och rätta skuggor/raycast.
  laggTillbehor(modell, def);

  const yttre = new THREE.Group();
  yttre.add(modell);

  // Justera skalning lätt så modellen stämmer med rummets mått (prefab man ~1.72m, kvinna ~1.62m)
  const skala = def.kon === 'k' ? 1.0 : 0.955;
  modell.scale.setScalar(skala);

  if (pose === 'ligga') {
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
    if (def.interaktiv || def.funktion || def.gar_till) o.userData.interaktivId = def.id;
  });

  doljPrefab(g);
  g.add(yttre);

  // Liggande personer (t.ex. Johan på köksbänken eller offer) rör sig inte.
  if (pose === 'ligga') return null;

  const brost = modell.getObjectByName('spine_02');
  const huvud = modell.getObjectByName('head');
  const basBrost = brost ? brost.quaternion.clone() : null;
  const basHuvud = huvud ? huvud.quaternion.clone() : null;
  const qTmp = new THREE.Quaternion();
  const xAx = new THREE.Vector3(1, 0, 0);
  const yAx = new THREE.Vector3(0, 1, 0);
  const vLokal = new THREE.Vector3();
  const fas = (def.seed || 0) * 1.7;
  let aktuellBlick = 0;

  return (t, kameraPos) => {
    // Subtil andning i bröstkorgen
    if (brost && basBrost) {
      qTmp.setFromAxisAngle(xAx, Math.sin(t * 1.35 + fas) * 0.012);
      brost.quaternion.copy(basBrost).multiply(qTmp);
    }
    // Huvudet vänder sig svagt mot spelaren när man står framför och nära
    if (huvud && basHuvud && kameraPos) {
      vLokal.copy(kameraPos);
      g.worldToLocal(vLokal);
      const dist = Math.hypot(vLokal.x, vLokal.z);
      let mal = 0;
      if (dist < 4.0 && vLokal.z > 0.25) {
        const vinkel = Math.atan2(vLokal.x, vLokal.z);
        mal = Math.max(-0.42, Math.min(0.42, vinkel * 0.55));
      }
      aktuellBlick += (mal - aktuellBlick) * 0.08;
      qTmp.setFromAxisAngle(yAx, aktuellBlick);
      huvud.quaternion.copy(basHuvud).multiply(qTmp);
    }
  };
}
