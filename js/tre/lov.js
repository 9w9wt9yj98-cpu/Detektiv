// Lövens material (delas av modell-laddaren och naturen) och vindens klocka.
export const tid = { value: 0 };

/** Löv: mjukt ljus genom kronan (normalerna pekar utåt från kronans mitt och vänds inte på baksidan) och en svag vind. */
export function lovMaterial(m) {
  if (m.userData.lov) return m;
  m.userData.lov = true;
  m.onBeforeCompile = (s) => {
    s.uniforms.uTid = tid;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTid;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat vf = position.x * 1.3 + position.z * 1.7;\ntransformed += vec3(sin(uTid * 1.1 + vf), 0.5 * sin(uTid * 1.7 + vf * 1.3), cos(uTid * 0.9 + vf)) * 0.018;');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);\nnonPerturbedNormal = normal;');
  };
  return m;
}
