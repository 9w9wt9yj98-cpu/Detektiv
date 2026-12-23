// Delade hjälpfunktioner för 3D-scener (inga tunga beroenden).

export const INGEN_TRAFF = () => {};

/** Stänger av raycast på alla nät i ett delträd (och valfritt även skuggkastning). */
export function ejKlickbar(rot, { ejSkugga = false } = {}) {
  rot.traverse((o) => {
    if (!o.isMesh) return;
    o.raycast = INGEN_TRAFF;
    if (ejSkugga) {
      o.castShadow = false;
      o.userData.ejSkugga = true;
      o.receiveShadow = true;
    }
  });
  return rot;
}

/** Döljer alla nät i ett delträd och flyttar dem till oanvänt lager 31 så de inte träffas av raycast. */
export function doljMesh(rot, { allt = true } = {}) {
  rot.traverse((o) => {
    if (!o.isMesh || (o.userData.behall && !allt)) return;
    o.visible = false;
    o.layers.set(31);
  });
}

/** Skalar och förskjuter UV-koordinater så tapet och panel flyter sömlöst runt dörrhål. */
export function uvRekt(geo, u0, u1, v0, v1, su = 1, sv = 1) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const ux = uv.getX(i), vy = uv.getY(i);
    uv.setXY(i, (u0 + ux * (u1 - u0)) * su, (v0 + vy * (v1 - v0)) * sv);
  }
  return geo;
}

/** Skalar UV-koordinater från [0, 1] med (sx, sy). */
export function uvSkala(geo, sx, sy) {
  return uvRekt(geo, 0, 1, 0, 1, sx, sy);
}

/** Slår ihop överlappande [start, slut]-intervall till en sorterad, disjunkt lista. */
export function sloIhopIntervall(lista) {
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

/** Returnerar fria delsträckor inom [minU, maxU] som inte täcks av `blockerade` och är minst `minLangd`. */
export function friaSpan(minU, maxU, blockerade, minLangd = 0.04) {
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
  return span.filter(([a, b]) => b - a >= minLangd);
}
