// Levande 3D-stämning: svävande dammkorn, flammor och gnistor i eldstäder samt roterande fyrljusstråle.
// Alla effekter använder lätta geometrier/partiklar utan egna texturfiler och blockerar aldrig klick (raycast).
import * as THREE from '../../vendor/three/three.module.min.js';
import * as T from './texturer.js';
import { INGEN_TRAFF } from './hjalp.js';

const rad = (g) => (g * Math.PI) / 180;
const arSynlig = (obj) => {
  for (let o = obj; o; o = o.parent) if (!o.visible) return false;
  return true;
};

let snoVaderTex = null;
let regnVaderTex = null;

/** Rullar vädertexturerna för snö och regn över fönster en gång per bildruta (bara om de skapats). */
export function uppdateraVaderTexturer(dt = 0.016) {
  if (snoVaderTex) {
    snoVaderTex.offset.x = (snoVaderTex.offset.x - dt * 0.52) % 1;
    snoVaderTex.offset.y = (snoVaderTex.offset.y + dt * 0.26) % 1;
  }
  if (regnVaderTex) {
    regnVaderTex.offset.x = (regnVaderTex.offset.x - dt * 0.14) % 1;
    regnVaderTex.offset.y = (regnVaderTex.offset.y + dt * 1.15) % 1;
  }
}

/** Svävande dammkorn i inomhusljus (verkliga stilen). Returnerar uppdaterare (t, kamera, dt). */
export function byggDamm(scen, W, D, H, { mobil = false } = {}) {
  const N = mobil ? 42 : 70;
  const pos = new Float32Array(N * 3);
  const fas = new Float32Array(N);
  const bW = Math.max(1, W - 0.6), bD = Math.max(1, D - 0.6), minY = 0.45, maxY = Math.max(1.4, H - 0.25);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * bW;
    pos[i * 3 + 1] = minY + Math.random() * (maxY - minY);
    pos[i * 3 + 2] = (Math.random() - 0.5) * bD;
    fas[i] = Math.random() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({
    color: '#ffe5b4', map: T.glod(), size: 0.045, transparent: true, opacity: 0.26,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, m);
  pts.raycast = INGEN_TRAFF;
  scen.add(pts);
  return (t, _k, dt = 0.016) => {
    if (!scen.visible) return;
    const a = geo.attributes.position, v = a.array;
    for (let i = 0; i < N; i++) {
      const f = fas[i];
      v[i * 3] += Math.sin(t * 0.35 + f) * dt * 0.035;
      v[i * 3 + 1] += (0.014 + Math.cos(t * 0.25 + f * 1.7) * 0.012) * dt;
      v[i * 3 + 2] += Math.cos(t * 0.3 + f * 1.3) * dt * 0.035;
      if (v[i * 3 + 1] > maxY) {
        v[i * 3 + 1] = minY;
        v[i * 3] = (Math.random() - 0.5) * bW;
        v[i * 3 + 2] = (Math.random() - 0.5) * bD;
      }
    }
    a.needsUpdate = true;
  };
}

/** Levande lågor, glöd, stigande gnistor i eldstad samt svag ånga ur kopparkannan på vedspisen. */
export function byggEld(def, grupp) {
  if (def.typ === 'eldstad') {
    const rot = new THREE.Group();
    rot.position.set(0, 0.08, 0.16);
    grupp.add(rot);

    const yttre = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.34, 7),
      new THREE.MeshBasicMaterial({ color: '#ff6a18', transparent: true, opacity: 0.58, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    yttre.position.set(-0.02, 0.16, 0);
    yttre.raycast = INGEN_TRAFF; yttre.userData.eld = true;
    rot.add(yttre);

    const inre = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.24, 6),
      new THREE.MeshBasicMaterial({ color: '#ffd26a', transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    inre.position.set(0.03, 0.12, 0.02);
    inre.raycast = INGEN_TRAFF; inre.userData.eld = true;
    rot.add(inre);

    const N = 16;
    const pos = new Float32Array(N * 3);
    const fart = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.42;
      pos[i * 3 + 1] = Math.random() * 0.58;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.12;
      fart[i] = 0.22 + Math.random() * 0.24;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const gnistor = new THREE.Points(geo, new THREE.PointsMaterial({
      color: '#ffae42', map: T.glod(), size: 0.042, transparent: true, opacity: 0.85,
      depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    gnistor.raycast = INGEN_TRAFF;
    rot.add(gnistor);

    const fas = Math.random() * 10;
    return (t, _k, dt = 0.016) => {
      if (!arSynlig(grupp)) return;
      const f1 = Math.sin(t * 9.5 + fas), f2 = Math.sin(t * 17.3 + fas * 1.7);
      yttre.scale.set(0.92 + f1 * 0.1, 0.85 + f2 * 0.18, 0.92 - f1 * 0.08);
      yttre.rotation.z = f1 * 0.09;
      inre.scale.set(0.9 + f2 * 0.12, 0.82 + f1 * 0.2, 0.9);
      inre.rotation.z = -f2 * 0.1;
      const a = geo.attributes.position, v = a.array;
      for (let i = 0; i < N; i++) {
        v[i * 3 + 1] += fart[i] * dt;
        v[i * 3] += Math.sin(t * 3.5 + i * 2.1) * dt * 0.08;
        if (v[i * 3 + 1] > 0.62) {
          v[i * 3] = (Math.random() - 0.5) * 0.36;
          v[i * 3 + 1] = 0.02;
          v[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
        }
      }
      a.needsUpdate = true;
    };
  }

  if (def.typ === 'vedspis' || (def.typ === 'kamin' && def.lyser !== false)) {
    const glod = new THREE.Sprite(new THREE.SpriteMaterial({
      map: T.glod(), color: '#ff7d2a', transparent: true, opacity: 0.38,
      depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    const ved = def.typ === 'vedspis';
    glod.position.set(ved ? -0.15 : 0, 0.4, ved ? 0.35 : 0.25);
    const basS = ved ? 0.52 : 0.36;
    glod.scale.set(basS, basS * 0.75, 1);
    glod.raycast = INGEN_TRAFF;
    grupp.add(glod);

    let angGeo = null, angFart = null;
    const angN = 6;
    if (ved && def.kanna !== false) {
      const angPos = new Float32Array(angN * 3);
      angFart = new Float32Array(angN);
      for (let i = 0; i < angN; i++) {
        angPos[i * 3] = 0.08 + (Math.random() - 0.5) * 0.04;
        angPos[i * 3 + 1] = 0.94 + (i / angN) * 0.35;
        angPos[i * 3 + 2] = (Math.random() - 0.5) * 0.04;
        angFart[i] = 0.10 + Math.random() * 0.06;
      }
      angGeo = new THREE.BufferGeometry();
      angGeo.setAttribute('position', new THREE.BufferAttribute(angPos, 3));
      const anga = new THREE.Points(angGeo, new THREE.PointsMaterial({
        color: '#e8ecee', map: T.snoflinga(), size: 0.065, transparent: true, opacity: 0.16,
        depthWrite: false,
      }));
      anga.userData.ejSkugga = true;
      anga.raycast = INGEN_TRAFF;
      grupp.add(anga);
    }

    const fas = Math.random() * 10;
    return (t, _k, dt = 0.016) => {
      if (!arSynlig(grupp)) return;
      const p = 0.86 + 0.1 * Math.sin(t * 7.5 + fas) + 0.06 * Math.sin(t * 16 + fas);
      glod.material.opacity = 0.38 * p;
      glod.scale.set(basS * p, basS * 0.75 * p, 1);
      if (angGeo) {
        const a = angGeo.attributes.position, v = a.array;
        for (let i = 0; i < angN; i++) {
          v[i * 3 + 1] += angFart[i] * dt;
          v[i * 3] += Math.sin(t * 2.2 + i * 1.4) * dt * 0.025;
          if (v[i * 3 + 1] > 1.29) {
            v[i * 3] = 0.08 + (Math.random() - 0.5) * 0.03;
            v[i * 3 + 1] = 0.94;
            v[i * 3 + 2] = (Math.random() - 0.5) * 0.03;
          }
        }
        a.needsUpdate = true;
      }
    };
  }
  return null;
}

/** Roterande svag ljusstråle ur fyrens Fresnel-lins i fall 6. */
export function byggFyrstrale(def, grupp) {
  if (def.typ !== 'lins' || def.ljus === false) return null;
  const nav = new THREE.Group();
  nav.position.set(0, 1.32, 0);
  const straleMat = new THREE.MeshBasicMaterial({
    color: '#ffdf92', transparent: true, opacity: 0.09,
    side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const langd = 4.6;
  const geo = new THREE.ConeGeometry(1.05, langd, 16, 1, true);
  // Spetsen i linsen, bredden utåt längs ±Z
  for (const dir of [1, -1]) {
    const kon = new THREE.Mesh(geo, straleMat);
    kon.rotation.x = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
    kon.position.z = dir * (langd / 2 + 0.22);
    kon.raycast = INGEN_TRAFF;
    nav.add(kon);
  }
  grupp.add(nav);
  return (t) => {
    if (!arSynlig(grupp)) return;
    nav.rotation.y = t * 0.45;
  };
}

const FONSTER_TYPER = new Set(['fonster', 'dagfonster', 'tagfonster', 'stormfonster', 'lanternglas', 'lucka']);

/**
 * Ger rummet levande detaljer i den verkliga stilen (efter inredRum så inga bounding boxes rubbas):
 * - lampglorior som överlever GLB-utbyte och gatlyktans ljuskägla
 * - rörlig snöyra/stormregn och diskret fjärrblixt bakom fönster
 * - svalt månljus eller varmt dagsljus på golvet framför fönster (varmt mot kallt)
 * - levande dansande ljuslågor, andande glorior och bris i öppna fönsters gardiner.
 */
export function byggRumLiv(mal, objPoster, rum, { mobil = false } = {}) {
  const W = rum.bredd || 6, D = rum.djup || 6;
  const blixtar = [];

  const laggGloria = (x, y, z, skala, basOp, auraSkala = null, auraOp = null) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: T.ljusgloria(), transparent: true, opacity: basOp, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    s.position.set(x, y, z);
    s.scale.setScalar(skala);
    s.userData.ejSkugga = true;
    s.userData.gloria = true;
    s.userData.basSkala = skala;
    s.userData.basOp = basOp;
    s.raycast = INGEN_TRAFF;
    mal.add(s);
    if (auraSkala) {
      const a = new THREE.Sprite(new THREE.SpriteMaterial({
        map: T.ljusgloria(), color: '#ffcb80', transparent: true, opacity: auraOp ?? 0.11, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      a.position.set(x, y, z);
      a.scale.setScalar(auraSkala);
      a.userData.ejSkugga = true;
      a.userData.bloomAura = true;
      a.userData.basSkala = auraSkala;
      a.userData.basOp = auraOp ?? 0.11;
      a.raycast = INGEN_TRAFF;
      mal.add(a);
    }
    return s;
  };

  for (const { def, grupp } of objPoster) {
    const [px, py = 0, pz] = def.pos || [0, 0, 0];

    // A. Lampglorior + yttre mobilvänlig bloom-aura (överlever GLB-utbyte)
    if (def.typ === 'ljuskrona') {
      laggGloria(px, py - 0.55, pz, 0.95, 0.22, 2.25, 0.12);
    } else if (def.typ === 'oljelampa' && def.modell) {
      laggGloria(px, py + 0.28, pz, 0.26, 0.26, 0.72, 0.11);
    } else if (def.typ === 'gaslykta') {
      laggGloria(px, py + 3.08, pz, 0.85, 0.34, 2.15, 0.15);
      const kon = new THREE.Mesh(
        new THREE.ConeGeometry(1.55, 2.95, mobil ? 14 : 20, 1, true),
        new THREE.MeshBasicMaterial({
          map: T.ljuskon(), color: '#ffd492', transparent: true, opacity: 0.065,
          depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        }),
      );
      kon.position.set(px, py + 1.52, pz);
      kon.userData.ejSkugga = true;
      kon.raycast = INGEN_TRAFF;
      mal.add(kon);
    } else if (def.typ === 'vagglampa' && def.ljus !== false) {
      const a = new THREE.Sprite(new THREE.SpriteMaterial({
        map: T.ljusgloria(), color: '#ffca7a', transparent: true, opacity: 0.10, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      a.position.set(0, 0.06, 0.22);
      a.scale.setScalar(1.05);
      a.userData.ejSkugga = true;
      a.userData.bloomAura = true;
      a.userData.behall = true;
      a.raycast = INGEN_TRAFF;
      grupp.add(a);
    } else if (def.typ === 'ljusstake' && def.ljus) {
      laggGloria(px, py + 0.48, pz, 0.36, 0.20, 0.92, 0.10);
    } else if (def.typ === 'kandelaber' && def.lyser) {
      laggGloria(px, py + 1.38, pz, 0.52, 0.22, 1.35, 0.12);
    } else if (def.typ === 'eldstad') {
      laggGloria(px, py + 0.34, pz, 0.72, 0.16, 1.75, 0.11);
    } else if (def.typ === 'vedspis' || (def.typ === 'kamin' && def.lyser !== false)) {
      laggGloria(px, py + 0.42, pz, 0.45, 0.14, 1.15, 0.09);
    } else if (def.typ === 'lins' && def.ljus !== false) {
      laggGloria(px, py + 1.32, pz, 1.1, 0.28, 2.75, 0.16);
    }

    // B. Rörligt fönsterväder, svag inre glasreflektion och fönsterljus på golvet
    if (!FONSTER_TYPER.has(def.typ)) continue;
    const fg = new THREE.Group();
    fg.position.copy(grupp.position);
    fg.rotation.y = grupp.rotation.y;
    fg.userData.ejSkugga = true;
    fg.raycast = INGEN_TRAFF;
    mal.add(fg);

    const fw = def.typ === 'lanternglas' ? (def.langd || 3)
      : def.typ === 'fonster' ? 1.3
        : def.typ === 'tagfonster' ? (def.bredd || 0.9)
          : def.typ === 'stormfonster' ? (def.bredd || 0.8)
            : def.typ === 'lucka' ? (def.bredd || 0.9)
              : (def.bredd || 1.0);
    const fh = def.typ === 'lanternglas' ? (def.hojd || 1.8)
      : def.typ === 'fonster' ? 1.7
        : def.typ === 'tagfonster' ? (def.hojd || 0.75)
          : def.typ === 'stormfonster' ? (def.hojd || 1.0)
            : def.typ === 'lucka' ? (def.hojd || 1.2)
              : (def.hojd || 1.3);
    const fy0 = def.typ === 'lanternglas' ? (def.y0 ?? 0.95)
      : def.typ === 'fonster' ? 0.9
        : def.typ === 'tagfonster' || def.typ === 'stormfonster' ? (def.y0 ?? 1.0)
          : (def.y0 ?? 0.9);
    const fcy = fy0 + fh / 2;

    if (def.typ === 'tagfonster' || def.typ === 'lucka') {
      snoVaderTex ||= T.fonsterSno();
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(fw, fh),
        new THREE.MeshBasicMaterial({ map: snoVaderTex, transparent: true, opacity: 0.68, depthWrite: false }),
      );
      m.position.set(0, fcy, 0.016);
      m.userData.ejSkugga = true;
      m.raycast = INGEN_TRAFF;
      fg.add(m);
    } else if (def.typ === 'stormfonster' || def.typ === 'lanternglas') {
      regnVaderTex ||= T.fonsterRegn();
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(fw, fh),
        new THREE.MeshBasicMaterial({ map: regnVaderTex, transparent: true, opacity: def.typ === 'lanternglas' ? 0.58 : 0.62, depthWrite: false }),
      );
      m.position.set(0, fcy, 0.016);
      m.userData.ejSkugga = true;
      m.raycast = INGEN_TRAFF;
      fg.add(m);

      const blixtMat = new THREE.MeshBasicMaterial({
        color: '#b8d6ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const bp = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), blixtMat);
      bp.position.set(0, fcy, 0.018);
      bp.userData.ejSkugga = true;
      bp.raycast = INGEN_TRAFF;
      fg.add(bp);
      blixtar.push(blixtMat);
    }

    // Diskret varm inre fönsterspegling på stängda nattfönster
    const arNattFonster = def.typ === 'fonster' || def.typ === 'tagfonster' || def.typ === 'stormfonster' || (def.typ === 'dagfonster' && def.natt);
    if (arNattFonster && !def.oppet && !def.dragen && rum.miljo !== 'ute') {
      const refl = new THREE.Mesh(
        new THREE.PlaneGeometry(fw * 0.96, fh * 0.96),
        new THREE.MeshBasicMaterial({
          map: T.ljusgloria(), color: '#ffc98a', transparent: true, opacity: 0.065,
          depthWrite: false, blending: THREE.AdditiveBlending,
        }),
      );
      refl.position.set(0, fcy + fh * 0.08, 0.022);
      refl.renderOrder = 1;
      refl.userData.ejSkugga = true;
      refl.raycast = INGEN_TRAFF;
      fg.add(refl);
    }

    if (!def.dragen && rum.miljo !== 'ute' && def.typ !== 'lanternglas') {
      const arDag = def.typ === 'dagfonster' && !def.natt;
      const inX = Math.sin(grupp.rotation.y);
      const inZ = Math.cos(grupp.rotation.y);
      const rumUtrymme = Math.abs(inX) > Math.abs(inZ)
        ? Math.max(0.4, (W / 2 - Math.abs(px)) + W * 0.45)
        : Math.max(0.4, (D / 2 - Math.abs(pz)) + D * 0.45);
      const maxDjup = Math.max(0.45, Math.min(1.45, rumUtrymme - 0.16, (Math.abs(inX) > Math.abs(inZ) ? W : D) - 0.35));
      const golvLjus = new THREE.Mesh(
        new THREE.PlaneGeometry(fw * 1.15, maxDjup),
        new THREE.MeshBasicMaterial({
          map: T.fonsterLjus(),
          color: arDag ? '#ffeac0' : '#82a8d8',
          transparent: true,
          opacity: arDag ? 0.15 : def.typ === 'tagfonster' ? 0.07 : 0.10,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      // rotation.x = -PI/2 lägger lokal +Y (v=1, ljusaste kanten av fonsterLjus) mot -Z (dikt mot fönstret vid z = 0.08).
      golvLjus.rotation.x = -Math.PI / 2;
      golvLjus.position.set(0, 0.006, 0.08 + maxDjup / 2);
      golvLjus.userData.ejSkugga = true;
      golvLjus.raycast = INGEN_TRAFF;
      fg.add(golvLjus);

      if (arDag) {
        const strak = new THREE.Mesh(
          new THREE.PlaneGeometry(fw * 0.92, 1.55),
          new THREE.MeshBasicMaterial({
            map: T.fonsterLjus(), color: '#ffeac0', transparent: true, opacity: 0.04,
            depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
          }),
        );
        strak.rotation.x = -rad(46);
        strak.position.set(0, Math.max(0.65, fcy - 0.55), 0.56);
        strak.userData.ejSkugga = true;
        strak.raycast = INGEN_TRAFF;
        fg.add(strak);
      }
    }
  }

  // C. Samla levande flammor, glorior och gardiner i rummet
  const flammor = [];
  const glorior = [];
  const gardiner = [];
  let fi = 0, gi = 0, di = 0;
  mal.traverse((o) => {
    if (o.userData?.flamma) {
      flammor.push({ o, bas: o.userData.basScale || [o.scale.x, o.scale.y, o.scale.z], fas: fi++ * 1.9 + 0.7 });
    }
    if (o.userData?.gloria) {
      const m = o.material;
      glorior.push({
        o,
        m,
        basOp: o.userData.basOp ?? m?.opacity ?? 0.25,
        basSkala: o.userData.basSkala ?? null,
        fas: gi++ * 2.3 + 0.4,
      });
    }
    if (o.userData?.gardinVind) {
      gardiner.push({
        o,
        sida: o.userData.gardinVind,
        basRotX: o.rotation.x,
        basRotZ: o.rotation.z,
        basPosZ: o.position.z,
        fas: di++ * 1.7 + 0.3,
      });
    }
  });

  // D. Uppdaterare per bildruta (0 CPU i dolda rum)
  return (t) => {
    if (!mal.visible) return;

    for (const f of flammor) {
      if (!f.o.visible) continue;
      const s1 = Math.sin(t * 7.8 + f.fas), s2 = Math.sin(t * 14.3 + f.fas * 1.7);
      f.o.scale.set(f.bas[0] * (0.95 + s1 * 0.05), f.bas[1] * (0.90 + s2 * 0.14), f.bas[2] * (0.95 - s1 * 0.05));
      f.o.rotation.z = s1 * 0.08 + s2 * 0.03;
    }

    for (const g of glorior) {
      if (!g.o.visible) continue;
      const p = 1 + 0.12 * Math.sin(t * 3.1 + g.fas) + 0.05 * Math.sin(t * 7.4 + g.fas * 1.5);
      if (g.m) g.m.opacity = g.basOp * p;
      if (g.basSkala) g.o.scale.setScalar(g.basSkala * (0.95 + 0.05 * p));
    }

    for (const gd of gardiner) {
      if (!gd.o.visible) continue;
      const w = Math.sin(t * 1.05 + gd.fas) * 0.65 + Math.sin(t * 2.15 + gd.fas * 1.4) * 0.35;
      gd.o.rotation.x = gd.basRotX - (0.015 + w * 0.035);
      gd.o.rotation.z = gd.basRotZ + gd.sida * w * 0.022;
      gd.o.position.z = gd.basPosZ + (0.008 + w * 0.012);
    }

    if (blixtar.length) {
      const cykel = (t + 4.5) % 18;
      let styrka = 0;
      if (cykel < 0.09) styrka = 1;
      else if (cykel >= 0.15 && cykel < 0.25) styrka = 0.72;
      else if (cykel >= 0.25 && cykel < 0.36) styrka = 0.72 * (1 - (cykel - 0.25) / 0.11);
      const op = styrka * 0.24;
      for (const bm of blixtar) bm.opacity = op;
    }
  };
}
