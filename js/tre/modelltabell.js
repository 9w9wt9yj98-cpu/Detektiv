// Automatisk tabell över standard-3D-modeller (CC0 från Poly Haven, se modeller/KALLOR.md) i den verkliga stilen.
// Importerar varken three.js eller GLTFLoader, så den enkla stilen (?stil=vanlig) laddar aldrig modelladdaren.

const ANTECKNINGSBOK = {
  fil: 'modeller/binder_notebook.glb',
  nod: 'binder_notebook_closed',
  passa: 'skala',
  skala: 1.35,
  rot: [0, 14, 0],
};

const LIGGARE = {
  fil: 'modeller/binder_notebook.glb',
  nod: 'binder_notebook',
  passa: 'box',
};

const VAGGLAMPA = {
  fil: 'modeller/industrial_wall_sconce.glb',
  passa: 'skala',
  skala: 1.05,
  pos: [0, 0.02, 0],
  lyser: ['industrial_wall_sconce_bulb'],
};

const FLASKA = {
  fil: 'modeller/wine_bottle_bordeaux.glb',
  passa: 'skala',
  skala: 1.12,
};

const KOPP = {
  fil: 'modeller/tea_set_01.glb',
  nod: 'kopp',
  passa: 'skala',
  skala: 1.0,
};

const KANNA = {
  fil: 'modeller/tea_set_01.glb',
  nod: 'kanna',
  passa: 'skala',
  skala: 1.15,
};

const TALLRIK = {
  fil: 'modeller/tea_set_01.glb',
  nod: 'tallrik',
  passa: 'skala',
  skala: 1.28,
};

const LJUSSTAKE = {
  fil: 'modeller/brass_candleholders.glb',
  nod: 'brass_candleholder_02',
  passa: 'skala',
  skala: 1.12,
  lyser: ['brass_candleholders_flame'],
};

const KANDELABER = {
  fil: 'modeller/brass_candleholders.glb',
  nod: 'brass_candleholder_03',
  passa: 'skala',
  skala: 1.45,
  lyser: ['brass_candleholders_flame'],
};

const STALHYLLA = {
  fil: 'modeller/steel_frame_shelves_01.glb',
  passa: 'box',
};

const GOTISKT_SKAP = {
  fil: 'modeller/gothic_cabinet_01.glb',
  passa: 'golv',
};

const RESVASKA = {
  fil: 'modeller/vintage_suitcase_02.glb',
  passa: 'golv',
};

const KONTORSSTOL = {
  fil: 'modeller/dining_chair_02.glb',
  passa: 'box',
};

/**
 * Returnerar den 3D-modellspec som ska användas för `def` i den verkliga stilen, eller null om prefaben ska stå kvar.
 * Explicita `def.modell` (inklusive `false` för att tvinga prefab) vinner alltid.
 */
export function standardModell(def, { fallId = null, rumId = null } = {}) {
  if (def.modell === false) return null;
  // Skrivborden byggs numera i exakta mått med svarvade ben och lådor (foremal/mobler.js) i stället för att en modell sträcks.
  if (def.typ === 'bord' && def.modell?.fil === 'modeller/wooden_table_02.glb') return null;
  if (def.modell) return def.modell;

  switch (def.typ) {
    case 'bjork':
      return { fil: `modeller/natur_bjork_${(def.seed || 1) % 2 ? 'a' : 'b'}.glb`, passa: 'skala', skala: (def.hojd || 5) / 6.4 * 1.15, rot: [0, (def.seed || 1) * 67, 0] };
    case 'buss':
      return { fil: 'modeller/buss.glb', passa: 'skala', skala: 1, farger: { kaross: def.farg || '#e8e2d0', rand: def.rand || '#2e4a6a' } };
    case 'bil':
      return { fil: 'modeller/bil.glb', passa: 'skala', skala: 1, farger: { kaross: def.farg || '#7a2a22' } };
    case 'gran':
      return { fil: 'modeller/natur_gran.glb', passa: 'skala', skala: (def.hojd || 6) / 7 * 1.1 };
    case 'taeckt':
      return { fil: 'modeller/tacke.glb', passa: 'skala', skala: 0.95, tyg: def.farg || '#6b6456' };
    case 'anteckningsbok':
      return ANTECKNINGSBOK;
    case 'liggare':
      return def.farg ? { ...LIGGARE, tona: def.farg } : LIGGARE;
    case 'vagglampa':
      return VAGGLAMPA;
    case 'flaska':
      return FLASKA;
    case 'kaffekopp':
      return KOPP;
    case 'kaffekanna':
      return KANNA;
    case 'tallrik':
      return TALLRIK;
    case 'ljusstake':
      // Fall 4:s sal förekommer i foton i bildjämförelsen – behåll samma ljusstake där.
      if (fallId === 'brudskalen' && rumId === 'salen') return null;
      return LJUSSTAKE;
    case 'kandelaber':
      return KANDELABER;
    case 'vaggur':
      if (def.krossad || def.id === 'pendyl' || def.id === 'barometer') return null;
      return {
        fil: 'modeller/wall_clock.glb',
        passa: 'skala',
        skala: 1.1,
        pos: [0, -0.026, 0.028],
        glas: ['wall_clock_glass'],
        urtavla: { nod: 'wall_clock_glass', tid: def.tid || [10, 10] },
      };
    case 'bokhylla':
      // Sovrummets bokhylla har en viktig lucka i bokraden; kontorets bär kopian av brudskålen.
      if ((fallId === 'nyarsnatten-pa-vitanas' && rumId === 'biblioteket')
        || (fallId === 'kvart-i-elva' && rumId === 'poliskammaren')
        || (fallId === 'klockan-i-observatoriet' && rumId === 'raknekammaren')) {
        return GOTISKT_SKAP;
      }
      return null;
    case 'hylla':
      if ((fallId === 'fjallgarden-1968' && rumId === 'arkivet')
        || (fallId === 'sista-akten' && rumId === 'undre')
        || (fallId === 'klockan-i-observatoriet' && rumId === 'verkstaden')) {
        return STALHYLLA;
      }
      return null;
    case 'resvaska':
      // Portföljen i fall 2 och Mikaels moderna väska i fall 4 behåller sina egna prefaber.
      if (fallId === 'fjallgarden-1968' && rumId === 'skidrummet') return RESVASKA;
      return null;
    case 'stolModern':
      if (fallId === 'brudskalen' && rumId === 'kontoret') return KONTORSSTOL;
      return null;
    default:
      return null;
  }
}
