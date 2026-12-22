// Sammanhängande hus: dörrhål i väggar, träklädda dörrsmygar och gåbara trapphus
// som binder ihop rum placerade enligt fallets `planritning`.
import * as THREE from '../../vendor/three/three.module.min.js';
import { mat, box, cyl, massing, slaIhop, MORKTRA } from './foremal/grund.js';
import * as T from './texturer.js';

const INGEN_TRAFF = () => {};
const DORR_HAL_BREDD = 1.02;
const DORR_HAL_HOJD = 2.22;
const PANEL_HOJD = 0.9;

function ejKlickbar(rot) {
  rot.traverse((o) => {
    if (!o.isMesh) return;
    o.raycast = INGEN_TRAFF;
    o.castShadow = false;
    o.userData.ejSkugga = true;
    o.receiveShadow = true;
  });
  return rot;
}

/** Skalar och förskjuter UV-koordinater så tapet och panel flyter sömlöst runt dörrhål. */
function uvRekt(geo, u0, u1, v0, v1, su, sv) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const ux = uv.getX(i), vy = uv.getY(i);
    uv.setXY(i, (u0 + ux * (u1 - u0)) * su, (v0 + vy * (v1 - v0)) * sv);
  }
  return geo;
}

function sloIhopIntervall(lista) {
  if (!lista.length) return [];
  const s = [...lista].sort((a, b) => a[0] - b[0]);
  const ut = [s[0].slice()];
  for (let i = 1; i < s.length; i++) {
    const [a, b] = s[i], sist = ut[ut.length - 1];
    if (a <= sist[1]) sist[1] = Math.max(sist[1], b);
    else ut.push([a, b]);
  }
  return ut;
}

function friaSegment(minU, maxU, blockerade) {
  let span = [[minU, maxU]];
  for (const [b0, b1] of sloIhopIntervall(blockerade)) {
    const nasta = [];
    for (const [s0, s1] of span) {
      if (b1 <= s0 || b0 >= s1) { nasta.push([s0, s1]); continue; }
      if (b0 > s0) nasta.push([s0, b0]);
      if (b1 < s1) nasta.push([b1, s1]);
    }
    span = nasta;
  }
  return span.filter(([a, b]) => b - a >= 0.04);
}

/**
 * Bygger de fyra väggarna i ett rum, med riktiga genomgångshål för kopplade dörrar.
 * `halPerSida` är en Map/objekt: { N: [{ u, bredd, hojd }], S: [...], W: [...], E: [...] }
 * där `u` är lokal x-position i väggens eget koordinatsystem (efter rotation.y = ry).
 */
export function byggVaggarMedHal(rumGrupp, rum, W, D, H, halPerSida = {}, ytor = {}) {
  const vtyp = rum.vagg || 'tapet';
  const vtex = vtyp === 'fasad' ? T.fasad(rum.fasadfarg)
    : vtyp === 'puts' ? T.puts(rum.putsfarg)
      : vtyp === 'sten' ? T.stenvagg()
        : vtyp === 'trapanel' ? T.trapanel(rum.panelfarg)
          : T.tapet(rum.tapet?.grund, rum.tapet?.monster);
  const vskala = vtyp === 'fasad' ? [1 / 7, 1 / H] : vtyp === 'sten' ? [1 / 2.2, 1 / 2.2] : [1 / 1.1, 1 / 1.1];
  const tapet = mat('#ffffff', { map: vtex, glans: 0.92 });
  const pan = mat('#ffffff', { map: T.panel(rum.panel || '#5a3b22'), glans: 0.55 });
  const taklistMat = mat('#3a2412');
  if (vtyp === 'tapet' || vtyp === 'puts' || vtyp === 'fasad') { ytor.vagg = tapet; ytor.vaggTyp = vtyp; ytor.H = H; }
  if (rum.panel !== false) ytor.panel = pan;

  const sidor = [
    ['N', W, [0, -D / 2], 0],
    ['S', W, [0, D / 2], Math.PI],
    ['W', D, [-W / 2, 0], Math.PI / 2],
    ['E', D, [W / 2, 0], -Math.PI / 2],
  ];

  for (const [id, L, [x, z], ry] of sidor) {
    const hal = (halPerSida[id] || []).map((h) => ({
      u: h.u,
      bredd: h.bredd ?? DORR_HAL_BREDD,
      hojd: Math.min(H - 0.05, h.hojd ?? DORR_HAL_HOJD),
    }));
    const vaggGrupp = new THREE.Group();
    vaggGrupp.position.set(x, 0, z);
    vaggGrupp.rotation.y = ry;
    rumGrupp.add(vaggGrupp);

    const halIntervall = hal.map((h) => [h.u - h.bredd / 2, h.u + h.bredd / 2]);
    // 1. Tapet-/väggdelar runt eventuella dörrhål
    for (const [a, b] of friaSegment(-L / 2, L / 2, halIntervall)) {
      const sw = b - a;
      const geo = uvRekt(new THREE.PlaneGeometry(sw, H), a + L / 2, b + L / 2, 0, H, vskala[0], vskala[1]);
      const m = new THREE.Mesh(geo, tapet);
      m.position.set((a + b) / 2, H / 2, 0);
      vaggGrupp.add(m);
      (ytor.vaggar ||= []).push(m);
    }
    for (const h of hal) {
      const oh = H - h.hojd;
      if (oh > 0.02) {
        const a = h.u - h.bredd / 2, b = h.u + h.bredd / 2;
        const geo = uvRekt(new THREE.PlaneGeometry(b - a, oh), a + L / 2, b + L / 2, h.hojd, H, vskala[0], vskala[1]);
        const m = new THREE.Mesh(geo, tapet);
        m.position.set(h.u, h.hojd + oh / 2, 0);
        vaggGrupp.add(m);
        (ytor.vaggar ||= []).push(m);
      }
    }

    // 2. Taklist (oavbruten längs hela väggen)
    const taklist = new THREE.Mesh(new THREE.BoxGeometry(L, 0.1, 0.06), taklistMat);
    taklist.position.set(0, H - 0.05, 0.03);
    vaggGrupp.add(taklist);

    // 3. Bröstpanel (klipps runt dörrhålen så panelen inte skär genom öppningen)
    if (rum.panel !== false) {
      const panIntervall = hal.map((h) => [h.u - h.bredd / 2 - 0.03, h.u + h.bredd / 2 + 0.03]);
      for (const [a, b] of friaSegment(-L / 2, L / 2, panIntervall)) {
        const sw = b - a;
        const geo = uvRekt(new THREE.BoxGeometry(sw, PANEL_HOJD, 0.03), a + L / 2, b + L / 2, 0, 1, 1 / 1.6, 1);
        const p = new THREE.Mesh(geo, pan);
        p.position.set((a + b) / 2, PANEL_HOJD / 2, 0.015);
        vaggGrupp.add(p);
      }
    }
  }
}

/**
 * Bygger en tät träklädd dörrsmyg med låg ektröskel mellan två världspunkter (golvcentrum).
 */
export function byggDorrSmyg(scen, punktA, punktB, { hojd = 2.26, bredd = 1.06, farg = MORKTRA, troskel = true } = {}) {
  const dx = punktB.x - punktA.x, dz = punktB.z - punktA.z;
  const djup = Math.hypot(dx, dz);
  if (djup < 0.01) return null;
  const g = new THREE.Group();
  g.position.set((punktA.x + punktB.x) / 2, (punktA.y + punktB.y) / 2, (punktA.z + punktB.z) / 2);
  g.rotation.y = Math.atan2(dx, dz);
  const tjock = 0.06;
  const m = mat(farg);
  // Vänster och höger smygvägg
  box(g, tjock, hojd + tjock, djup + 0.02, m, -bredd / 2 - tjock / 2, hojd / 2, 0);
  box(g, tjock, hojd + tjock, djup + 0.02, m, bredd / 2 + tjock / 2, hojd / 2, 0);
  // Överstycke (smygtak)
  box(g, bredd + tjock * 2, tjock, djup + 0.02, m, 0, hojd + tjock / 2, 0);
  // Låg fasad ektröskel
  if (troskel) box(g, bredd + 0.04, 0.022, djup + 0.04, mat('#4e321a'), 0, 0.011, 0);
  slaIhop(g);
  ejKlickbar(g);
  scen.add(g);
  return g;
}

/**
 * Bygger ett komplett, tätt och upplyst trapphus mellan två dörrar i världskoordinater.
 * Stöder axelriktad trappa längs Z (t.ex. Fall 1: sovrummet y=1.6 → köksgången y=0.0).
 */
export function byggTrappa(scen, koppling, pUppe, pNere, { rumUppe, rumNere } = {}) {
  const g = new THREE.Group();
  const smyg = koppling.smyg ?? 0.12;
  const vilUppe = koppling.vilplan_uppe ?? 0.88;
  const vilNere = koppling.vilplan_nere ?? 0.74;
  const bredd = koppling.bredd ?? 1.5;
  const stegAntal = koppling.steg ?? 8;

  // Riktningsvektor från övre dörr till nedre dörr i XZ-planet
  const vx = pNere.x - pUppe.x, vz = pNere.z - pUppe.z;
  const totalL = Math.hypot(vx, vz);
  const rotY = Math.atan2(vx, vz); // lokal +Z pekar från övre mot nedre
  const yUppe = pUppe.y, yNere = pNere.y;
  const dy = yUppe - yNere; // > 0 när pUppe är högre än pNere
  const stegStart = smyg + vilUppe;
  const stegSlut = totalL - smyg - vilNere;
  const stegL = Math.max(0.4, stegSlut - stegStart);
  const stegDjup = stegL / stegAntal;
  const stegHojd = dy / stegAntal;

  g.position.set(pUppe.x, 0, pUppe.z);
  g.rotation.y = rotY;
  scen.add(g);

  // Två täta dörrsmygar mot respektive rum
  const pUppeIn = new THREE.Vector3(
    pUppe.x + (vx / totalL) * smyg, yUppe, pUppe.z + (vz / totalL) * smyg
  );
  const pNereIn = new THREE.Vector3(
    pNere.x - (vx / totalL) * smyg, yNere, pNere.z - (vz / totalL) * smyg
  );
  byggDorrSmyg(scen, pUppe, pUppeIn, { hojd: 2.25, bredd: 1.06, farg: '#3e2512' });
  byggDorrSmyg(scen, pNereIn, pNere, { hojd: 2.25, bredd: 1.06, farg: '#3e2512' });

  const tapetMat = mat('#ffffff', { map: T.tapet(rumNere?.tapet?.grund || '#b9a47e', rumNere?.tapet?.monster || '#8a7350'), glans: 0.92 });
  const panMat = mat('#ffffff', { map: T.panel(rumNere?.panel || '#4a3420'), glans: 0.55 });
  const traMat = mat('#4e321c', { glans: 0.5 });
  const trappNosMat = mat('#3e2614', { glans: 0.45 });
  const takMat = mat('#ffffff', { map: T.tak() });
  const lopareMat = mat('#ffffff', { map: T.matta(0), glans: 0.92 });
  const mMat = massing();
  const listMat = mat('#3a2412');

  // 1. Övre vilplan (trägolv)
  box(g, bredd + 0.08, 0.14, vilUppe + 0.06, mat('#ffffff', { map: T.traGolv(rumUppe?.golv || '#6b4a2c', [bredd / 2.2, vilUppe / 2.2]) }), 0, yUppe - 0.07, smyg + vilUppe / 2);
  // Liten löpare över övre vilplanet fram till första steget
  const lopBredd = 0.72;
  const lopUppe = new THREE.Mesh(new THREE.PlaneGeometry(lopBredd, vilUppe + 0.02), lopareMat);
  lopUppe.rotation.x = -Math.PI / 2;
  lopUppe.position.set(0, yUppe + 0.006, smyg + vilUppe / 2);
  g.add(lopUppe);

  // 2. Nedre vilplan (stengolv matchande köksgången)
  box(g, bredd + 0.08, 0.14, vilNere + 0.06, mat('#ffffff', { map: T.sten([bredd / 1.2, vilNere / 1.2]) }), 0, yNere - 0.07, totalL - smyg - vilNere / 2);

  // 3. Åtta riktiga trätrappsteg med trappnos, löpare och mässingsstång
  for (let i = 0; i < stegAntal; i++) {
    const z0 = stegStart + i * stegDjup;
    const yTopp = yUppe - (i + 1) * stegHojd;
    const yBotten = yNere - 0.1;
    const bh = Math.max(0.1, yTopp - yBotten);
    // Själva steget / sättsteget
    box(g, bredd + 0.04, bh, stegDjup + 0.01, traMat, 0, yBotten + bh / 2, z0 + stegDjup / 2);
    // Framskjutande trappnos
    box(g, bredd + 0.04, 0.036, stegDjup + 0.03, trappNosMat, 0, yTopp - 0.018, z0 + stegDjup / 2 + 0.01);
    // Plansteg löpare
    const lp = new THREE.Mesh(new THREE.PlaneGeometry(lopBredd, stegDjup + 0.02), lopareMat);
    lp.rotation.x = -Math.PI / 2;
    lp.position.set(0, yTopp + 0.006, z0 + stegDjup / 2);
    g.add(lp);
    // Sättsteg löpare (bakom/ner från övre steg)
    const ls = new THREE.Mesh(new THREE.PlaneGeometry(lopBredd, stegHojd + 0.01), lopareMat);
    ls.position.set(0, yTopp + stegHojd / 2, z0 + 0.008);
    g.add(ls);
    // Mässingsstång i stegvecket
    const stang = cyl(g, 0.008, 0.008, lopBredd + 0.08, mMat, 0, yTopp + 0.012, z0 + 0.012, 6);
    stang.rotation.z = Math.PI / 2;
  }

  // 4. Sidoväggar (tapet + lutande bröstpanel + golv-/smyglister)
  const takHojdOver = 2.95;
  const yTakUppe = yUppe + takHojdOver;
  const yTakNere = yNere + takHojdOver;
  const zInStart = smyg, zInSlut = totalL - smyg;
  const inLangd = zInSlut - zInStart;
  const panelTopp = (z) => {
    if (z <= stegStart) return yUppe + 0.9;
    if (z >= stegSlut) return yNere + 0.9;
    return yUppe + 0.9 - ((z - stegStart) / stegL) * dy;
  };
  const golvNiva = (z) => {
    if (z <= stegStart) return yUppe;
    if (z >= stegSlut) return yNere;
    return yUppe - ((z - stegStart) / stegL) * dy;
  };

  for (const s of [-1, 1]) {
    const wx = s * (bredd / 2);
    const rotW = s < 0 ? Math.PI / 2 : -Math.PI / 2;
    // Hel hög tapetvägg bakom bröstpanel (skymmer allt utan glipor)
    const vH = yTakUppe - (yNere - 0.15);
    const vGeo = uvRekt(new THREE.PlaneGeometry(inLangd + 0.08, vH), 0, inLangd + 0.08, 0, vH, 1 / 1.1, 1 / 1.1);
    const v = new THREE.Mesh(vGeo, tapetMat);
    v.position.set(wx, (yTakUppe + (yNere - 0.15)) / 2, (zInStart + zInSlut) / 2);
    v.rotation.y = rotW;
    g.add(v);

    // Bröstpanel i 3 delar (övre vilplan, trappdel, nedre vilplan)
    const panBredd = 0.03;
    const pUppe = new THREE.Mesh(uvRekt(new THREE.BoxGeometry(vilUppe + 0.04, 0.9, panBredd), 0, vilUppe, 0, 1, 1 / 1.6, 1), panMat);
    pUppe.position.set(wx - s * 0.015, yUppe + 0.45, smyg + vilUppe / 2);
    pUppe.rotation.y = rotW;
    g.add(pUppe);

    const pNere = new THREE.Mesh(uvRekt(new THREE.BoxGeometry(vilNere + 0.04, 0.9, panBredd), 0, vilNere, 0, 1, 1 / 1.6, 1), panMat);
    pNere.position.set(wx - s * 0.015, yNere + 0.45, totalL - smyg - vilNere / 2);
    pNere.rotation.y = rotW;
    g.add(pNere);

    // Lutande panel under trappdelen med polygon-shape så den följer stegen exakt
    const shape = new THREE.Shape();
    shape.moveTo(stegStart, yNere - 0.1);
    shape.lineTo(stegSlut, yNere - 0.1);
    shape.lineTo(stegSlut, yNere + 0.9);
    shape.lineTo(stegStart, yUppe + 0.9);
    shape.closePath();
    const pLuta = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: panBredd, bevelEnabled: false }), panMat);
    // Shape X = lokal Z, Shape Y = lokal Y, Extrude Z = lokal -X
    pLuta.rotation.y = -Math.PI / 2;
    pLuta.position.set(wx - (s < 0 ? -0.03 : 0), 0, 0);
    // Placera panelskivan precis innanför sidoväggen
    pLuta.position.x = s < 0 ? wx + 0.03 : wx;
    g.add(pLuta);

    // Ledstång på mässingskonsoler längs väggen
    const lStart = new THREE.Vector3(wx - s * 0.075, panelTopp(stegStart - 0.3) + 0.08, stegStart - 0.3);
    const lSlut = new THREE.Vector3(wx - s * 0.075, panelTopp(stegSlut + 0.25) + 0.08, stegSlut + 0.25);
    const lMid = lStart.clone().add(lSlut).multiplyScalar(0.5);
    const lLen = lStart.distanceTo(lSlut);
    const lStang = cyl(g, 0.024, 0.024, lLen, listMat, lMid.x, lMid.y, lMid.z, 10);
    lStang.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lSlut.clone().sub(lStart).normalize());
    for (const t of [0.1, 0.5, 0.9]) {
      const kp = lStart.clone().lerp(lSlut, t);
      const konsol = box(g, 0.07, 0.025, 0.025, mMat, wx - s * 0.038, kp.y - 0.015, kp.z);
      konsol.userData.ejSkugga = true;
    }

    // Mörk bröstlist ovanpå panelen i trappan
    const bStart = new THREE.Vector3(wx - s * 0.026, yUppe + 0.91, stegStart);
    const bSlut = new THREE.Vector3(wx - s * 0.026, yNere + 0.91, stegSlut);
    const bMid = bStart.clone().add(bSlut).multiplyScalar(0.5);
    const bBox = box(g, 0.04, 0.038, bStart.distanceTo(bSlut) + 0.02, listMat, bMid.x, bMid.y, bMid.z);
    bBox.rotation.x = Math.atan2(dy, stegL);
  }

  // 5. Täta ändväggar runt övre och nedre dörrhålen (1.06 m brett, 2.25 m högt)
  const byggAndVagg = (zPos, yGolv, rotYEnd) => {
    const endG = new THREE.Group();
    endG.position.set(0, 0, zPos);
    endG.rotation.y = rotYEnd;
    g.add(endG);
    const dB = 1.06, dH = 2.25;
    const sidB = (bredd - dB) / 2;
    const toppY = yTakUppe + 0.1;
    for (const sx of [-1, 1]) {
      const w = new THREE.Mesh(uvRekt(new THREE.PlaneGeometry(sidB + 0.02, toppY - (yGolv - 0.1)), 0, sidB, 0, toppY - yGolv, 1 / 1.1, 1 / 1.1), tapetMat);
      w.position.set(sx * (dB / 2 + sidB / 2), (toppY + yGolv - 0.1) / 2, 0);
      endG.add(w);
      const pw = new THREE.Mesh(uvRekt(new THREE.BoxGeometry(sidB + 0.02, 0.9, 0.03), 0, sidB, 0, 1, 1 / 1.6, 1), panMat);
      pw.position.set(sx * (dB / 2 + sidB / 2), yGolv + 0.45, 0.015);
      endG.add(pw);
    }
    const overH = toppY - (yGolv + dH);
    if (overH > 0.02) {
      const ow = new THREE.Mesh(uvRekt(new THREE.PlaneGeometry(dB + 0.04, overH), 0, dB, dH, dH + overH, 1 / 1.1, 1 / 1.1), tapetMat);
      ow.position.set(0, yGolv + dH + overH / 2, 0);
      endG.add(ow);
    }
  };
  byggAndVagg(zInStart, yUppe, 0);
  byggAndVagg(zInSlut, yNere, Math.PI);

  // 6. Lutande tak som följer trappans stigning med generös frihöjd
  const takUppe = new THREE.Mesh(new THREE.PlaneGeometry(bredd + 0.12, vilUppe + 0.08), takMat);
  takUppe.rotation.x = Math.PI / 2;
  takUppe.position.set(0, yTakUppe, smyg + vilUppe / 2);
  g.add(takUppe);

  const takNere = new THREE.Mesh(new THREE.PlaneGeometry(bredd + 0.12, vilNere + 0.08), takMat);
  takNere.rotation.x = Math.PI / 2;
  takNere.position.set(0, yTakNere, totalL - smyg - vilNere / 2);
  g.add(takNere);

  const lutLen = Math.hypot(stegL, dy) + 0.1;
  const takLut = new THREE.Mesh(new THREE.PlaneGeometry(bredd + 0.12, lutLen), takMat);
  takLut.rotation.x = Math.PI / 2 + Math.atan2(dy, stegL);
  takLut.position.set(0, (yTakUppe + yTakNere) / 2, (stegStart + stegSlut) / 2);
  g.add(takLut);

  // 7. Varm vägglampett i trapphuset så trappstegen syns tydligt från båda håll
  const lampZ = (stegStart + stegSlut) / 2 - 0.1;
  const lampY = golvNiva(lampZ) + 1.88;
  const lampX = bredd / 2 - 0.02;
  box(g, 0.02, 0.14, 0.055, mMat, lampX, lampY, lampZ);
  cyl(g, 0.009, 0.009, 0.09, mMat, lampX - 0.045, lampY + 0.01, lampZ, 6).rotation.z = Math.PI / 2;
  cyl(g, 0.042, 0.058, 0.1, mat('#ffefc8', { emissive: '#c88c32', transparent: true, opacity: 0.94 }), lampX - 0.095, lampY + 0.06, lampZ, 10);

  ejKlickbar(g);

  // Ett mjukt ljus i trapphuset (ingen skuggkarta för mobilprestandans skull)
  const trappLjus = new THREE.PointLight('#ffd89a', 1.9, 8.5, 1.5);
  trappLjus.position.set(lampX - 0.28, lampY + 0.14, lampZ);
  trappLjus.castShadow = false;
  g.add(trappLjus);

  // Golvzoner i världskoordinater (antaget axelriktad trappa längs X eller Z)
  const axelZ = Math.abs(vz) >= Math.abs(vx);
  const sign = axelZ ? Math.sign(vz) : Math.sign(vx);
  const halvB = bredd / 2 - 0.29;
  const zon = (s0, s1, y0, y1, rumId, golvTyp, kraverDorr = null, pad = 0) => {
    const a = (axelZ ? pUppe.z : pUppe.x) + sign * s0;
    const b = (axelZ ? pUppe.z : pUppe.x) + sign * s1;
    const c = axelZ ? pUppe.x : pUppe.z;
    const pHalv = kraverDorr ? 0.22 : halvB;
    const minMain = Math.min(a, b) - pad;
    const maxMain = Math.max(a, b) + pad;
    return {
      minX: axelZ ? c - pHalv : minMain,
      maxX: axelZ ? c + pHalv : maxMain,
      minZ: axelZ ? minMain : c - pHalv,
      maxZ: axelZ ? maxMain : c + pHalv,
      axel: axelZ ? 'z' : 'x',
      // Höjden linjärinterpoleras från sStart (y0) till sSlut (y1)
      sStart: a,
      sSlut: b,
      y0,
      y1,
      rumId,
      golvTyp,
      kraverDorr,
    };
  };

  const zoner = [
    // Övre tröskelgenomgång (överlappar in i sovrummet och ut på övre vilplanet)
    zon(-0.34, smyg + 0.12, yUppe, yUppe, null, 'tra', `${koppling.fran.rum}:${koppling.fran.dorr}`),
    // Övre vilplan
    zon(smyg, stegStart + 0.04, yUppe, yUppe, null, 'tra'),
    // Lutande trappsteg
    zon(stegStart, stegSlut, yUppe, yNere, null, 'tra'),
    // Nedre vilplan
    zon(stegSlut - 0.04, totalL - smyg, yNere, yNere, null, 'sten'),
    // Nedre tröskelgenomgång (överlappar in i köksgången)
    zon(totalL - smyg - 0.12, totalL + 0.34, yNere, yNere, null, 'sten', `${koppling.till.rum}:${koppling.till.dorr}`),
  ];

  return { grupp: g, zoner, ljus: trappLjus };
}
