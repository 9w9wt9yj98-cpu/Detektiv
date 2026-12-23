// Levande 3D-stämning: svävande dammkorn, flammor och gnistor i eldstäder samt roterande fyrljusstråle.
// Alla effekter använder lätta geometrier/partiklar utan egna texturfiler och blockerar aldrig klick (raycast).
import * as THREE from '../../vendor/three/three.module.min.js';
import * as T from './texturer.js';
import { INGEN_TRAFF } from './hjalp.js';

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

/** Levande lågor, glöd och stigande gnistor i eldstad, vedspis eller tänd kamin. */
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
    yttre.raycast = INGEN_TRAFF;
    rot.add(yttre);

    const inre = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.24, 6),
      new THREE.MeshBasicMaterial({ color: '#ffd26a', transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    inre.position.set(0.03, 0.12, 0.02);
    inre.raycast = INGEN_TRAFF;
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
    const fas = Math.random() * 10;
    return (t) => {
      const p = 0.86 + 0.1 * Math.sin(t * 7.5 + fas) + 0.06 * Math.sin(t * 16 + fas);
      glod.material.opacity = 0.38 * p;
      glod.scale.set(basS * p, basS * 0.75 * p, 1);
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
  return (t) => { nav.rotation.y = t * 0.45; };
}
