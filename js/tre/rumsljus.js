// Ljuset i ett hus med flera rum (den verkliga stilen). Varje rum har sitt eget omgivningsljus och sina egna lampor,
// bundna till rummets material. Då ser ett rum likadant ut oavsett var spelaren står, och inget byts när man går
// genom en dörr. (Tidigare byttes ljuset för hela scenen i samma ögonblick som spelaren passerade tröskeln.)
import * as THREE from '../../vendor/three/three.module.min.js';
import { DELADE } from './foremal/grund.js';

// Lampor utan skugga skulle lysa genom väggen in i grannrummet. Varje lampa bär därför rummets nummer i sista
// decimalerna av sitt avtagande (decay 2,003 = rum 3; skillnaden i ljus är omärklig), och materialet hoppar över
// skugglösa lampor från andra rum. Lampor med skugga stoppas redan av väggarna och får lysa ut genom öppna dörrar.
const KOD = `#if UNROLLED_LOOP_INDEX >= NUM_POINT_LIGHT_SHADOWS
		if ( uRum > 0.5 ) { float lampRum = floor( ( pointLight.decay - 2.0 ) * 1000.0 + 0.5 ); if ( lampRum > 0.5 && abs( lampRum - uRum ) > 0.5 ) directLight.color = vec3( 0.0 ); }
		#endif
		`;
const LJUSKOD = (() => {
  const s = THREE.ShaderChunk.lights_fragment_begin, i = s.search(/RE_Direct\s*\(\s*directLight/);
  return i < 0 ? null : s.slice(0, i) + KOD + s.slice(i);
})();

export const markLampa = (l, nr) => { l.decay = 2 + nr / 1000; };

/** Ger varje rum egna material som är bundna till rummets nummer. Bilder och shaderprogram delas fortfarande. */
export function rumsMaterial(grupp, nr) {
  const nya = new Map(), alla = [];
  const byt = (m) => {
    if (!m?.isMeshStandardMaterial) return m;
    if (nya.has(m)) return nya.get(m);
    const k = DELADE.has(m) ? m.clone() : m; // material som bara finns i det här rummet kan vara animerade och behålls
    if (k !== m) { k.userData = { ...m.userData, delatFran: m.uuid }; k.onBeforeCompile = m.onBeforeCompile; }
    if (LJUSKOD && !k.userData.rumsljus) {
      k.userData.rumsljus = true;
      const forut = k.onBeforeCompile, nyckel = forut === THREE.Material.prototype.onBeforeCompile ? '' : forut.toString();
      k.onBeforeCompile = function (s, r) {
        forut.call(this, s, r);
        s.uniforms.uRum = { value: nr };
        s.fragmentShader = 'uniform float uRum;\n' + s.fragmentShader.replace('#include <lights_fragment_begin>', LJUSKOD);
      };
      k.customProgramCacheKey = () => 'rumsljus' + nyckel;
    }
    nya.set(m, k); alla.push(k);
    return k;
  };
  grupp.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(byt) : byt(o.material); });
  return alla;
}
