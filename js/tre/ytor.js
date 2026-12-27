// Riktiga texturer för golv, väggar, panel och tak i den verkliga stilen (se stil.js).
// Fotograferade PBR-texturer från Poly Haven (CC0, källor i texturer/KALLOR.md). Rummet byggs först med
// spelets egna canvastexturer; när de här har laddats byts trägolvet ut och väggar, panel och tak får relief
// och matthetsvariation. Rummets färger behålls: golvtexturen färgas mot rummets golvfärg, och tapetens
// mönster ligger kvar med putsens struktur under.
import * as THREE from '../../vendor/three/three.module.min.js';
import { DELADE } from './foremal/grund.js';
import * as T from './texturer.js';

const laddare = new THREE.TextureLoader();
const cache = new Map();
const deladTexCache = new Map();
function tex(namn, { farg = false } = {}) {
  if (!cache.has(namn)) {
    const p = laddare.loadAsync(`texturer/${namn}.webp`).then((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.colorSpace = farg ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = 8;
      return t;
    });
    p.catch(() => cache.delete(namn));
    cache.set(namn, p);
  }
  return cache.get(namn);
}
/** En kopia med egen upprepning; bilden delas (three.js laddar upp samma källa en gång). */
function upprepad(t, rx, ry) { const k = t.clone(); k.repeat.set(rx, ry); k.userData = { ...(k.userData || {}), frigor: true }; k.needsUpdate = true; return k; }
/** Delad PBR-texturkopia för cachade material i DELADE (frigörs inte i rensa()). */
function deladUpprepad(t, namn, rx, ry) {
  const nyckel = `${namn}|${rx}x${ry}`;
  if (!deladTexCache.has(nyckel)) {
    const k = t.clone();
    k.repeat.set(rx, ry);
    k.needsUpdate = true;
    DELADE.add(k);
    deladTexCache.set(nyckel, k);
  }
  return deladTexCache.get(nyckel);
}

// Golvsorter: textur, storlek i meter som texturen täcker, och texturens medelfärg (sRGB) för färgningen.
const GOLV = {
  plankor: { namn: 'wood_floor_worn', meter: 2, medel: [137, 88, 47] },
  fiskben: { namn: 'herringbone_parquet', meter: 3.4, medel: [147, 112, 77] },
  sten: { namn: 'floor_tiles_06', meter: 2 }, // schackrutiga kalkstensplattor; behåller sin egen färg
  kullersten: { namn: 'cobblestone_floor_05', meter: 2 }, // gatsten (rum.verklig_golv "kullersten", t.ex. gatan i fall 5)
  hallar: { namn: 'rock_tile_floor_02', meter: 2.4 }, // grova stenhällar (t.ex. ett fyrtorn)
  jarn: { namn: 'metal_plate_02', meter: 2, metall: 0.5, ton: 0.6 }, // nitade järnplåtar, mörkare än fotot
};
// Golvsort som standard för rummets golvtyp; rum.verklig_golv väljer en annan.
const STANDARDGOLV = { tra: 'plankor', sten: 'sten', jarn: 'jarn' };
const PUTS = { namn: 'plastered_wall_04', meter: 3.2 };
const TRA = { namn: 'dark_wood', meter: 2, medel: [93, 43, 24] };
// Väggsorter som ersätter rummets väggar helt. lodratt: texturen vrids 90°. farg: rummets färg som texturen färgas mot.
const VAGG = {
  tra: { ...TRA, meter: 1.2, lodratt: true, farg: (r) => r.tapet?.grund || '#6a3a24', ton: 0.8, matt: 0.6, relief: 0.5 }, // fanér
  sten: { namn: 'castle_wall_slates', meter: 2.2, matt: 1, relief: 1 }, // natursten med kalkbruk; egen färg
  plankor: { namn: 'brown_planks_05', meter: 1.6, medel: [154, 148, 136], farg: (r) => r.panelfarg || '#8a6a48', ton: 0.8, matt: 0.9, relief: 0.6 }, // liggande panel
};
// Väggsort som standard för rummets väggtyp (rum.vagg); rum.verklig_vagg väljer en annan.
const STANDARDVAGG = { sten: 'sten', trapanel: 'plankor' };
const golvSort = (rum) => {
  const typ = typeof rum.golv === 'object' ? rum.golv.typ : 'tra';
  return STANDARDGOLV[typ] ? GOLV[rum.verklig_golv] || GOLV[STANDARDGOLV[typ]] : null;
};
const vaggSort = (rum) => VAGG[rum.verklig_vagg || STANDARDVAGG[rum.vagg]] || null;

/** Färgton som får en textur med medelfärgen `medel` (sRGB 0–255) att i genomsnitt få färgen `farg` (linjärt). */
function ton(farg, medel) {
  const o = new THREE.Color(farg), m = new THREE.Color().setRGB(...medel.map((x) => x / 255), THREE.SRGBColorSpace);
  return new THREE.Color(Math.min(2.5, o.r / m.r), Math.min(2.5, o.g / m.g), Math.min(2.5, o.b / m.b));
}

/**
 * ytor: { golv (mesh), vaggar (meshar), vagg (material för tapet/puts/fasad), panel (material), tak (mesh) } – det som finns i rummet.
 * Golv: trägolv blir plankor, stengolv kalkstensplattor och järngolv nitad plåt; rum.verklig_golv väljer en annan sort
 * ("plankor", "fiskben", "sten", "kullersten", "hallar" eller "jarn"). Verandor får bara golvet.
 * Väggar: stenväggar (rum.vagg "sten") blir natursten och träpanel (rum.vagg "trapanel") liggande panel; rum.verklig_vagg
 * "tra" ger fanérade träväggar i stället för tapet. Tapet, puts och fasader behåller sitt mönster med putsstruktur under.
 */
/** Hämtar texturerna ett rum kommer att behöva (för rum man kan gå till härnäst). */
export function forladdaYtor(rum) {
  if (rum.miljo === 'ute') return;
  tex(TRA.namn + '_diff', { farg: true }).catch(() => {});
  const namn = [PUTS.namn + '_nor', PUTS.namn + '_rough', TRA.namn + '_nor', TRA.namn + '_rough'];
  for (const s of [golvSort(rum), vaggSort(rum)]) if (s) { namn.push(s.namn + '_nor', s.namn + '_rough'); tex(s.namn + '_diff', { farg: true }).catch(() => {}); }
  for (const n of namn) tex(n).catch(() => {});
}

export async function forbattraYtor(ytor, rum, W, D, golvFarg, { aktiv = () => true } = {}) {
  const jobb = [];
  const golvTyp = typeof rum.golv === 'object' ? rum.golv.typ : 'tra';
  const g = ytor.golv && golvSort(rum);
  if (g) {
    jobb.push(Promise.all([tex(g.namn + '_diff', { farg: true }), tex(g.namn + '_nor'), tex(g.namn + '_rough')]).then(([d, n, r]) => {
      if (!aktiv()) return;
      const rx = W / g.meter, ry = D / g.meter;
      // Färga mot rummets golvfärg: förhållandet mellan önskad färg och texturens medelfärg (linjärt).
      // Matta PBR-plankor ser ljusare ut än canvasgolvet; 0,75 håller rummets ton.
      const t = g.medel ? ton(golvFarg || '#6b4a2c', g.medel).multiplyScalar(0.75) : new THREE.Color('#ffffff').multiplyScalar(g.ton ?? 1);
      const m = new THREE.MeshStandardMaterial({ color: t, map: upprepad(d, rx, ry), normalMap: upprepad(n, rx, ry), roughnessMap: upprepad(r, rx, ry), roughness: 1, metalness: g.metall || 0 });
      m.normalScale.set(0.8, 0.8);
      ytor.golv.material = m; // det gamla golvmaterialet kommer ur den delade cachen och ligger kvar
    }));
  } else if (ytor.golv && golvTyp === 'sno') {
    jobb.push(Promise.all([tex(PUTS.namn + '_nor'), tex(PUTS.namn + '_rough')]).then(([n, r]) => {
      if (!aktiv()) return;
      const rx = W / 2.6, ry = D / 2.6;
      const m = ytor.golv.material.clone();
      m.normalMap = upprepad(n, rx, ry);
      m.normalScale.set(0.32, 0.32);
      m.roughnessMap = upprepad(r, rx, ry);
      m.roughness = 0.92;
      m.bumpMap = null;
      m.needsUpdate = true;
      ytor.golv.material = m;
    }));
  }
  // Väggar som byts helt: fanér (t.ex. sovvagnar, färgat mot tapetens grundfärg), natursten och träpanel (färgad mot panelens färg).
  const v = ytor.vaggar?.length && vaggSort(rum);
  if (v) {
    jobb.push(Promise.all([tex(v.namn + '_diff', { farg: true }), tex(v.namn + '_nor'), tex(v.namn + '_rough')]).then(([d, n, r]) => {
      if (!aktiv()) return;
      // Väggarnas UV upprepas var 1,1 m (stenväggar var 2,2 m); texturen täcker v.meter.
      const k = (rum.vagg === 'sten' ? 2.2 : 1.1) / v.meter;
      const vrid = (t) => { if (v.lodratt) { t.center.set(0.5, 0.5); t.rotation = Math.PI / 2; } return t; };
      const farg = v.medel ? ton(v.farg(rum), v.medel).multiplyScalar(v.ton) : new THREE.Color('#ffffff');
      const m = new THREE.MeshStandardMaterial({ color: farg, map: vrid(upprepad(d, k, k)), normalMap: vrid(upprepad(n, k, k)), roughnessMap: vrid(upprepad(r, k, k)), roughness: v.matt, metalness: 0 });
      m.normalScale.set(v.relief, v.relief);
      for (const vagg of ytor.vaggar) vagg.material = m; // eget material för rummet; frigörs vid rumsbyte
    }));
  }
  // Väggmaterialen kommer ur den delade cachen i foremal/grund.js; de ändras en gång och behåller ändringen.
  if (ytor.vagg && !v && !ytor.vagg.userData.ytor) {
    jobb.push(Promise.all([tex(PUTS.namn + '_nor'), tex(PUTS.namn + '_rough')]).then(([n, r]) => {
      if (!aktiv()) return;
      // Tapet och puts upprepar sin UV var 1,1 m; en fasad täcker 7 m × väggens höjd med en enda UV.
      const m = ytor.vagg, fasad = ytor.vaggTyp === 'fasad';
      const kx = fasad ? 7 / PUTS.meter : 1.1 / PUTS.meter, ky = fasad ? (ytor.H || 3) / PUTS.meter : kx;
      m.userData.ytor = true;
      m.normalMap = upprepad(n, kx, ky); m.normalScale.set(0.6, 0.6);
      m.roughnessMap = upprepad(r, kx, ky); m.roughness = 1;
      m.bumpScale = 0.5; // tapetmönstrets egen relief, svagare när putsen ger strukturen
      m.needsUpdate = true;
    }));
  }
  if (ytor.panel && !ytor.panel.userData.ytor) {
    jobb.push(Promise.all([tex(TRA.namn + '_nor'), tex(TRA.namn + '_rough')]).then(([n, r]) => {
      if (!aktiv()) return;
      const m = ytor.panel, k = 1.6 / TRA.meter; // panelens UV upprepas var 1,6 m
      m.userData.ytor = true;
      m.normalMap = upprepad(n, k, 1); m.normalScale.set(0.5, 0.5);
      m.roughnessMap = upprepad(r, k, 1); m.roughness = 0.9;
      m.needsUpdate = true;
    }));
  }
  if (ytor.tak) {
    jobb.push(tex(PUTS.namn + '_nor').then((n) => {
      if (!aktiv()) return;
      const m = ytor.tak.material.clone(); // taket delar material med andra rum; klona och sätt rummets mått
      m.normalMap = upprepad(n, W / PUTS.meter, D / PUTS.meter); m.normalScale.set(0.5, 0.5);
      ytor.tak.material = m;
    }));
  }
  await Promise.all(jobb);
  return aktiv();
}

/** Lägger PBR-texturer på trappsteg och vilplan så de smälter samman med anslutande rum. */
export async function forbattraTrappa(ty, { aktiv = () => true } = {}) {
  if (!ty) return false;
  const jobb = [];
  const bytPlan = (mesh, rum, w, d, fallback) => {
    if (!mesh) return;
    const g = (rum && golvSort(rum)) || GOLV[fallback];
    if (!g) return;
    const golvFarg = typeof rum?.golv === 'object' ? rum.golv.farg : rum?.golv;
    jobb.push(Promise.all([tex(g.namn + '_diff', { farg: true }), tex(g.namn + '_nor'), tex(g.namn + '_rough')]).then(([diff, n, r]) => {
      if (!aktiv()) return;
      const rx = Math.max(0.5, w / g.meter), ry = Math.max(0.5, d / g.meter);
      const t = g.medel ? ton(golvFarg || '#6b4a2c', g.medel).multiplyScalar(0.75) : new THREE.Color('#ffffff').multiplyScalar(g.ton ?? 1);
      const m = new THREE.MeshStandardMaterial({ color: t, map: upprepad(diff, rx, ry), normalMap: upprepad(n, rx, ry), roughnessMap: upprepad(r, rx, ry), roughness: 1, metalness: g.metall || 0 });
      m.normalScale.set(0.8, 0.8);
      mesh.material = m;
    }));
  };
  bytPlan(ty.uppeGolv, ty.rumUppe, ty.bredd, ty.vilUppe, ty.arSten ? 'hallar' : 'plankor');
  bytPlan(ty.nereGolv, ty.rumNere, ty.bredd, ty.vilNere, ty.arSten ? 'hallar' : 'sten');
  if (ty.arSten && ty.stenMeshar?.length) {
    const sg = GOLV.hallar;
    jobb.push(Promise.all([tex(sg.namn + '_diff', { farg: true }), tex(sg.namn + '_nor'), tex(sg.namn + '_rough')]).then(([diff, n, r]) => {
      if (!aktiv()) return;
      const m = new THREE.MeshStandardMaterial({ color: new THREE.Color('#d2cdc4'), map: upprepad(diff, 0.9, 0.45), normalMap: upprepad(n, 0.9, 0.45), roughnessMap: upprepad(r, 0.9, 0.45), roughness: 0.95, metalness: 0 });
      m.normalScale.set(0.75, 0.75);
      const mNos = m.clone();
      mNos.color = new THREE.Color('#a8a298');
      for (const item of ty.stenMeshar) item.mesh.material = item.nos ? mNos : m;
    }));
  }
  await Promise.all(jobb);
  return aktiv();
}

/**
 * Träådring utan egen färg: fotot av mörkt trä delas med sin medelfärg, så att samma bild kan färgas till vilket träslag
 * som helst. Bilden är mörkare än neutral (0,62) för att ljusa ådror ska få plats; färgen lyfts lika mycket (ADRING_LYFT).
 */
const ADRING_MITT = 0.62, ADRING_LYFT = 1 / new THREE.Color().setRGB(ADRING_MITT, ADRING_MITT, ADRING_MITT, THREE.SRGBColorSpace).r;
let adring = null;
function neutralAdring() {
  adring ||= tex('dark_wood_diff', { farg: true }).then((t) => {
    const b = t.image, c = document.createElement('canvas'); c.width = b.width; c.height = b.height;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0);
    const id = g.getImageData(0, 0, c.width, c.height), d = id.data, [mr, mg, mb] = TRA.medel;
    for (let i = 0; i < d.length; i += 4) {
      const l = (d[i] / mr + d[i + 1] / mg + d[i + 2] / mb) / 3;
      for (const [k, m] of [[0, mr], [1, mg], [2, mb]]) d[i + k] = 255 * ADRING_MITT * (0.18 + 0.82 * (0.65 * l + 0.35 * d[i + k] / m));
    }
    g.putImageData(id, 0, 0);
    const ny = new THREE.CanvasTexture(c);
    ny.wrapS = ny.wrapT = THREE.RepeatWrapping; ny.colorSpace = THREE.SRGBColorSpace; ny.anisotropy = 8;
    return ny;
  });
  adring.catch(() => { adring = null; });
  return adring;
}

/**
 * Lägger befintliga PBR normal- och roughness-texturer (0 KB extra nedladdning) på dörrar,
 * procedurellt möbelträ och gjutjärn/plåt som annars bara använder 2D-bumpMap.
 */
export async function forbattraDetaljer(rot, { aktiv = () => true } = {}) {
  if (!rot) return false;
  const tra = new Set(), jarn = new Set(), tyg = new Set();
  rot.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material || [])) {
      if (!m || !m.isMeshStandardMaterial || m.userData?.pbrKlar || m.normalMap) continue;
      if (m.userData?.pbr === 'tra') tra.add(m);
      else if (m.userData?.pbr === 'jarn') jarn.add(m);
      else if (m.userData?.pbr === 'tyg') tyg.add(m);
    }
  });
  const jobb = [];
  // Tyg: vävstruktur i rätt storlek (UV i meter, se slaIhop i foremal/grund.js)
  for (const m of tyg) {
    m.normalMap = deladUpprepad(T.tygNormal(), 'tygnormal', 9, 9);
    m.normalScale.set(0.5, 0.5);
    m.userData.pbrKlar = true; m.needsUpdate = true;
  }
  if (tra.size) {
    jobb.push(Promise.all([neutralAdring(), tex('dark_wood_nor'), tex('dark_wood_rough')]).then(([d, n, r]) => {
      if (!aktiv()) return;
      for (const m of tra) {
        // Ådringen läggs som ljusvariation ovanpå föremålets egen färg.
        const k = 1 / 1.3;
        // Målat trä (ljust, grönt, blått …) visar ingen ådring, bara lite struktur under färgen.
        const h = m.color.getHSL({}, THREE.SRGBColorSpace), malat = h.l > 0.5 || h.s < 0.12 || h.h > 0.14 && h.h < 0.94;
        if (malat) {
          m.normalMap = deladUpprepad(n, 'dark_wood_nor', k, k); m.normalScale.set(0.22, 0.22);
          m.roughness = 0.5; m.bumpMap = null; m.userData.pbrKlar = true; m.needsUpdate = true;
          continue;
        }
        m.map = deladUpprepad(d, 'adring', k, k);
        m.normalMap = deladUpprepad(n, 'dark_wood_nor', k, k);
        m.normalScale.set(0.5, 0.5);
        m.roughnessMap = deladUpprepad(r, 'dark_wood_rough', k, k);
        m.roughness = Math.min(1, (m.roughness || 0.55) * 1.35);
        m.color.multiplyScalar(ADRING_LYFT);
        m.bumpMap = null;
        m.userData.pbrKlar = true;
        m.needsUpdate = true;
      }
    }));
  }
  if (jarn.size) {
    jobb.push(Promise.all([tex('metal_plate_02_nor'), tex('metal_plate_02_rough')]).then(([n, r]) => {
      if (!aktiv()) return;
      for (const m of jarn) {
        m.normalMap = deladUpprepad(n, 'metal_plate_02_nor', 1.5, 1.5);
        m.normalScale.set(0.38, 0.38);
        m.roughnessMap = deladUpprepad(r, 'metal_plate_02_rough', 1.5, 1.5);
        m.roughness = Math.max(m.roughness, 0.78);
        m.userData.pbrKlar = true;
        m.needsUpdate = true;
      }
    }));
  }
  await Promise.all(jobb);
  return aktiv();
}
