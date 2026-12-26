// Geometri-medveten rumsinredning: tavlor, speglar, vägghyllor, lampetter, krukväxter,
// små hörnbord, mattor och lister – placerade deterministiskt utan att krocka med möbler,
// dörrar, fönster, ledtrådsmarkörer eller klick (raycast).
import * as THREE from '../../vendor/three/three.module.min.js';
import { mat, box, cyl, sph, plan, massing, DELADE, slaIhop, MORKTRA, MAHOGNY, TRA } from './foremal/grund.js';
import { prefabs } from './foremal/index.js';
import * as T from './texturer.js';
import { VERKLIG } from './stil.js';
import { INGEN_TRAFF, ejKlickbar, doljMesh, friaSpan as friaSpanBas } from './hjalp.js';
const laddaModell = (fil) => import('./modeller.js').then((m) => m.laddaModell(fil));
const friaSpan = (minU, maxU, blockerade) => friaSpanBas(minU, maxU, blockerade, 0.72);
const DORRTYPER = new Set(['dorr', 'kallardorr', 'kupedorr', 'mellandorr']);
const GOLVLEDTRAD = new Set(['fotspar', 'span', 'golvmarke', 'trampad_sno', 'snodriva', 'taeckt', 'byggplast']);
const BOCKER = ['#6a2a1a', '#2e3a4a', '#4a3a1a', '#3a4a2a', '#5a4630', '#7a5a2a'];

const KONST = {
  herrgard: [
    { fil: 'bilder/tavlor/landskap_herrgard.jpg', ori: 'L', seed: 10 },
    { fil: 'bilder/tavlor/portratt_dam.jpg', ori: 'P', seed: 11 },
    { fil: 'bilder/tavlor/portratt_herre.jpg', ori: 'P', seed: 12 },
    { fil: 'bilder/tavlor/stilleben_blommor.jpg', ori: 'L', seed: 13 },
    { fil: 'bilder/tavlor/stilleben_fiol.jpg', ori: 'P', seed: 14 },
    { fil: 'bilder/tavlor/landskap_skargard.jpg', ori: 'L', seed: 15 },
    { fil: 'bilder/tavlor/landskap_vinter.jpg', ori: 'L', seed: 16 },
    { fil: 'bilder/tavlor/karta_norden.jpg', ori: 'L', seed: 17 },
  ],
  teater: [
    { fil: 'bilder/tavlor/teater_scen.jpg', ori: 'L', seed: 20 },
    { fil: 'bilder/tavlor/portratt_dam.jpg', ori: 'P', seed: 21 },
    { fil: 'bilder/tavlor/stilleben_fiol.jpg', ori: 'P', seed: 22 },
    { fil: 'bilder/tavlor/landskap_stad.jpg', ori: 'L', seed: 23 },
    { fil: 'bilder/tavlor/stilleben_blommor.jpg', ori: 'L', seed: 24 },
  ],
  resa: [
    { fil: 'bilder/tavlor/karta_norden.jpg', ori: 'L', seed: 30 },
    { fil: 'bilder/tavlor/landskap_skargard.jpg', ori: 'L', seed: 31 },
    { fil: 'bilder/tavlor/landskap_vinter.jpg', ori: 'L', seed: 32 },
    { fil: 'bilder/tavlor/landskap_stad.jpg', ori: 'L', seed: 33 },
    { fil: 'bilder/tavlor/ritning_industri.jpg', ori: 'L', seed: 34 },
  ],
  kontor: [
    { fil: 'bilder/tavlor/karta_norden.jpg', ori: 'L', seed: 40 },
    { fil: 'bilder/tavlor/ritning_industri.jpg', ori: 'L', seed: 41 },
    { fil: 'bilder/tavlor/landskap_stad.jpg', ori: 'L', seed: 42 },
    { fil: 'bilder/tavlor/portratt_herre.jpg', ori: 'P', seed: 43 },
    { fil: 'bilder/tavlor/botanik_plansch.jpg', ori: 'P', seed: 44 },
  ],
  hem: [
    { fil: 'bilder/tavlor/landskap_herrgard.jpg', ori: 'L', seed: 50 },
    { fil: 'bilder/tavlor/botanik_plansch.jpg', ori: 'P', seed: 51 },
    { fil: 'bilder/tavlor/stilleben_blommor.jpg', ori: 'L', seed: 52 },
    { fil: 'bilder/tavlor/landskap_vinter.jpg', ori: 'L', seed: 53 },
    { fil: 'bilder/tavlor/landskap_skargard.jpg', ori: 'L', seed: 54 },
    { fil: 'bilder/tavlor/stilleben_fiol.jpg', ori: 'P', seed: 55 },
  ],
};

const bildLoader = new THREE.TextureLoader();
const bildCache = new Map();
const bildMatCache = new Map();

function laddaBild(fil) {
  if (!bildCache.has(fil)) {
    const p = bildLoader.loadAsync(fil).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      DELADE.add(t);
      return t;
    });
    p.catch(() => bildCache.delete(fil));
    bildCache.set(fil, p);
  }
  return bildCache.get(fil);
}

async function bildMaterial(fil) {
  if (!bildMatCache.has(fil)) {
    const p = laddaBild(fil).then((tex) => {
      const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, metalness: 0.02 });
      DELADE.add(m);
      return m;
    });
    p.catch(() => bildMatCache.delete(fil));
    bildMatCache.set(fil, p);
  }
  return bildMatCache.get(fil);
}

function spegelMaterial() {
  if (!bildMatCache.has('__spegel__')) {
    const tex = T.spegel();
    const m = VERKLIG
      ? new THREE.MeshStandardMaterial({ color: '#ffffff', map: tex, roughness: 0.16, metalness: 0.14, emissive: '#6e7b7e', emissiveMap: tex, emissiveIntensity: 0.32 })
      : mat('#ffffff', { map: tex });
    DELADE.add(m);
    bildMatCache.set('__spegel__', m);
  }
  return bildMatCache.get('__spegel__');
}

function rng(nyckel) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < nyckel.length; i++) {
    h ^= nyckel.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function skuggaDekor(rot, kasta = false) {
  rot.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = kasta;
    if (!kasta) o.userData.ejSkugga = true;
    o.receiveShadow = true;
  });
  return rot;
}

function rumProfil(fallId, rumId, rum) {
  if (rum.miljo === 'ute' || rum.tak === false) return null;
  if (rum.miljo === 'veranda') {
    return {
      tema: 'veranda',
      tillatVagg: new Set(['S']),
      skyddaVagg: new Set(),
      ingenMatta: true,
      ingaHorn: true,
      ingaLister: true,
    };
  }
  if (['tornet', 'lanternan', 'lindraget', 'undre', 'skidrummet', 'kupolen'].includes(rumId)) return null;

  let tema = 'hem';
  if (['sovrummet', 'matsalen', 'biblioteket', 'galleriet', 'balsalen', 'rokrummet', 'disponenten'].includes(rumId)) tema = 'herrgard';
  else if (['scenen', 'logerna'].includes(rumId)) tema = 'teater';
  else if (['kupe3', 'korridoren', 'restaurangvagnen', 'salongen'].includes(rumId)) tema = 'resa';
  else if (['urmakeriet', 'poliskammaren', 'stationen', 'vaxeln', 'arkivet', 'ritkontoret', 'kontoret', 'raknekammaren', 'verkstaden'].includes(rumId)) tema = 'kontor';

  const skyddaVagg = new Set();
  let ingenMatta = false, ingaHorn = false;
  if (fallId === 'brudskalen' && rumId === 'salen') skyddaVagg.add('S');
  if (fallId === 'lada-sju' && rumId === 'ritkontoret') skyddaVagg.add('N');
  if (fallId === 'sista-akten' && rumId === 'scenen') {
    skyddaVagg.add('W'); skyddaVagg.add('E'); skyddaVagg.add('S');
    ingenMatta = true; ingaHorn = true;
  }
  if (fallId === 'nyarsnatten-pa-vitanas' && rumId === 'galleriet') skyddaVagg.add('W');
  if (fallId === 'fjallgarden-1968' && rumId === 'lobbyn') ingenMatta = true;

  return { tema, tillatVagg: null, skyddaVagg, ingenMatta, ingaHorn, ingaLister: rum.vagg === 'sten' };
}

/** Bygger en enkel/klassisk flerskiktsram (vanlig stil, reserv och smäckra/moderna väggar). */
function byggEnkelTavla({ w, h, seed, motiv = 'malning', spegel = false, tjock = false, fargRam = null }) {
  const g = new THREE.Group();
  const ramFarg = spegel ? massing() : tjock ? mat(fargRam || MAHOGNY) : mat(fargRam || '#3a2412');
  const kant = spegel || tjock ? 0.055 : 0.036;
  const djup = spegel || tjock ? 0.042 : 0.028;
  const z = djup / 2 + 0.004;
  const dukTex = spegel ? T.spegel() : motiv === 'portratt' ? T.portratt(seed) : T.malning(seed);
  plan(g, w, h, spegel ? spegelMaterial() : mat('#ffffff', { map: dukTex }), 0, 0, z + 0.001);
  if (tjock || spegel) {
    // Tunn inre mässingslist
    const m = massing();
    box(g, w + 0.02, 0.012, djup * 0.7, m, 0, h / 2 + 0.005, z);
    box(g, w + 0.02, 0.012, djup * 0.7, m, 0, -h / 2 - 0.005, z);
    box(g, 0.012, h, djup * 0.7, m, -w / 2 - 0.005, 0, z);
    box(g, 0.012, h, djup * 0.7, m, w / 2 + 0.005, 0, z);
  }
  box(g, w + kant * 2, kant, djup, ramFarg, 0, h / 2 + kant / 2, z);
  box(g, w + kant * 2, kant, djup, ramFarg, 0, -h / 2 - kant / 2, z);
  box(g, kant, h, djup, ramFarg, -w / 2 - kant / 2, 0, z);
  box(g, kant, h, djup, ramFarg, w / 2 + kant / 2, 0, z);
  slaIhop(g);
  return g;
}

/**
 * Skapar en 3D-modellram (fancy_picture_frame_01/02) med ny egen duk eller spegel över canvas-boxen.
 * Originalets canvas-mesh döljs alltid så skeva UV:er i GLB-filen inte beskär bilden.
 */
async function bygg3DRam({ fil, w, h, bildFil = null, spegel = false, klickId = null }) {
  const original = await laddaModell(fil);
  const klon = original.clone();
  let canvasMesh = null;
  klon.traverse((o) => {
    if (o.isMesh && o.material?.name?.includes('canvas')) canvasMesh = o;
  });
  klon.updateMatrixWorld(true);
  if (canvasMesh) {
    const cb = new THREE.Box3().setFromObject(canvasMesh);
    canvasMesh.visible = false;
    canvasMesh.layers.set(31);
    const cw = Math.max(0.05, cb.max.x - cb.min.x);
    const ch = Math.max(0.05, cb.max.y - cb.min.y);
    const matDuk = spegel ? spegelMaterial() : await bildMaterial(bildFil);
    const duk = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), matDuk);
    duk.position.set((cb.min.x + cb.max.x) / 2, (cb.min.y + cb.max.y) / 2, cb.max.z + 0.002);
    klon.add(duk);
  } else if (spegel) {
    const ob = new THREE.Box3().setFromObject(klon);
    const os = ob.getSize(new THREE.Vector3());
    const x0 = ob.min.x + os.x * 0.08, x1 = ob.max.x - os.x * 0.08;
    const y0 = ob.min.y + os.y * 0.055, yTop = ob.max.y - os.y * 0.065, yS = ob.min.y + os.y * 0.72;
    const cx = (x0 + x1) / 2, rx = (x1 - x0) / 2, ry = Math.max(0.01, yTop - yS);
    const shape = new THREE.Shape();
    shape.moveTo(x0, y0);
    shape.lineTo(x1, y0);
    shape.lineTo(x1, yS);
    shape.absellipse(cx, yS, rx, ry, 0, Math.PI, false, 0);
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape, 24);
    const uv = geo.attributes.uv;
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) - x0) / Math.max(0.001, x1 - x0), (pos.getY(i) - y0) / Math.max(0.001, yTop - y0));
    }
    uv.needsUpdate = true;
    const duk = new THREE.Mesh(geo, spegelMaterial());
    duk.position.z = ob.min.z + os.z * 0.52;
    klon.add(duk);
  }
  klon.updateMatrixWorld(true);
  const fb = new THREE.Box3().setFromObject(klon);
  const fs = fb.getSize(new THREE.Vector3());
  const fc = fb.getCenter(new THREE.Vector3());
  const sx = w / Math.max(0.05, fs.x);
  const sy = h / Math.max(0.05, fs.y);
  const sz = (sx + sy) / 2;
  klon.scale.set(sx, sy, sz);
  klon.position.set(-fc.x * sx, -fc.y * sy, -fb.min.z * sz + 0.005);
  klon.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = false;
    o.receiveShadow = true;
    if (klickId) o.userData.interaktivId = klickId;
    else o.raycast = INGEN_TRAFF;
  });
  return klon;
}

/** Bygger en dekorativ vägghylla med små böcker och en liten vas eller ljusstake. */
function byggVagghylla(r) {
  const g = new THREE.Group();
  const W = 0.78, D = 0.17, Tt = 0.026;
  const tra = mat(MORKTRA);
  box(g, W, Tt, D, tra, 0, 0, D / 2 + 0.004);
  for (const sx of [-1, 1]) {
    box(g, 0.032, 0.11, D * 0.82, tra, sx * (W / 2 - 0.12), -0.068, D * 0.41 + 0.004);
  }
  // 5-6 små stående böcker på vänstra sidan
  let x = -W / 2 + 0.06;
  const nBocker = 5 + Math.floor(r() * 2);
  for (let i = 0; i < nBocker; i++) {
    const bw = 0.026 + r() * 0.014, bh = 0.14 + r() * 0.06;
    box(g, bw, bh, 0.13, mat(BOCKER[Math.floor(r() * BOCKER.length)]), x + bw / 2, Tt / 2 + bh / 2, D * 0.48 + 0.004);
    x += bw + 0.004;
  }
  // Ett lutat bokstöd / lutande bok
  const lut = box(g, 0.026, 0.16, 0.13, mat(BOCKER[Math.floor(r() * BOCKER.length)]), x + 0.035, Tt / 2 + 0.075, D * 0.48 + 0.004);
  lut.rotation.z = 0.25;
  // Liten dekorvas eller mässingsljusstake på högra sidan
  if (r() < 0.5) {
    cyl(g, 0.032, 0.042, 0.14, mat('#3d5a58'), W / 2 - 0.14, Tt / 2 + 0.07, D * 0.52 + 0.004, 10);
    cyl(g, 0.018, 0.032, 0.03, mat('#3d5a58'), W / 2 - 0.14, Tt / 2 + 0.155, D * 0.52 + 0.004, 10);
  } else {
    cyl(g, 0.038, 0.046, 0.02, massing(), W / 2 - 0.14, Tt / 2 + 0.01, D * 0.52 + 0.004, 10);
    cyl(g, 0.012, 0.014, 0.11, massing(), W / 2 - 0.14, Tt / 2 + 0.075, D * 0.52 + 0.004, 8);
    cyl(g, 0.01, 0.01, 0.07, mat('#f2ead8'), W / 2 - 0.14, Tt / 2 + 0.165, D * 0.52 + 0.004, 8);
  }
  slaIhop(g);
  skuggaDekor(g, false);
  ejKlickbar(g);
  return g;
}

/** Diskret dekorativ vägglampett (inga extra PointLight för mobilprestandans skull). */
function byggLampett() {
  const g = new THREE.Group();
  const m = massing();
  box(g, 0.045, 0.13, 0.02, m, 0, 0, 0.014);
  cyl(g, 0.009, 0.009, 0.08, m, 0, 0.01, 0.055, 6).rotation.x = Math.PI / 2;
  cyl(g, 0.035, 0.048, 0.085, mat('#f8e8c4', { emissive: '#b88230', transparent: true, opacity: 0.92 }), 0, 0.055, 0.105, 8);
  const gloria = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.64),
    new THREE.MeshBasicMaterial({ map: T.ljusgloria(), transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  gloria.position.set(0, 0.055, 0.008);
  gloria.userData.gloria = true;
  gloria.userData.basOp = 0.22;
  g.add(gloria);
  skuggaDekor(g, false);
  ejKlickbar(g);
  return g;
}

/** Uppgraderar befintliga icke-modellerade tavlor och oljeporträtt i VERKLIG stil (rör ej foto). */
function uppgraderaTavlor(objPoster, jobb, rumId = null, aktiv = () => true) {
  if (!VERKLIG) return;
  let portrattNr = 0;
  for (const { def, grupp } of objPoster) {
    if (def.typ !== 'tavla' || def.modell || def.motiv === 'foto') continue;
    const [w, h] = def.storlek || [1, 0.7];
    const seed = def.seed || 71;
    const klickId = (def.interaktiv || def.funktion || def.gar_till) ? (rumId ? `${rumId}:${def.id}` : def.id) : null;
    if (def.motiv === 'portratt') {
      const bildFil = (portrattNr++ % 2 === 0) ? 'bilder/tavlor/portratt_dam.jpg' : 'bilder/tavlor/portratt_herre.jpg';
      jobb.push(bygg3DRam({ fil: 'modeller/fancy_picture_frame_02.glb', w, h, bildFil, klickId }).then((ny) => {
        if (!aktiv()) return;
        doljMesh(grupp);
        grupp.add(ny);
      }).catch(() => {}));
    } else {
      // Liggande klassisk tavla utan GLB (t.ex. fastskruvade tavlan i fall 2) – byt bara dukbild om det laddas rent
      const urval = ['bilder/tavlor/landskap_vinter.jpg', 'bilder/tavlor/landskap_skargard.jpg', 'bilder/tavlor/landskap_herrgard.jpg'];
      const fil = urval[Math.abs(seed) % urval.length];
      jobb.push(bildMaterial(fil).then((mNy) => {
        if (!aktiv()) return;
        grupp.traverse((o) => {
          if (o.isMesh && o.material?.map) {
            o.material = mNy;
            if (klickId) o.userData.interaktivId = klickId;
          }
        });
      }).catch(() => {}));
    }
  }
}

/** Bygger golvlister, bröstlister och hörnlister i ett sammanslaget ritanrop, klippta vid dörrar/fönster. */
function byggLister(scen, rum, vaggMeta, objPoster, harPanel) {
  const W = rum.bredd, D = rum.djup, H = rum.hojd || 3;
  const g = new THREE.Group();
  const aoGrupp = new THREE.Group();
  const aoTex = T.aoRemsa();
  const aoMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0.30, depthWrite: false });
  const harHornAo = rum.tak !== false && rum.miljo !== 'ute' && rum.miljo !== 'veranda';
  const hornAoMat = harHornAo ? new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0.24, depthWrite: false }) : null;
  const panFarg = rum.panel && typeof rum.panel === 'string' ? rum.panel : rum.panelfarg || '#4a2e18';
  const listFarg = '#' + new THREE.Color(panFarg).multiplyScalar(0.65).getHexString();
  const listMat = mat(listFarg);
  const zGolv = harPanel ? 0.041 : 0.011;
  const dGolv = 0.022;

  for (const wMeta of vaggMeta) {
    const golvBlock = [];
    const brostBlock = [];
    for (const { def, box: b } of objPoster) {
      const nMin = wMeta.perp === 'z' ? b.min.z : b.min.x;
      const nMax = wMeta.perp === 'z' ? b.max.z : b.max.x;
      const dist = wMeta.normalDir > 0 ? nMin - wMeta.wallPos : wMeta.wallPos - nMax;
      if (dist > 0.45) continue;

      if (DORRTYPER.has(def.typ)) {
        const halv = def.typ === 'mellandorr' ? 0.37 : def.typ === 'kupedorr' ? 0.5 : 0.62;
        const cu = wMeta.axis === 'x' ? (def.pos?.[0] || 0) : (def.pos?.[2] || 0);
        golvBlock.push([cu - halv, cu + halv]);
        brostBlock.push([cu - halv, cu + halv]);
        continue;
      }

      const uMin = (wMeta.axis === 'x' ? b.min.x : b.min.z) - 0.04;
      const uMax = (wMeta.axis === 'x' ? b.max.x : b.max.z) + 0.04;
      if (b.min.y < 0.25 && ['eldstad', 'kakelugn', 'rida', 'panelhal', 'lanternglas', 'spiraltrappa', 'bokhylla', 'skank'].includes(def.typ)) {
        golvBlock.push([uMin, uMax]);
      }
      if (b.min.y < 1.05 && b.max.y > 0.8 && ['fonster', 'dagfonster', 'stormfonster', 'lucka', 'eldstad', 'kakelugn', 'rida', 'panelhal', 'lanternglas', 'bokhylla', 'skank'].includes(def.typ)) {
        brostBlock.push([uMin, uMax]);
      }
    }

    const vaggAo = new THREE.Group();
    vaggAo.position.set(wMeta.axis === 'x' ? 0 : wMeta.wallPos, 0, wMeta.perp === 'z' ? wMeta.wallPos : 0);
    vaggAo.rotation.y = wMeta.ry;
    aoGrupp.add(vaggAo);

    const lHalv = wMeta.L / 2 - 0.045;
    for (const [a, b] of friaSpan(-lHalv, lHalv, golvBlock)) {
      const seg = b - a;
      if (seg < 0.12) continue;
      const u = (a + b) / 2;
      const m = box(g, seg, 0.11, dGolv, listMat,
        wMeta.axis === 'x' ? u : wMeta.wallPos + wMeta.normalDir * zGolv,
        0.055,
        wMeta.perp === 'z' ? wMeta.wallPos + wMeta.normalDir * zGolv : u);
      m.rotation.y = wMeta.ry;
      // Diskret golv-AO längs fria väggsegment (lämnar dörröppningar rena)
      const ao = new THREE.Mesh(new THREE.PlaneGeometry(seg, 0.28), aoMat);
      ao.rotation.x = -Math.PI / 2;
      ao.position.set(wMeta.id === 'S' || wMeta.id === 'W' ? -u : u, 0.004, 0.14);
      vaggAo.add(ao);
    }
    if (rum.tak !== false) {
      const takAo = new THREE.Mesh(new THREE.PlaneGeometry(wMeta.L, 0.24), aoMat);
      takAo.rotation.set(Math.PI / 2, 0, Math.PI);
      takAo.position.set(0, H - 0.005, 0.12);
      vaggAo.add(takAo);
    }
    // Vertikal hörn-AO dikt mot tapeten (ovanför bröstpanelen när sådan finns, som redan har egna hörnlister).
    // aoRemsa() har mörk kant vid lokal +Y (v=1): rotation.z = +PI/2 lägger +Y mot -X, -PI/2 lägger +Y mot +X.
    if (hornAoMat) {
      const hornBredd = 0.32;
      const zHorn = 0.006;
      const yStart = harPanel ? 0.92 : 0;
      const hHorn = Math.max(0.2, H - yStart);
      const yMid = yStart + hHorn / 2;
      const inv = wMeta.id === 'S' || wMeta.id === 'W';
      const tacker = (uMin, uMax) => golvBlock.some(([ba, bb]) => ba <= uMax && bb >= uMin);
      const vMin = inv ? wMeta.L / 2 - 0.35 : -wMeta.L / 2;
      const vMax = inv ? wMeta.L / 2 : -wMeta.L / 2 + 0.35;
      if (!tacker(vMin, vMax)) {
        const van = new THREE.Mesh(new THREE.PlaneGeometry(hHorn, hornBredd), hornAoMat);
        van.rotation.z = Math.PI / 2;
        van.position.set(-wMeta.L / 2 + hornBredd / 2, yMid, zHorn);
        vaggAo.add(van);
      }
      const hMin = inv ? -wMeta.L / 2 : wMeta.L / 2 - 0.35;
      const hMax = inv ? -wMeta.L / 2 + 0.35 : wMeta.L / 2;
      if (!tacker(hMin, hMax)) {
        const hog = new THREE.Mesh(new THREE.PlaneGeometry(hHorn, hornBredd), hornAoMat);
        hog.rotation.z = -Math.PI / 2;
        hog.position.set(wMeta.L / 2 - hornBredd / 2, yMid, zHorn);
        vaggAo.add(hog);
      }
    }
    if (harPanel) {
      for (const [a, b] of friaSpan(-lHalv, lHalv, brostBlock)) {
        const seg = b - a;
        if (seg < 0.18) continue;
        const u = (a + b) / 2;
        const m = box(g, seg, 0.042, 0.046, listMat,
          wMeta.axis === 'x' ? u : wMeta.wallPos + wMeta.normalDir * 0.025,
          0.905,
          wMeta.perp === 'z' ? wMeta.wallPos + wMeta.normalDir * 0.025 : u);
        m.rotation.y = wMeta.ry;
      }
    }
  }

  // Hörnlister i panelhöjd när bröstning finns (inga mörka vertikala ränder tvärs över ljus tapet)
  if (harPanel) {
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        box(g, 0.042, 0.92, 0.042, listMat, sx * (W / 2 - 0.021), 0.46, sz * (D / 2 - 0.021));
      }
    }
  }
  slaIhop(g);
  skuggaDekor(g, false);
  ejKlickbar(g);
  scen.add(g);
  skuggaDekor(aoGrupp, false);
  ejKlickbar(aoGrupp);
  scen.add(aoGrupp);
}

const SKIP_SKUGGA = new Set([
  'person', 'matta', 'dorr', 'kallardorr', 'kupedorr', 'mellandorr',
  'fonster', 'dagfonster', 'tagfonster', 'stormfonster', 'lanternglas', 'lucka',
  'racke', 'kuliss', 'rida', 'panelhal', 'bjork', 'stolpe',
  'fotspar', 'span', 'golvmarke', 'trampad_sno', 'snodriva', 'taeckt', 'byggplast',
]);

/** Slår ihop mjuka rektangulära kontaktskuggor under golvmöbler till ett enda ritanrop per rum. */
function byggKontaktskuggor(scen, rum, objPoster) {
  if (!VERKLIG || rum.miljo === 'ute') return;
  const W = rum.bredd, D = rum.djup;
  const golvTyp = typeof rum.golv === 'object' ? rum.golv.typ : 'tra';
  const op = golvTyp === 'sno' ? 0.20 : 0.34;
  const pos = [], uvs = [], idx = [];
  let n = 0;
  for (const { def, box: b } of objPoster) {
    if (!b || b.isEmpty() || SKIP_SKUGGA.has(def.typ)) continue;
    if (b.min.y >= 0.08 || b.max.y <= 0.24) continue;
    const w = b.max.x - b.min.x, d = b.max.z - b.min.z;
    if (w < 0.24 || d < 0.24 || w > 5.6 || d > 5.6) continue;
    const x0 = Math.max(-W / 2 + 0.02, b.min.x - 0.10);
    const x1 = Math.min(W / 2 - 0.02, b.max.x + 0.10);
    const z0 = Math.max(-D / 2 + 0.02, b.min.z - 0.10);
    const z1 = Math.min(D / 2 - 0.02, b.max.z + 0.10);
    if (x1 - x0 < 0.12 || z1 - z0 < 0.12) continue;
    const y = 0.003;
    pos.push(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    const v = n * 4;
    idx.push(v, v + 2, v + 1, v, v + 3, v + 2);
    n++;
  }
  if (!n) return;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: T.skuggaRekt(), transparent: true, opacity: op, depthWrite: false }));
  m.userData.ejSkugga = true;
  m.raycast = INGEN_TRAFF;
  scen.add(m);
}

/**
 * Inreder ett 3D-rum utifrån dess tema, storlek och befintliga föremål.
 * Returnerar en lista av Promise-jobb som `Rum3D.visaNarKlart` väntar in innan rummet visas.
 */
export function inredRum(scen, rum, { fallId = null, rumId = null, objPoster = [], interaktiva = new Map(), kollisioner = [], mobil = false, husLage = false, aktiv = () => true } = {}) {
  const profil = rumProfil(fallId, rumId, rum);
  if (!profil) {
    byggKontaktskuggor(scen, rum, objPoster);
    return [];
  }

  const jobb = [];
  const W = rum.bredd, D = rum.djup, H = rum.hojd || 3;
  const r = rng(`${fallId || ''}:${rumId || ''}:${W}x${D}`);

  uppgraderaTavlor(objPoster, jobb, husLage ? rumId : null, aktiv);

  const vaggMeta = [
    { id: 'N', axis: 'x', perp: 'z', wallPos: -D / 2, normalDir: 1, ry: 0, L: W },
    { id: 'S', axis: 'x', perp: 'z', wallPos: D / 2, normalDir: -1, ry: Math.PI, L: W },
    { id: 'W', axis: 'z', perp: 'x', wallPos: -W / 2, normalDir: 1, ry: Math.PI / 2, L: D },
    { id: 'E', axis: 'z', perp: 'x', wallPos: W / 2, normalDir: -1, ry: -Math.PI / 2, L: D },
  ];

  // 1. Lister (golv, bröst och hörn) samt kontaktskuggor under möbler
  if (!profil.ingaLister) {
    byggLister(scen, rum, vaggMeta, objPoster, rum.panel !== false);
  }
  byggKontaktskuggor(scen, rum, objPoster);

  // 2. Väggdekorationer (tavlor, speglar, vägghyllor, lampetter)
  const konstLista = [...(KONST[profil.tema] || KONST.hem)];
  for (let i = konstLista.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [konstLista[i], konstLista[j]] = [konstLista[j], konstLista[i]];
  }
  let konstIdx = 0;
  let harSpegel = false, harHylla = false;
  let dekorAntal = 0;
  const maxDekor = Math.max(W, D) >= 10 ? 12 : Math.max(W, D) >= 6 ? 8 : 5;
  const kompakt = H < 2.75 || W < 3.4 || D < 3.4;
  const pampig = H >= 4.0;
  const korridor = Math.min(W, D) < 2.5;
  const basY = pampig ? (H >= 5 ? 2.15 : 1.85) : kompakt ? 1.56 : 1.66;

  // Förbered vägglampor som redan finns så vi inte sätter dekorlampetter bredvid dem
  const befintligaLampor = objPoster.filter(({ def }) => def.typ === 'vagglampa' || def.typ === 'kandelaber');

  for (const wMeta of vaggMeta) {
    if (dekorAntal >= maxDekor) break;
    if (profil.tillatVagg && !profil.tillatVagg.has(wMeta.id)) continue;
    if (profil.skyddaVagg.has(wMeta.id)) continue;

    // Verandan får bara en diskret mässingslampett bredvid dörren på S-väggen
    const blockerade = [];
    const lagaMobler = [];
    for (const { def, box: b } of objPoster) {
      const nMin = wMeta.perp === 'z' ? b.min.z : b.min.x;
      const nMax = wMeta.perp === 'z' ? b.max.z : b.max.x;
      const dist = wMeta.normalDir > 0 ? nMin - wMeta.wallPos : wMeta.wallPos - nMax;
      if (dist > 0.62) continue;
      const uMin = wMeta.axis === 'x' ? b.min.x : b.min.z;
      const uMax = wMeta.axis === 'x' ? b.max.x : b.max.z;
      const hog = b.max.y > 1.38 || ['dorr', 'kallardorr', 'kupedorr', 'mellandorr', 'fonster', 'tagfonster', 'dagfonster', 'stormfonster', 'lanternglas', 'lucka', 'tavla', 'tavelkarta', 'skylt', 'vagglampa', 'vaggur', 'bokhylla', 'skank', 'person', 'gobelang', 'rustning', 'pelare', 'eldstad', 'kakelugn', 'kamin', 'vedspis', 'rida'].includes(def.typ);
      if (hog) {
        const pad = (def.typ === 'tavla' || def.typ === 'tavelkarta') ? 0.34 : 0.24;
        blockerade.push([uMin - pad, uMax + pad]);
      } else if (b.max.y >= 0.5) {
        lagaMobler.push([uMin - 0.15, uMax + 0.15, b.max.y]);
      }
    }
    for (const post of interaktiva.values()) {
      const hp = post.halo.position;
      const n = wMeta.perp === 'z' ? hp.z : hp.x;
      const dist = Math.abs(n - wMeta.wallPos);
      if (dist < 0.72 && hp.y > 1.0) {
        const u = wMeta.axis === 'x' ? hp.x : hp.z;
        blockerade.push([u - 0.34, u + 0.34]);
      }
    }

    const marginal = korridor ? 0.45 : 0.42;
    const lediga = friaSpan(-wMeta.L / 2 + marginal, wMeta.L / 2 - marginal, blockerade);
    for (const [s0, s1] of lediga) {
      if (dekorAntal >= maxDekor) break;
      const spanLen = s1 - s0;

      if (profil.tema === 'veranda') {
        if (spanLen >= 0.75) {
          const u = (s0 + s1) / 2;
          const lamp = byggLampett();
          lamp.position.set(wMeta.axis === 'x' ? u : wMeta.wallPos, 1.85, wMeta.perp === 'z' ? wMeta.wallPos : u);
          lamp.rotation.y = wMeta.ry;
          scen.add(lamp);
          dekorAntal++;
        }
        continue;
      }

      const steg = pampig ? 2.5 : korridor ? 2.1 : 1.78;
      const nPlatser = spanLen >= steg * 2.1 ? Math.min(3, Math.floor(spanLen / steg)) : spanLen >= 0.78 ? 1 : 0;
      if (!nPlatser) continue;

      for (let pi = 0; pi < nPlatser; pi++) {
        if (dekorAntal >= maxDekor) break;
        const u = nPlatser === 1 ? (s0 + s1) / 2 : s0 + (spanLen * (pi + 0.5)) / nPlatser;
        const maxPlatsBredd = spanLen / nPlatser - 0.24;

        // Välj typ av dekoration
        let sort = 'tavla';
        if (!korridor && !harSpegel && ['herrgard', 'hem', 'teater'].includes(profil.tema) && r() < 0.28) {
          sort = 'spegel';
        } else if (!korridor && !harHylla && ['hem', 'kontor'].includes(profil.tema) && spanLen >= 1.15 && r() < 0.25) {
          sort = 'hylla';
        }

        let w, h, cy = basY;
        let kSpec = null;
        if (sort === 'spegel') {
          [w, h] = pampig ? [0.86, 1.2] : kompakt ? [0.54, 0.78] : [0.66, 0.94];
          if (w > maxPlatsBredd) sort = 'tavla';
          else harSpegel = true;
        }
        if (sort === 'hylla') {
          w = 0.78; h = 0.34; cy = Math.min(1.62, H - 0.55);
          if (w + 0.1 > maxPlatsBredd || korridor) sort = 'tavla';
          else harHylla = true;
        }
        if (sort === 'tavla') {
          kSpec = konstLista[konstIdx % konstLista.length];
          konstIdx++;
          const P = kSpec.ori === 'P';
          [w, h] = korridor
            ? (P ? [0.46, 0.62] : [0.64, 0.48])
            : pampig
              ? (P ? [0.88, 1.18] : [1.32, 0.98])
              : kompakt
                ? (P ? [0.54, 0.72] : [0.76, 0.56])
                : (P ? [0.66, 0.88] : [0.96, 0.72]);
          if (w > maxPlatsBredd) {
            const sk = Math.min(1, maxPlatsBredd / w);
            if (sk < 0.68) continue;
            w *= sk; h *= sk;
          }
        }

        // Kontrollera att inget lågt skåp/bord/lampa under dekorationen krockar
        let maxYUnder = 0;
        for (const [m0, m1, my] of lagaMobler) {
          if (u + w / 2 > m0 && u - w / 2 < m1) maxYUnder = Math.max(maxYUnder, my);
        }
        if (maxYUnder > 0.6) {
          cy = Math.max(cy, maxYUnder + h / 2 + 0.2);
          if (sort === 'hylla' && maxYUnder > 0.9) continue;
        }
        if (cy + h / 2 > H - 0.18 || cy - h / 2 < 0.96) continue;

        const wx = wMeta.axis === 'x' ? u : wMeta.wallPos;
        const wz = wMeta.perp === 'z' ? wMeta.wallPos : u;

        if (sort === 'hylla') {
          const hy = byggVagghylla(r);
          hy.position.set(wx, cy - 0.05, wz);
          hy.rotation.y = wMeta.ry;
          scen.add(hy);
          dekorAntal++;
          continue;
        }

        const arSpegel = sort === 'spegel';
        const glb = arSpegel && (profil.tema === 'herrgard' || profil.tema === 'teater')
          ? 'modeller/ornate_mirror_01.glb'
          : (arSpegel || kSpec.ori === 'P' ? 'modeller/fancy_picture_frame_02.glb' : 'modeller/fancy_picture_frame_01.glb');
        const anvandGLB = VERKLIG && !korridor && (profil.tema === 'herrgard' || profil.tema === 'teater' || arSpegel || r() < 0.45);
        const fargRam = profil.tema === 'kontor' ? '#3a2618' : profil.tema === 'resa' ? MAHOGNY : '#4a2e18';

        const hallare = new THREE.Group();
        hallare.position.set(wx, cy, wz);
        hallare.rotation.y = wMeta.ry;
        const tjockRam = profil.tema === 'herrgard' || profil.tema === 'teater' || profil.tema === 'resa' || rum.vagg === 'trapanel' || rum.verklig_vagg === 'tra';
        const reserv = byggEnkelTavla({
          w, h, seed: kSpec?.seed || 75, motiv: kSpec?.ori === 'P' ? 'portratt' : 'malning',
          spegel: arSpegel, tjock: tjockRam, fargRam,
        });
        ejKlickbar(reserv);
        skuggaDekor(reserv, false);
        hallare.add(reserv);
        scen.add(hallare);
        dekorAntal++;

        if (VERKLIG) {
          if (anvandGLB) {
            jobb.push(bygg3DRam({ fil: glb, w, h, bildFil: arSpegel ? null : kSpec.fil, spegel: arSpegel }).then((ram3D) => {
              if (!aktiv()) return;
              reserv.visible = false;
              hallare.add(ram3D);
            }).catch(() => {}));
          } else if (!arSpegel) {
            jobb.push(bildMaterial(kSpec.fil).then((mNy) => {
              if (!aktiv()) return;
              reserv.traverse((o) => { if (o.isMesh && o.material?.map) o.material = mNy; });
            }).catch(() => {}));
          }
        }

        // På breda fria väggpartier i herrgård/teater: lägg till ett par dämpade lampetter vid mittavlan
        if (nPlatser === 1 && spanLen >= 2.25 && ['herrgard', 'teater'].includes(profil.tema) && dekorAntal + 2 <= maxDekor + 2) {
          const offset = w / 2 + 0.34;
          for (const side of [-1, 1]) {
            const lu = u + side * offset;
            if (lu - 0.15 < s0 || lu + 0.15 > s1) continue;
            const lx = wMeta.axis === 'x' ? lu : wMeta.wallPos;
            const lz = wMeta.perp === 'z' ? wMeta.wallPos : lu;
            const naraBef = befintligaLampor.some(({ box: b }) => {
              const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2;
              return Math.hypot(cx - lx, cz - lz) < 1.3;
            });
            if (naraBef) continue;
            const lamp = byggLampett();
            lamp.position.set(lx, cy + 0.05, lz);
            lamp.rotation.y = wMeta.ry;
            scen.add(lamp);
          }
        }
      }
    }
  }

  // 3. Matta / gångmatta på golvet (endast om golvet saknar matta och saknar golvledtrådar)
  const harMatta = objPoster.some(({ def }) => def.typ === 'matta');
  const harGolvLedtrad = objPoster.some(({ def }) => GOLVLEDTRAD.has(def.typ));
  if (!harMatta && !harGolvLedtrad && !profil.ingenMatta && W >= 2.5 && D >= 3.2) {
    let mw, md, variant;
    if (W <= 3.1 && D >= 5.0) {
      mw = 0.95; md = D - 1.5; variant = 2;
    } else {
      mw = Math.min(W - 1.3, 3.6);
      md = Math.min(D - 1.3, 3.2);
      variant = profil.tema === 'herrgard' || profil.tema === 'teater' ? 0 : profil.tema === 'kontor' || profil.tema === 'resa' ? 2 : 1;
    }
    const mg = new THREE.Mesh(
      new THREE.PlaneGeometry(mw, md),
      mat('#ffffff', { map: T.matta(variant), glans: 0.9 }),
    );
    mg.rotation.x = -Math.PI / 2;
    mg.position.set(0, 0.005, 0);
    mg.receiveShadow = true;
    mg.castShadow = false;
    mg.userData.ejSkugga = true;
    mg.raycast = INGEN_TRAFF;
    scen.add(mg);
  }

  // 4. Hörnväxter och små hörnbord i säkra hörn
  if (!profil.ingaHorn && W >= 3.8 && D >= 3.6) {
    const startPos = rum.start?.pos || [0, 0];
    const dorrar = objPoster.filter(({ def }) => DORRTYPER.has(def.typ));
    const hornen = [
      [-1, -1, ['N', 'W']],
      [1, 1, ['S', 'E']],
      [1, -1, ['N', 'E']],
      [-1, 1, ['S', 'W']],
    ];
    const godkanda = [];
    for (const [sx, sz, vaggar] of hornen) {
      if (vaggar.some((v) => profil.skyddaVagg.has(v))) continue;
      const hx = sx * (W / 2 - 0.38), hz = sz * (D / 2 - 0.38);
      if (Math.hypot(hx - startPos[0], hz - startPos[1]) < 1.55) continue;
      if (dorrar.some(({ box: b }) => Math.hypot((b.min.x + b.max.x) / 2 - hx, (b.min.z + b.max.z) / 2 - hz) < 1.55)) continue;
      const naraObjekt = objPoster.some(({ def, box: b }) => {
        if (def.typ === 'matta' || GOLVLEDTRAD.has(def.typ)) return false;
        return hx > b.min.x - 0.45 && hx < b.max.x + 0.45 && hz > b.min.z - 0.45 && hz < b.max.z + 0.45;
      });
      if (naraObjekt) continue;
      let naraHalo = false;
      for (const post of interaktiva.values()) {
        const hp = post.halo.position;
        if (Math.hypot(hp.x - hx, hp.z - hz) < 1.25) { naraHalo = true; break; }
      }
      if (naraHalo) continue;
      godkanda.push([hx, hz]);
    }

    // Högst 1 krukväxt, plus 1 litet hörnbord med vas i stora herrgårdssalar
    if (godkanda.length > 0) {
      const [vx, vz] = godkanda[0];
      const vg = prefabs.krukvaxt({}).grupp;
      vg.position.set(vx, 0, vz);
      ejKlickbar(vg);
      skuggaDekor(vg, !mobil);
      scen.add(vg);
      kollisioner.push({ minX: vx - 0.2, maxX: vx + 0.2, minZ: vz - 0.2, maxZ: vz + 0.2 });

      if (VERKLIG) {
        jobb.push(laddaModell('modeller/potted_plant_02.glb').then((orig) => {
          if (!aktiv()) return;
          const m = orig.clone();
          const b = new THREE.Box3().setFromObject(m);
          const s = 0.92 / Math.max(0.1, b.max.y - b.min.y);
          m.scale.setScalar(s);
          const c = b.getCenter(new THREE.Vector3());
          m.position.set(-c.x * s, -b.min.y * s, -c.z * s);
          doljMesh(vg);
          m.traverse((o) => { if (o.isMesh) { o.castShadow = !mobil; o.receiveShadow = true; o.raycast = INGEN_TRAFF; } });
          vg.add(m);
        }).catch(() => {}));
      }

      if (godkanda.length > 1 && profil.tema === 'herrgard' && W >= 6.0 && D >= 5.0) {
        const [bx, bz] = godkanda[1];
        const bg = new THREE.Group();
        bg.position.set(bx, 0, bz);
        const bordPref = prefabs.bord({ storlek: [0.42, 0.72, 0.42], rund: true, farg: TRA }).grupp;
        const vasPref = prefabs.vas({}).grupp;
        vasPref.position.y = 0.72;
        bg.add(bordPref, vasPref);
        ejKlickbar(bg);
        skuggaDekor(bg, !mobil);
        scen.add(bg);
        kollisioner.push({ minX: bx - 0.2, maxX: bx + 0.2, minZ: bz - 0.2, maxZ: bz + 0.2 });

        if (VERKLIG) {
          jobb.push(Promise.all([
            laddaModell('modeller/side_table_tall_01.glb'),
            laddaModell('modeller/antique_ceramic_vase_01.glb'),
          ]).then(([bordOrig, vasOrig]) => {
            if (!aktiv()) return;
            const bm = bordOrig.clone();
            const bb = new THREE.Box3().setFromObject(bm);
            const bs = 0.72 / Math.max(0.1, bb.max.y - bb.min.y);
            bm.scale.setScalar(bs);
            const bc = bb.getCenter(new THREE.Vector3());
            bm.position.set(-bc.x * bs, -bb.min.y * bs, -bc.z * bs);

            const vm = vasOrig.clone();
            const vb = new THREE.Box3().setFromObject(vm);
            const vs = 0.34 / Math.max(0.1, vb.max.y - vb.min.y);
            vm.scale.setScalar(vs);
            const vc = vb.getCenter(new THREE.Vector3());
            vm.position.set(-vc.x * vs, 0.72 - vb.min.y * vs, -vc.z * vs);

            doljMesh(bg);
            for (const mm of [bm, vm]) {
              mm.traverse((o) => { if (o.isMesh) { o.castShadow = !mobil; o.receiveShadow = true; o.raycast = INGEN_TRAFF; } });
              bg.add(mm);
            }
          }).catch(() => {}));
        }
      }
    }
  }

  return jobb;
}
