// Observatoriet (Uppsala 1906): refraktorteleskop, motvikt, kronograf, stjärnur, kupolvalv, mätmikroskop och urmakarsvarv.
// Konventioner: se foremal/grund.js. Framsidan vetter mot +z vid rot 0.
import * as THREE from '../../../vendor/three/three.module.min.js';
import * as T from '../texturer.js';
import { prefabs, mat, glas, box, cyl, sph, plan, massing, TRA, MORKTRA, MAHOGNY, JARN, VIT } from './grund.js';

/**
 * Stort 1906 års ekvatorialmonterat refraktorteleskop av mahogny och mässing på gjutjärnspelare.
 * Siktar upp mot kupolspringan (-z). motvikt (true): false när den nedre motvikten lyfts av.
 */
function teleskop(d) {
  const g = new THREE.Group();
  const jarn = mat(JARN, { glans: 0.48, metall: 0.58 });
  const morkJarn = mat('#1d1f22', { glans: 0.52, metall: 0.55 });
  const m = massing();
  const mah = mat(MAHOGNY, { glans: 0.36 });
  const lins = mat('#3c627a', { glans: 0.08, metall: 0.15, transparent: true, opacity: 0.72 });

  // Gjutjärnsfot och pelare
  cyl(g, 0.44, 0.50, 0.10, morkJarn, 0, 0.05, 0, 12);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const fot = box(g, 0.16, 0.24, 0.32, jarn, Math.sin(a) * 0.30, 0.16, Math.cos(a) * 0.30, 0, a, 0);
    void fot;
  }
  cyl(g, 0.19, 0.27, 1.28, jarn, 0, 0.74, 0, 14);
  cyl(g, 0.23, 0.21, 0.09, m, 0, 1.38, 0, 14);

  // Ekvatorialhuvud och delcirklar i mässing
  const huvud = new THREE.Group();
  huvud.position.set(0, 1.56, 0);
  g.add(huvud);
  box(huvud, 0.26, 0.26, 0.28, jarn, 0, 0, 0);
  const pol = new THREE.Group();
  pol.rotation.x = 0.52; // ~60° nordlig latitud (Uppsala)
  huvud.add(pol);
  cyl(pol, 0.06, 0.06, 0.46, morkJarn, 0, 0.12, 0, 12);
  // Stora mässingscirkeln (rektascension)
  const cirkel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.016, 8, 24), m);
  cirkel.rotation.x = Math.PI / 2;
  cirkel.position.y = 0.14;
  pol.add(cirkel);
  // Handratt för fininställning
  const ratt = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 6, 18), m);
  ratt.position.set(0, 0.08, 0.26);
  pol.add(ratt);
  for (let i = 0; i < 4; i++) {
    const e = box(pol, 0.014, 0.21, 0.014, m, 0, 0.08, 0.26);
    e.rotation.z = (i * Math.PI) / 4;
  }

  // Deklinationsaxel och motviktsstång
  const dek = cyl(pol, 0.042, 0.042, 0.72, morkJarn, 0.12, 0.28, 0, 10);
  dek.rotation.z = Math.PI / 2;
  const stang = cyl(pol, 0.018, 0.018, 0.62, m, -0.34, 0.28, 0, 10);
  stang.rotation.z = Math.PI / 2;
  if (d.motvikt !== false) {
    const mv = cyl(pol, 0.095, 0.095, 0.16, m, -0.52, 0.28, 0, 14);
    mv.rotation.z = Math.PI / 2;
  } else {
    // Tom mässingshake längst ut på motviktsstången
    sph(pol, 0.024, m, -0.64, 0.28, 0, 8);
  }

  // Huvudtub i mahogny och mässing (lutar ~45° uppåt mot kupolspringan vid -z)
  const tub = new THREE.Group();
  tub.position.set(0.32, 0.28, -0.22);
  tub.rotation.x = 0.26; // tillsammans med pol.rotation.x (0.52) = ~45° elevation mot -z
  pol.add(tub);

  const ror = cyl(tub, 0.105, 0.12, 2.15, mah, 0, 0, 0, 18);
  ror.rotation.x = Math.PI / 2;
  // Mässingsringar och vagga
  for (const z of [-0.95, -0.22, 0.22, 0.88]) {
    const ring = cyl(tub, 0.122, 0.122, 0.10, m, 0, 0, z, 18);
    ring.rotation.x = Math.PI / 2;
  }
  // Dagghuv och objektivlins i främre änden (-z)
  const huv = cyl(tub, 0.128, 0.115, 0.36, m, 0, 0, -1.22, 18);
  huv.rotation.x = Math.PI / 2;
  const glasLins = cyl(tub, 0.106, 0.106, 0.02, lins, 0, 0, -1.36, 18);
  glasLins.rotation.x = Math.PI / 2;
  // Okulardel och fokuseringsratt i bakre änden (+z)
  const ok1 = cyl(tub, 0.068, 0.092, 0.26, m, 0, 0, 1.18, 14);
  ok1.rotation.x = Math.PI / 2;
  const ok2 = cyl(tub, 0.036, 0.048, 0.22, m, 0, 0, 1.38, 12);
  ok2.rotation.x = Math.PI / 2;
  // Sökarkikare längs sidan
  const sok = cyl(tub, 0.032, 0.036, 0.78, m, 0.14, 0.11, 0.24, 12);
  sok.rotation.x = Math.PI / 2;
  for (const z of [-0.04, 0.50]) box(tub, 0.09, 0.11, 0.025, m, 0.09, 0.07, z);

  return { grupp: g, fotavtryck: 1.05, haloPos: new THREE.Vector3(0.25, 1.85, 0.3) };
}

/**
 * Avlyft mässingsmotvikt från teleskopets urverk, liggande på golvet.
 * blod (true): svag mörkröd fläck längs den nedre kanten.
 */
function motvikt(d) {
  const g = new THREE.Group();
  const m = massing();
  const cylK = cyl(g, 0.095, 0.095, 0.22, m, 0, 0.095, 0, 16);
  cylK.rotation.z = Math.PI / 2;
  cylK.rotation.y = 0.25;
  const axel = cyl(g, 0.016, 0.016, 0.34, m, 0, 0.095, 0, 10);
  axel.rotation.z = Math.PI / 2;
  axel.rotation.y = 0.25;
  if (d.blod !== false) {
    const b = cyl(g, 0.097, 0.097, 0.04, mat('#4e1410', { glans: 0.45 }), 0.085, 0.095, -0.02, 14);
    b.rotation.z = Math.PI / 2;
    b.rotation.y = 0.25;
  }
  return { grupp: g, kollision: false, haloPos: new THREE.Vector3(0, 0.34, 0) };
}

/**
 * Astronomisk trumkronograf på träsockel: vit papperstrumma med bläcklinje och bläckfläck där trumman stannade.
 */
function kronograf() {
  const g = new THREE.Group();
  const tra = mat(MAHOGNY, { glans: 0.42 });
  const m = massing();
  const j = mat(JARN, { glans: 0.45, metall: 0.55 });
  box(g, 0.56, 0.055, 0.36, tra, 0, 0.0275, 0);
  box(g, 0.52, 0.02, 0.32, m, 0, 0.062, 0);
  // Två mässingsgavlar som bär trumman
  for (const sx of [-1, 1]) {
    box(g, 0.024, 0.22, 0.14, m, sx * 0.20, 0.17, -0.02);
    sph(g, 0.018, m, sx * 0.20, 0.29, -0.02, 8);
  }
  // Papperstrumma med stjärntidsremsa och bläckfläck
  const trumma = cyl(g, 0.092, 0.092, 0.36, mat('#f3ead4', { map: T.papper(true), glans: 0.88 }), 0, 0.18, -0.02, 20);
  trumma.rotation.z = Math.PI / 2;
  // Tydlig svart bläckfläck på trummans ovansida
  sph(g, 0.016, mat('#15181c', { glans: 0.35 }), 0.05, 0.272, 0.01, 10);
  // Mässingsstift och kuggverk
  box(g, 0.38, 0.012, 0.012, j, 0, 0.295, 0.06);
  const arm = box(g, 0.014, 0.014, 0.09, m, 0.05, 0.285, 0.03);
  arm.rotation.x = 0.22;
  // Telegrafnyckel för tidsmarkering
  box(g, 0.06, 0.016, 0.11, m, 0.18, 0.08, 0.10);
  sph(g, 0.018, mat('#1a1816', { glans: 0.3 }), 0.18, 0.10, 0.13, 8);
  // Utstickande remsa i framkant
  const remsa = plan(g, 0.16, 0.22, mat('#f4ecd8', { map: T.papper(true), side: THREE.DoubleSide }), -0.08, 0.09, 0.17, -0.45, 0);
  void remsa;
  return { grupp: g, haloPos: new THREE.Vector3(0, 0.44, 0) };
}

/**
 * Högt astronomiskt precisionspendelur (Stjärnuret) i mörk mahogny med synlig mässingspendel och urtavla.
 * tid ([1, 46]): tiden som visas på urtavlan (stjärntid).
 */
function stjarnur(d) {
  const g = new THREE.Group();
  const mah = mat(MAHOGNY, { glans: 0.38 });
  const mork = mat(MORKTRA, { glans: 0.48 });
  const m = massing();
  const W = 0.48, H = 1.92, D = 0.26;
  // Sockel, kropp och krön
  box(g, W + 0.06, 0.14, D + 0.04, mork, 0, 0.07, 0);
  box(g, W, H - 0.26, D, mah, 0, 0.14 + (H - 0.26) / 2, 0);
  box(g, W + 0.08, 0.10, D + 0.06, mork, 0, H - 0.05, 0);
  box(g, W * 0.72, 0.10, D * 0.85, mah, 0, H + 0.04, 0);
  // Mörk urhåla för pendeln
  box(g, W - 0.12, 1.05, 0.04, mat('#16110d'), 0, 0.74, D / 2 - 0.015);
  // Pendelstång, två lod och tung mässingslins
  cyl(g, 0.008, 0.008, 0.86, m, 0, 0.78, D / 2 + 0.004, 8);
  cyl(g, 0.055, 0.055, 0.022, m, 0, 0.38, D / 2 + 0.008, 16).rotation.x = Math.PI / 2;
  for (const sx of [-0.10, 0.10]) cyl(g, 0.022, 0.022, 0.18, m, sx, 0.72, D / 2 + 0.004, 10);
  // Glasruta i pendelskåpet
  plan(g, W - 0.10, 1.08, glas(), 0, 0.74, D / 2 + 0.018);
  // Urtavla upptill
  const tid = d.tid || [1, 46];
  const r = 0.165;
  cyl(g, r + 0.022, r + 0.022, 0.03, m, 0, 1.54, D / 2 + 0.006, 22).rotation.x = Math.PI / 2;
  const tavla = new THREE.Mesh(new THREE.CircleGeometry(r, 24), mat('#ffffff', { map: T.urtavlaTid(tid[0], tid[1]) }));
  tavla.position.set(0, 1.54, D / 2 + 0.023);
  g.add(tavla);
  // Liten mässingsskylt under urtavlan
  box(g, 0.22, 0.04, 0.01, m, 0, 1.31, D / 2 + 0.008);
  return { grupp: g, haloPos: new THREE.Vector3(0, 1.54, D / 2 + 0.16) };
}

/**
 * Observatoriets kupolvalv och öppna stjärnspringa i takhöjd (dekorativ konstruktion utan kollision).
 * bredd (6.2), djup (6.2), hojd (4.0).
 */
function kupolvalv(d) {
  const g = new THREE.Group();
  const W = d.bredd || 6.2, D = d.djup || 6.2, H = d.hojd || 4.0;
  const jarn = mat('#20242a', { glans: 0.52, metall: 0.55 });
  const m = massing();
  const R = Math.min(W, D) * 0.48;
  // Ringbalk runt rummets övre kant (kupolens vridbana)
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.075, 8, 36), jarn);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = H - 0.18;
  ring.userData.ejSkugga = true;
  g.add(ring);
  // Kupolens järnspant i korsbågar
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 6;
    const bage = new THREE.Mesh(new THREE.TorusGeometry(R, 0.04, 6, 24, Math.PI), jarn);
    bage.position.y = H - 0.18;
    bage.rotation.y = a;
    bage.scale.set(1, 0.34, 1);
    bage.userData.ejSkugga = true;
    g.add(bage);
  }
  // Öppen kupolspringa med stjärnhimmel mot norr (-z) i taket
  const slits = plan(g, 1.25, D * 0.62, new THREE.MeshBasicMaterial({ map: T.natthimmel(), side: THREE.DoubleSide, fog: false }), 0, H - 0.03, -D * 0.12, Math.PI / 2, 0);
  slits.userData.ejSkugga = true;
  for (const sx of [-0.66, 0.66]) {
    const skena = box(g, 0.08, 0.10, D * 0.66, jarn, sx, H - 0.07, -D * 0.12);
    skena.userData.ejSkugga = true;
  }
  // Kuggringens små mässingsrullar längs väggen
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rulle = cyl(g, 0.04, 0.04, 0.06, m, Math.cos(a) * R, H - 0.24, Math.sin(a) * R, 8);
    rulle.userData.ejSkugga = true;
  }
  return { grupp: g, kollision: false };
}

/**
 * Plåtmätmikroskop i mässing på träfot, med en mörk astronomisk glasplåt på bordet.
 */
function mikroskop() {
  const g = new THREE.Group();
  const m = massing();
  const j = mat(JARN, { glans: 0.42, metall: 0.6 });
  const tra = mat(TRA);
  // Träram + mörk astronomisk glasplåt med stjärnprickar
  box(g, 0.30, 0.02, 0.24, tra, 0, 0.01, 0);
  box(g, 0.22, 0.008, 0.18, mat('#1e2a38', { glans: 0.12, metall: 0.1 }), 0, 0.024, 0);
  for (const [sx, sz] of [[-0.04, -0.02], [0.02, 0.01], [0.05, -0.04], [-0.02, 0.04], [0.0, 0.0]]) {
    sph(g, 0.004, mat(VIT, { emissive: '#e6f0ff' }), sx, 0.03, sz, 6);
  }
  // Mikroskopets stativ och mässingstub
  box(g, 0.09, 0.02, 0.12, j, 0, 0.03, -0.10);
  cyl(g, 0.012, 0.014, 0.20, m, 0, 0.13, -0.11, 10);
  const arm = box(g, 0.02, 0.02, 0.12, m, 0, 0.20, -0.05);
  arm.rotation.x = 0.25;
  const tub = cyl(g, 0.016, 0.018, 0.18, m, 0, 0.19, 0.01, 12);
  tub.rotation.x = 0.22;
  return { grupp: g, haloPos: new THREE.Vector3(0, 0.35, 0) };
}

/**
 * Instrumentmakarens precisionssvarv av gjutjärn och mässing för arbetsbänk.
 */
function svarv() {
  const g = new THREE.Group();
  const j = mat(JARN, { glans: 0.46, metall: 0.62 });
  const m = massing();
  // Svarvbädd och fötter
  box(g, 0.88, 0.05, 0.14, j, 0, 0.11, 0);
  for (const sx of [-0.36, 0.36]) box(g, 0.09, 0.10, 0.20, j, sx, 0.05, 0);
  // Spindeldocka och svänghjul till vänster
  box(g, 0.18, 0.22, 0.16, j, -0.32, 0.24, 0);
  const hjul = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 18), m);
  hjul.rotation.y = Math.PI / 2;
  hjul.position.set(-0.43, 0.26, 0);
  g.add(hjul);
  // Mässingsämne i chucken
  const amne = cyl(g, 0.034, 0.034, 0.26, m, -0.06, 0.26, 0, 14);
  amne.rotation.z = Math.PI / 2;
  // Dubbdocka till höger och support i mitten
  box(g, 0.14, 0.20, 0.14, j, 0.30, 0.23, 0);
  box(g, 0.12, 0.10, 0.18, m, 0.04, 0.18, 0.03);
  return { grupp: g, haloPos: new THREE.Vector3(0, 0.42, 0) };
}

Object.assign(prefabs, { teleskop, motvikt, kronograf, stjarnur, kupolvalv, mikroskop, svarv });
