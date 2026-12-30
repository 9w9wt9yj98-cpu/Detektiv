// Datadriven förstapersonsscen. Ett rum beskrivs helt i fallets JSON (moment.payload.rum).
import * as THREE from '../../vendor/three/three.module.min.js';
import { prefabs, mat, tramat, DELADE, slaIhop } from './foremal/index.js';
import * as T from './texturer.js';
import { VERKLIG } from './stil.js';
// Modell-laddaren (och GLTFLoader) hämtas bara i den verkliga stilen. Går den inte att hämta
// (t.ex. offline innan modellerna har cachats) står prefaberna kvar.
const forbattraYtor = (...a) => import('./ytor.js').then((m) => m.forbattraYtor(...a)).catch((e) => { console.warn('Texturerna kunde inte laddas', e); return false; });
const forbattraTrappa = (...a) => import('./ytor.js').then((m) => m.forbattraTrappa(...a)).catch((e) => { console.warn('Trapptexturerna kunde inte laddas', e); return false; });
const forbattraDetaljer = (...a) => import('./ytor.js').then((m) => m.forbattraDetaljer(...a)).catch((e) => { console.warn('Detaljtexturerna kunde inte laddas', e); return false; });
const ersattMedModell = (...a) => import('./modeller.js').then((m) => m.ersattMedModell(...a)).catch((e) => { console.warn('3D-modellerna kunde inte laddas', e); return false; });
const ersattPerson = (...a) => import('./personmodell.js').then((m) => m.ersattPerson(...a)).catch((e) => { console.warn('Personmodellerna kunde inte laddas', e); return null; });
import { Kontroller } from './kontroller.js';
import { standardModell } from './modelltabell.js';
import { byggDamm, byggEld, byggFyrstrale, byggRumLiv, uppdateraVaderTexturer } from './stamning.js';
import { inredRum } from './inredning.js';
import { brostpanelGeo } from './foremal/snickeri.js';
import { byggKallarschakt, taklistMesh, byggVaggarMedHal, byggDorrSmyg, byggTrappa } from './hus.js';
import { INGEN_TRAFF, uvSkala } from './hjalp.js';
import { Film, LOOK } from './film.js';
import { rumsMaterial, markLampa } from './rumsljus.js';

const OGONHOJD = 1.6, RADIE = 0.28, FART = 1.7, MAX_AVSTAND = 3.4;
// Markörerna (utropstecken m.m.) syns när man är närmare än SYNS_AVSTAND och tonas in över TONING meter.
const SYNS_AVSTAND = 4.2, TONING = 0.8, MARKOR = 0.055;
const rad = (g) => (g * Math.PI) / 180;
const objektGerNagot = (def) => !!(def.interaktiv?.ger_fynd || def.interaktiv?.ger_material);
const LJUD_BRASA = new Set(['eldstad', 'vedspis', 'kamin']);
const LJUD_TICK = new Set(['vaggur', 'pendyl', 'urverk', 'barograf', 'stjarnur', 'kronograf']);
const LJUD_FONSTER = new Set(['fonster', 'dagfonster', 'tagfonster', 'stormfonster', 'lanternglas', 'lucka']);

/**
 * Rummens lampor. I den verkliga stilen är ljuset något vitare (ögat och kameran vitbalanserar lampsken) och avtar
 * med kvadraten på avståndet som riktigt ljus, så att det bildas ljusa öar och mörka vrår i stället för jämnt sken.
 */
function lampLjus(farg, styrka, avst) {
  if (!VERKLIG) return new THREE.PointLight(farg, styrka, avst, 1.6);
  const f = new THREE.Color(farg).lerp(new THREE.Color('#ffffff'), 0.28);
  return new THREE.PointLight(f, styrka * 1.75, avst * 1.35, 2);
}

const KVALITET = 'detektiv:kvalitet';
const START_LUTNING_MOBIL = -0.16; // stående mobil: mer rum och mindre golv i första vyn
/**
 * Reflektionssonden står en aning vid sidan av rummets mitt. Marken i natur.js är ett rutnät med hörn på jämna metrar, och
 * ett hörn precis i sondkamerans sidoplan kan ge ogiltiga värden (NaN) som svärtar hela bilden (fall 3).
 */
const sondPlats = (hojd) => new THREE.Vector3(0.013, Math.min(1.5, hojd * 0.5), 0.017);

/** Ljuskägla med mjuka kanter: svagare där man ser ytan på snedden och nära kameran, så att ingen skarp slöja syns. */
function mjukKagla(m) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vKn, vKp;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvKn = normalMatrix * normal; vKp = mvPosition.xyz;');
    s.fragmentShader = 'varying vec3 vKn, vKp;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float kf = abs(dot(normalize(vKn), normalize(vKp)));\ndiffuseColor.a *= kf * kf * smoothstep(0.6, 3.5, length(vKp));\n#include <opaque_fragment>');
  };
  m.needsUpdate = true;
}

export class Rum3D {
  constructor(behallare, { onInspektera, onMeddelande, onFokus, onSteg, onBytRum, onLyssnare } = {}) {
    this.behallare = behallare;
    this.onInspektera = onInspektera; this.onMeddelande = onMeddelande; this.onFokus = onFokus; this.onSteg = onSteg; this.onBytRum = onBytRum; this.onLyssnare = onLyssnare;
    this._lugn = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._stegFas = 0; this._stegNr = 0; this._gangVikt = 0; this._miljoRorelse = null; this.golvTyp = 'tra';
    this._golvY = 0; this.husLage = false; this.aktivtRumId = null;
    this._iTrappa = false; this.husKopplingar = []; this._husLjus = [];
    this.husRum = new Map(); this.golvZoner = []; this.dorrar = new Map();
    this.personKontroller = new Map();
    this.ljudKallor = {}; this._ljudT = 0;
    this._auraAv = false; this._langsamAura = 0;
    this.fokus = null; this.onRam = null; this._v = new THREE.Vector3();
    this.renderer = new THREE.WebGLRenderer({ antialias: !VERKLIG, powerPreference: 'high-performance' });
    // Bilden börjar i full kvalitet; räcker inte bildfrekvensen sänks den stegvis (se sankKvalitet()).
    const mobil = matchMedia('(pointer: coarse)').matches;
    this.pixelkvot = Math.min(window.devicePixelRatio || 1, mobil ? (VERKLIG ? 1.75 : 1.5) : 2);
    this._langsam = 0;
    this.renderer.setPixelRatio(this.pixelkvot);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = VERKLIG ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = VERKLIG ? 1.14 : 1.05;
    // Skuggor: rummen står still, så skuggkartan räknas bara om när ett rum laddas (se skuggor()).
    this.mobil = mobil;
    // Den verkliga stilen ritas som en filmruta (tre/film.js). ?film=0 stänger av, ?kvalitet=hog låser full kvalitet.
    const val = new URLSearchParams(location.search);
    this._lastKvalitet = val.get('kvalitet') === 'hog';
    this.film = VERKLIG && val.get('film') !== '0' && Film.stods(this.renderer) ? new Film(this.renderer, { mobil }) : null;
    this._sonder = new Map();
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.domElement.className = 'rum3d-canvas';
    behallare.appendChild(this.renderer.domElement);
    // Telefonen kan ta tillbaka grafikminnet (t.ex. när appen legat i bakgrunden). three.js bygger upp
    // sitt tillstånd igen när kontexten återställs; vi pausar under tiden och fortsätter sedan.
    this._forstord = false; this.tappad = false; this._startaIgen = false;
    this.renderer.domElement.addEventListener('webglcontextlost', (e) => {
      if (this._forstord) return;
      e.preventDefault();
      this.tappad = true; this._startaIgen = this.kor; this.kor = false;
      this.onMeddelande?.('3D-vyn laddas om …');
    });
    this.renderer.domElement.addEventListener('webglcontextrestored', () => {
      this.tappad = false;
      this.renderer.shadowMap.needsUpdate = true;
      this.film?.frigorYtor(); this.slappSonder();
      if (this._miljo) { this._miljo = null; if (this.scen && VERKLIG) { this.scen.environment = this.miljoKarta(this._miljoLage || (this._utomhus ? 'ute' : 'inne')); this._sondVantar = !this.husLage; if (this.husLage) this.bindRumsljus(); } }
      if (this.film) this.film.nollstall = true;
      if (this._startaIgen) { this._startaIgen = false; this.starta(); }
    });
    this.kamera = new THREE.PerspectiveCamera(68, 1, 0.05, 60);
    this.kamera.rotation.order = 'YXZ';
    this.yaw = 0; this.pitch = 0;
    this.raycaster = new THREE.Raycaster();
    this.interaktiva = new Map();
    this.flimmer = [];
    this.levande = [];
    this.kollisioner = [];
    this.forraT = 0; this.tid = 0;
    this.kor = false;
    this.fps = 0; this._ramar = 0; this._fpsT = 0;

    const joy = document.createElement('div'); joy.className = 'joystick';
    const knopp = document.createElement('div'); knopp.className = 'joystick-knopp'; joy.appendChild(knopp);
    behallare.appendChild(joy);
    this.kontroller = new Kontroller(this.renderer.domElement, { joystick: joy, knopp, onTap: (x, y) => this.tryck(x, y) });

    this._resize = () => this.anpassa();
    this.ro = new ResizeObserver(this._resize); this.ro.observe(behallare);
    this.anpassa();
    this._loop = this.loop.bind(this);
    // Börja på den kvalitet som enheten klarade senast (glöms efter tre dygn, så att den får en ny chans).
    if (VERKLIG && !this._lastKvalitet) try {
      const { steg = 0, tid = 0 } = JSON.parse(localStorage.getItem(KVALITET) || '{}');
      if (Date.now() - tid < 3 * 864e5) for (let i = 0; i < Math.min(steg, 2); i++) this.sankKvalitet({ spara: false });
    } catch { /* trasigt värde: full kvalitet */ }
  }

  anpassa() {
    const w = this.behallare.clientWidth || 1, h = this.behallare.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.kamera.aspect = w / h;
    // Sikta på ca 60° horisontellt synfält, men högst 100° vertikalt (porträttläge)
    const asp = w / h;
    const vert = (2 * Math.atan(Math.tan(rad(30)) / asp) * 180) / Math.PI;
    this._basFov = this.kamera.fov = Math.max(60, Math.min(100, vert));
    this.kamera.updateProjectionMatrix();
  }

  skapaGolvMat(W, D, golvTyp, golvFarg) {
    const glans = golvTyp === 'tra' ? 0.45 : golvTyp === 'sno' ? 1 : 0.85;
    const metall = golvTyp === 'jarn' ? 0.6 : 0;
    if (VERKLIG && golvTyp !== 'sno') {
      return mat(golvFarg || (golvTyp === 'sten' ? '#7a756c' : golvTyp === 'jarn' ? '#4a4c50' : '#6b4a2c'), { glans, metall });
    }
    const map = golvTyp === 'sno' ? T.sno([W / 3, D / 3])
      : golvTyp === 'sten' ? T.sten([W / 1.2, D / 1.2])
        : golvTyp === 'jarn' ? T.jarnplat([W / 1.2, D / 1.2])
          : T.traGolv(golvFarg || '#6b4a2c', [W / 2.2, D / 2.2]);
    return mat('#ffffff', { map, glans, metall });
  }

  byggTakEllerHimmel(mal, rum, W, D, H, ytor) {
    if (rum.tak !== false) {
      const tak = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mat('#ffffff', { map: rum.vagg === 'sten' ? T.stenvagg() : rum.takfarg ? T.puts(rum.takfarg) : T.tak() }));
      tak.rotation.x = Math.PI / 2; tak.position.y = H;
      mal.add(tak);
      if (rum.vagg !== 'sten') ytor.tak = tak;
      return;
    }
    const himmel = new THREE.Mesh(
      new THREE.SphereGeometry(Math.max(W, D) * 1.4, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      new THREE.MeshBasicMaterial({ map: T.natthimmel(), side: THREE.BackSide, fog: false }),
    );
    himmel.position.y = H - 0.3;
    himmel.userData.ejSkugga = true;
    himmel.raycast = INGEN_TRAFF;
    mal.add(himmel);
    const kronM = mat('#24262b', { glans: 0.78 });
    for (const [L, [x, z], ry] of [
      [W, [0, -D / 2], 0], [W, [0, D / 2], Math.PI], [D, [-W / 2, 0], Math.PI / 2], [D, [W / 2, 0], -Math.PI / 2],
    ]) {
      const kron = new THREE.Mesh(new THREE.BoxGeometry(L + 0.16, 0.12, 0.16), kronM);
      kron.position.set(x, H, z); kron.rotation.y = ry; kron.translateZ(0.06);
      mal.add(kron);
    }
  }

  effektivModell(def, fallId = null, rumId = null) {
    return VERKLIG ? standardModell(def, { fallId, rumId }) : null;
  }

  registreraLjudKalla(mal, def, g) {
    const pos = g.getWorldPosition(new THREE.Vector3());
    const lagg = (typ) => { (mal[typ] ||= []).push({ x: pos.x, z: pos.z }); };
    if (LJUD_BRASA.has(def.typ) && (def.typ !== 'kamin' || def.lyser !== false)) lagg('brasa');
    if (LJUD_TICK.has(def.typ) && !def.krossad) lagg('tick');
    if (LJUD_FONSTER.has(def.typ)) {
      lagg('vind'); lagg('storm'); lagg('dropp'); lagg('faglar'); lagg('regn');
      if (def.typ === 'tagfonster') lagg('tag');
    }
  }

  /** Prefabens låda i föremålets egna koordinater, utan delar som står kvar bredvid modellen (duk, sjal, blommor). */
  beraknaPrefabBox(g, def, spec = null) {
    const eff = VERKLIG ? spec : def.modell; // spec kommer från effektivModell(); null = föremålet behåller sin prefab
    if (!VERKLIG || !eff) return null;
    const prefabBox = new THREE.Box3();
    g.updateMatrixWorld(true);
    g.traverse((o) => { if (o.isMesh && (eff.behall === false || !o.userData.behall)) prefabBox.expandByObject(o); });
    if (prefabBox.isEmpty()) prefabBox.setFromObject(g);
    return prefabBox;
  }

  laggKollision(lista, def, res, g, refBox) {
    const kollidera = def.kollision ?? res.kollision ?? true;
    if (!kollidera) return;
    if (res.fotavtryck) {
      const h = res.fotavtryck / 2;
      lista.push({ minX: g.position.x - h, maxX: g.position.x + h, minZ: g.position.z - h, maxZ: g.position.z + h });
    } else if (refBox.min.y < 1.5) {
      lista.push({ minX: refBox.min.x, maxX: refBox.max.x, minZ: refBox.min.z, maxZ: refBox.max.z });
    }
  }

  /** Skapar markör-sprite (halo) och registrerar ett interaktivt föremål i `this.interaktiva`. */
  skapaMarkor(scen, def, g, res, refBox, { klickId, rumId = null, rumGrupp = null, invRum = null, inspekterade }) {
    g.traverse((o) => { o.userData.interaktivId = klickId; });
    const typ = def.funktion === 'anteckningsbok' ? 'bok' : def.gar_till && !objektGerNagot(def) ? 'dorr' : 'ledtrad';
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.markor(typ), depthWrite: false, depthTest: false, transparent: true, sizeAttenuation: false, opacity: 0 }));
    let hp = res.haloPos;
    if (!hp) { hp = refBox.getCenter(new THREE.Vector3()); hp.y = Math.min(refBox.max.y + 0.14, 1.95); }
    else {
      hp = g.localToWorld(hp.clone());
      if (invRum) hp.applyMatrix4(invRum);
    }
    if (def.halo) hp.set(def.halo[0], def.halo[1], def.halo[2]);
    const hpWorld = rumGrupp ? rumGrupp.localToWorld(hp.clone()) : hp;
    halo.position.copy(hpWorld);
    halo.renderOrder = 10;
    halo.userData.interaktivId = klickId;
    halo.userData.bas = MARKOR * (def.halostorlek ? def.halostorlek / 0.32 : 1);
    halo.userData.y0 = hpWorld.y;
    halo.userData.typ = typ;
    halo.visible = false;
    scen.add(halo);
    const redan = rumId ? (inspekterade.has(klickId) || inspekterade.has(def.id)) : inspekterade.has(def.id);
    const post = rumId
      ? { nyckel: klickId, rumId, objId: def.id, def, grupp: g, halo, inspekterad: redan }
      : { def, grupp: g, halo, inspekterad: redan };
    this.interaktiva.set(klickId, post);
    return { halo, hp, post };
  }

  kopplaStamningOchModell(def, g, prefabBox, { arLampa, klickId, aktiv, modeller, spec = null }) {
    const eldFn = byggEld(def, g);
    if (eldFn) this.levande.push(eldFn);
    const fyrFn = byggFyrstrale(def, g);
    if (fyrFn) this.levande.push(fyrFn);
    if (prefabBox) modeller.push(ersattMedModell(g, def, prefabBox, { arLampa, klickId, aktiv, spec }));
    else if (VERKLIG && def.typ === 'person') {
      modeller.push(ersattPerson(g, def, { klickId, aktiv }).then((u) => {
        if (!u || !aktiv()) return;
        this.levande.push(u);
        this.personKontroller.set(klickId, u);
        if (def.id && !this.personKontroller.has(def.id)) this.personKontroller.set(def.id, u);
      }));
    }
  }

  skapaSno(mal, rum, W, D, H) {
    const N = rum.sno === true ? 700 : rum.sno, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * W;
      pos[i * 3 + 1] = Math.random() * H;
      pos[i * 3 + 2] = (Math.random() - 0.5) * D;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#dce8f8', map: T.snoflinga(), size: 0.052, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.NormalBlending }));
    pts.raycast = INGEN_TRAFF;
    mal.add(pts);
    return { pts, W, D, H };
  }

  sattSkuggEgenskaper(scen) {
    const lampdelar = new Set();
    for (const { grupp } of this.lampor) grupp.traverse((o) => lampdelar.add(o));
    scen.traverse((o) => {
      if (!o.isMesh) return;
      o.receiveShadow = true;
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      const lyser = m?.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.3;
      o.castShadow = !o.userData.ejSkugga && !lampdelar.has(o) && !m?.transparent && !lyser;
    });
  }

  /** Bygger rummet från JSON. `inspekterade` = id:n som redan undersökts. */
  ladda(rum, { inspekterade = new Set(), position = null, fallId = null, rumId = null } = {}) {
    this.rensa();
    this.rum = rum;
    const scen = (this.scen = new THREE.Scene());
    const aktiv = () => this.scen === scen && !this._forstord;
    const W = rum.bredd, D = rum.djup, H = rum.hojd || 3;
    const ljus = rum.ljus || {};
    const veranda = rum.miljo === 'veranda', ute = rum.miljo === 'ute';
    scen.background = new THREE.Color(rum.bakgrund || (veranda ? '#e9cfa0' : ute ? '#c8d6dc' : '#1a120a'));
    const dimma = rum.dimma || [];
    scen.fog = new THREE.Fog(dimma[2] || rum.bakgrund || (veranda ? '#e9cfa0' : '#24170c'), dimma[0] ?? (veranda ? 14 : 7), dimma[1] ?? (veranda ? 40 : 16));
    // Den verkliga stilen får en del av sitt fyllnadsljus från omgivningskartan i stället.
    // Ljusnivån beror på platsen: inomhus, dagsljus ute eller natt under öppen himmel (t.ex. gatan i snöyran).
    const natt = !ute && !veranda && rum.tak === false;
    const fyll = !VERKLIG ? 1 : ute || veranda ? 0.72 : 0.52;
    if (VERKLIG) {
      this._utomhus = ute || veranda;
      this._miljoLage = this._utomhus ? 'ute' : natt ? 'natt' : 'inne';
      scen.environment = this.miljoKarta(this._miljoLage);
      scen.environmentIntensity = this._utomhus ? 0.28 : natt ? 0.34 : 0.68;
      this.renderer.toneMappingExposure = this._utomhus ? 0.94 : natt ? 1.04 : 1.14;
      this.film?.sattLook(LOOK[this._miljoLage], true);
    }
    scen.add(this._hemi = new THREE.HemisphereLight(ljus.omgivning || (natt ? '#748db0' : '#f0d8b6'), natt ? '#121720' : '#23262e', (ljus.omgivning_styrka ?? (natt ? 0.42 : 0.48)) * fyll));
    scen.add(this._amb = new THREE.AmbientLight(natt ? '#7a94b8' : '#c8d0dc', (ljus.bas ?? (natt ? 0.10 : 0.14)) * fyll));
    this._hemiBas = this._hemi.intensity; this._ambBas = this._amb.intensity;
    if (VERKLIG && (ute || veranda)) { scen.fog.color.set('#93a08a'); scen.fog.near = 22; scen.fog.far = 75; } // diset i fotohimlens horisont
    this.sol = null; this.lampor = [];
    if (veranda || ute) { const sol = new THREE.DirectionalLight('#ffd49a', ljus.sol ?? 1.4); sol.position.set(4, 5, -8); scen.add(sol); this.sol = sol;
      if (VERKLIG) { sol.position.set(4, 3.6, -8); sol.color.set('#ffc588'); sol.intensity = (ljus.sol ?? 1.4) * 3.2; } }

    // Golv och tak. I den verkliga stilen får de riktiga texturer när de har laddats (tre/ytor.js).
    const ytor = {};
    const golvTyp = typeof rum.golv === 'object' ? rum.golv.typ : 'tra';
    const golvFarg = typeof rum.golv === 'object' ? rum.golv.farg : rum.golv;
    this.golvTyp = ute ? 'gras' : golvTyp;
    const ljudTyper = new Set((rum.ljud || []).map((x) => (typeof x === 'string' ? x : x.typ)));
    this._miljoRorelse = ljudTyper.has('tag') ? 'tag' : ljudTyper.has('vatten') ? 'bat' : null;
    this._stegFas = 0; this._stegNr = 0; this._gangVikt = 0;
    if (!ute) {
      const golv = new THREE.Mesh(new THREE.PlaneGeometry(W, D), this.skapaGolvMat(W, D, golvTyp, golvFarg));
      golv.rotation.x = -Math.PI / 2; scen.add(golv);
      ytor.golv = golv; // tre/ytor.js väljer textur efter golvtypen
    }

    // Den enkla omgivningen byggs i en egen grupp och göms när den riktiga naturen (tre/natur.js) har laddats.
    const enkel = this._enkelNatur = new THREE.Group(); if (ute || veranda) scen.add(enkel);
    if (ute) this.byggUte(rum, W, D);
    else if (veranda) this.byggVeranda(rum, W, D, H);
    else {
      this.byggTakEllerHimmel(scen, rum, W, D, H, ytor);
      const vtyp = rum.vagg || 'tapet';
      const vtex = vtyp === 'fasad' ? T.fasad(rum.fasadfarg) : vtyp === 'puts' ? T.puts(rum.putsfarg) : vtyp === 'sten' ? T.stenvagg() : vtyp === 'trapanel' ? T.trapanel(rum.panelfarg) : T.tapet(rum.tapet?.grund, rum.tapet?.monster);
      const vskala = vtyp === 'fasad' ? [1 / 7, 1 / H] : vtyp === 'sten' ? [1 / 2.2, 1 / 2.2] : [1 / 1.1, 1 / 1.1];
      const tapet = mat('#ffffff', { map: vtex, glans: 0.92 });
      const pan = VERKLIG ? tramat(rum.panel || '#5a3b22', 0.5) : mat('#ffffff', { map: T.panel(rum.panel || '#5a3b22'), glans: 0.55 });
      if (vtyp === 'tapet' || vtyp === 'puts' || vtyp === 'fasad') { ytor.vagg = tapet; ytor.vaggTyp = vtyp; ytor.H = H; }
      if (rum.panel !== false && !VERKLIG) ytor.panel = pan;
      const sidor = [
        [W, [0, -D / 2], 0], [W, [0, D / 2], Math.PI], [D, [-W / 2, 0], Math.PI / 2], [D, [W / 2, 0], -Math.PI / 2],
      ];
      for (const [L, [x, z], ry] of sidor) {
        const v = new THREE.Mesh(uvSkala(new THREE.PlaneGeometry(L, H), L * vskala[0], H * vskala[1]), tapet);
        v.position.set(x, H / 2, z); v.rotation.y = ry; scen.add(v);
        (ytor.vaggar ||= []).push(v);
        if (rum.panel === false) continue;
        if (VERKLIG) {
          const p = new THREE.Mesh(brostpanelGeo(-L / 2, L / 2), pan), t = taklistMesh(rum, L, H);
          for (const m of [p, t]) { m.position.x = x; m.position.z = z; m.rotation.y = ry; scen.add(m); }
          continue;
        }
        const p = new THREE.Mesh(uvSkala(new THREE.BoxGeometry(L, 0.9, 0.03), L / 1.6, 1), pan);
        p.position.set(x, 0.45, z); p.rotation.y = ry; p.translateZ(0.015); scen.add(p);
        const list = new THREE.Mesh(new THREE.BoxGeometry(L, 0.1, 0.06), mat('#3a2412'));
        list.position.set(x, H - 0.05, z); list.rotation.y = ry; list.translateZ(0.03); scen.add(list);
      }
    }

    // Föremål
    const ctx = { ljus: (grupp, pos, farg, styrka, avst, flimrar) => {
      const l = lampLjus(farg, styrka, avst); l.position.copy(pos); grupp.add(l);
      this.lampor.push({ l, grupp });
      if (flimrar) this.flimmer.push({ l, bas: styrka, fas: Math.random() * 10 });
    } };
    const modeller = [];
    const objPoster = [];
    this.ljudKallor = {};
    for (const def of rum.objekt || []) {
      const fab = prefabs[def.typ];
      if (!fab) { console.warn('Okänd föremålstyp', def.typ); continue; }
      const res = fab(def, ctx);
      const spec = this.effektivModell(def, fallId, rumId);
      const g = slaIhop(res.grupp, { utomDelar: VERKLIG && !!spec?.delar }); // färre ritanrop: en mesh per material och föremål
      const prefabBox = this.beraknaPrefabBox(g, def, spec);
      const [x, y, z] = def.pos || [0, 0, 0];
      g.position.set(x, y || 0, z);
      g.rotation.y = rad(def.rot || 0);
      if (def.skala) g.scale.setScalar(def.skala);
      scen.add(g);
      g.updateMatrixWorld(true);
      this.registreraLjudKalla(this.ljudKallor, def, g);
      const objBox = new THREE.Box3().setFromObject(g);
      objPoster.push({ def, grupp: g, box: objBox });
      this.laggKollision(this.kollisioner, def, res, g, objBox);
      if (def.interaktiv || def.funktion || def.gar_till) {
        this.skapaMarkor(scen, def, g, res, objBox, { klickId: def.id, inspekterade });
      }
      this.kopplaStamningOchModell(def, g, prefabBox, { arLampa: this.lampor.some((l) => l.grupp === g), klickId: def.id, aktiv, modeller, spec });
    }
    // Geometri-medveten rumsdekoration (tavlor, speglar, hyllor, lampetter, växter, mattor och lister)
    modeller.push(...inredRum(scen, rum, { fallId, rumId, objPoster, interaktiva: this.interaktiva, kollisioner: this.kollisioner, mobil: this.mobil, aktiv }));
    if (VERKLIG) this.levande.push(byggRumLiv(scen, objPoster, rum, { mobil: this.mobil }));
    // Snöfall eller inomhusdamm
    this.sno = null;
    if (rum.sno) {
      this.sno = this.skapaSno(scen, rum, W, D, H);
    } else if (VERKLIG && !ute && !veranda && rum.tak !== false) {
      this.levande.push(byggDamm(scen, W, D, H, { mobil: this.mobil }));
    }
    const start = position || rum.start || { pos: [0, 0], titta: 0 };
    this.flyttaTill(start.pos[0], start.pos[1], start.titta || 0, null, { lutning: start.lutning });
    this.skuggor(rum, W, D, H, ute || veranda);
    this.anpassa();
    // Modellerna och texturerna laddas i bakgrunden; rummet går att använda med prefaberna under tiden.
    if (VERKLIG && !ute) modeller.push(forbattraYtor(ytor, rum, W, D, golvFarg, { aktiv }));
    if (VERKLIG) modeller.push(forbattraDetaljer(scen, { aktiv }));
    if (VERKLIG && (ute || veranda)) {
      const undvik = [
        ...objPoster.filter((o) => o.def.typ !== 'bjork').map(({ box: b }) => ({ x0: b.min.x - 0.08, x1: b.max.x + 0.08, z0: b.min.z - 0.08, z1: b.max.z + 0.08 })),
        ...(rum.grus || []).map(([x, z, w, d]) => ({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 })),
      ];
      const typ = ute ? 'gard' : ljudTyper.has('vatten') ? 'hav' : 'veranda';
      modeller.push(import('./natur.js').then((m) => m.byggNatur(scen, { typ, W, D, sol: this.sol.position, undvik, grus: rum.grus || [], stang: (rum.objekt || []).find((o) => o.typ === 'midsommarstang'), mobil: this.mobil, aktiv }))
        .then((f) => { if (f && aktiv()) { enkel.visible = false; this.levande.push(f); } }).catch((e) => console.warn('Naturen kunde inte laddas', e)));
    }
    this.modellerKlara = Promise.all(modeller).then(() => { if (aktiv()) this.renderer.shadowMap.needsUpdate = true; });
    if (VERKLIG) this.visaNarKlart(scen);
  }

  /**
   * Bygger ett sammanhängande hus där flera rum ur fallets `planritning` ligger i samma 3D-scen,
   * sammankopplade med riktiga dörrhål, animerade dörrblad och gåbara trapphus.
   */
  laddaHus(planritning, rumLista, { startRumId, inspekterade = new Set(), position = null, fallId = null } = {}) {
    this.rensa();
    this.husLage = true;
    const scen = (this.scen = new THREE.Scene());
    const aktiv = () => this.scen === scen && !this._forstord;
    const startMom = rumLista.find((m) => m.id === startRumId) || rumLista[0];
    this.rum = startMom.payload.rum;
    this.aktivtRumId = startMom.id;
    scen.background = new THREE.Color('#1a120a');
    scen.fog = new THREE.Fog('#24170c', 10, 26);

    const fyll = VERKLIG ? 0.52 : 1;
    if (VERKLIG) {
      this._utomhus = false;
      scen.environment = this.miljoKarta(false);
      scen.environmentIntensity = 0.68;
      this.renderer.toneMappingExposure = 1.14;
    }
    this.sol = null; this.lampor = [];
    this.sno = null; this._miljoRorelse = null;
    this._stegFas = 0; this._stegNr = 0; this._gangVikt = 0;
    this._hemi = new THREE.HemisphereLight('#f0d8b6', '#23262e', 0.48 * fyll);
    this._amb = new THREE.AmbientLight('#c8d0dc', 0.14 * fyll);
    scen.add(this._hemi);
    scen.add(this._amb);

    const momMap = new Map(rumLista.map((m) => [m.id, m]));
    const kopplingar = planritning.kopplingar || [];
    const halPerRum = new Map();
    const koppladeDorrar = new Set();
    const utanBlad = new Set();
    const delaPar = new Map();

    // Beräkna vilken vägg ('N'/'S'/'W'/'E'), lokal u-position och exakt väggplan en dörr sitter på
    const dorrVagg = (rum, def) => {
      const W = rum.bredd, D = rum.djup;
      const [x, , z] = def.pos || [0, 0, 0];
      const avst = [
        ['N', Math.abs(z - (-D / 2)), x, x, -D / 2],
        ['S', Math.abs(z - D / 2), -x, x, D / 2],
        ['W', Math.abs(x - (-W / 2)), -z, -W / 2, z],
        ['E', Math.abs(x - W / 2), z, W / 2, z],
      ].sort((a, b) => a[1] - b[1]);
      return { sida: avst[0][0], u: avst[0][2], lx: avst[0][3], lz: avst[0][4] };
    };
    const halMatt = (def) => def?.typ === 'kupedorr'
      ? { bredd: 0.86, hojd: 2.02 }
      : { bredd: 1.02, hojd: 2.22 };

    for (const k of kopplingar) {
      for (const sida of ['fran', 'till']) {
        const ref = k[sida];
        const m = momMap.get(ref.rum);
        const def = m?.payload.rum.objekt.find((o) => o.id === ref.dorr);
        if (!m || !def) continue;
        const { sida: vid, u } = dorrVagg(m.payload.rum, def);
        const h = halPerRum.get(ref.rum) || {};
        (h[vid] ||= []).push({ u, ...halMatt(def) });
        halPerRum.set(ref.rum, h);
        koppladeDorrar.add(`${ref.rum}:${ref.dorr}`);
      }
      if (k.typ === 'dorr') {
        const agare = k.svang_in === k.fran.rum ? k.fran : k.till;
        const andra = agare === k.fran ? k.till : k.fran;
        utanBlad.add(`${andra.rum}:${andra.dorr}`);
        delaPar.set(`${k.fran.rum}:${k.fran.dorr}`, k);
        delaPar.set(`${k.till.rum}:${k.till.dorr}`, k);
      }
    }

    // En dörr på glänt mot en källartrappa behöver också ett hål i väggen, fast man inte kan gå ned.
    for (const [id, m] of momMap) for (const def of m.payload.rum?.objekt || []) {
      if (def.typ !== 'kallardorr' || !planritning.rum?.[id]) continue;
      const { sida, u } = dorrVagg(m.payload.rum, def), h = halPerRum.get(id) || {};
      (h[sida] ||= []).push({ u, bredd: 1.02, hojd: 2.22 }); halPerRum.set(id, h);
    }

    const modeller = [];
    const allaYtor = [];
    const dorrBlad = new Map();
    const rumLampor = new Map();

    for (const [rumId, plac] of Object.entries(planritning.rum || {})) {
      const m = momMap.get(rumId);
      if (!m) continue;
      const rum = m.payload.rum;
      const W = rum.bredd, D = rum.djup, H = rum.hojd || 3;
      const rot = rad(plac.rot || 0);
      const pos = plac.pos || [0, 0, 0];
      const rumGrupp = new THREE.Group();
      rumGrupp.position.set(pos[0], pos[1], pos[2]);
      rumGrupp.rotation.y = rot;
      scen.add(rumGrupp);
      rumGrupp.updateMatrixWorld(true);
      const invRum = rumGrupp.matrixWorld.clone().invert();

      const ytor = {};
      const golvTyp = typeof rum.golv === 'object' ? rum.golv.typ : 'tra';
      const golvFarg = typeof rum.golv === 'object' ? rum.golv.farg : rum.golv;
      const golv = new THREE.Mesh(new THREE.PlaneGeometry(W, D), this.skapaGolvMat(W, D, golvTyp, golvFarg));
      golv.rotation.x = -Math.PI / 2;
      rumGrupp.add(golv);
      ytor.golv = golv;

      this.byggTakEllerHimmel(rumGrupp, rum, W, D, H, ytor);

      byggVaggarMedHal(rumGrupp, rum, W, D, H, halPerRum.get(rumId) || {}, ytor);

      const lList = [];
      rumLampor.set(rumId, lList);
      const ctx = { ljus: (grupp, lpos, farg, styrka, avst, flimrar) => {
        const l = lampLjus(farg, styrka, avst);
        l.position.copy(lpos);
        grupp.add(l);
        this.lampor.push({ l, grupp, rumId });
        lList.push({ l, grupp });
        if (flimrar) this.flimmer.push({ l, bas: styrka, fas: Math.random() * 10 });
      } };

      const objPoster = [];
      const rumInteraktiva = new Map();
      const rumKollisioner = [];
      const rumLjudKallor = {};

      for (const def of rum.objekt || []) {
        const fab = prefabs[def.typ];
        if (!fab) { console.warn('Okänd föremålstyp', def.typ); continue; }
        const nyckel = `${rumId}:${def.id}`;
        const effDef = koppladeDorrar.has(nyckel)
          ? { ...def, genomgang: true, utanBlad: utanBlad.has(nyckel), oppen: false }
          : def.typ === 'kallardorr' ? { ...def, schakt: true } : def;
        if (effDef.schakt) { const sch = byggKallarschakt(); sch.position.set(...(def.pos || [0, 0, 0])); sch.rotation.y = rad(def.rot || 0); rumGrupp.add(sch); }
        const spec = this.effektivModell(def, fallId, rumId);
        const res = fab(effDef, ctx);
        const g = effDef.genomgang ? res.grupp : slaIhop(res.grupp, { utomDelar: VERKLIG && !!spec?.delar });
        const prefabBox = this.beraknaPrefabBox(g, def, spec);
        const [x, y, z] = def.pos || [0, 0, 0];
        g.position.set(x, y || 0, z);
        g.rotation.y = rad(def.rot || 0);
        if (def.skala) g.scale.setScalar(def.skala);
        rumGrupp.add(g);
        g.updateMatrixWorld(true);
        this.registreraLjudKalla(rumLjudKallor, def, g);
        const lokalBox = new THREE.Box3().setFromObject(g);
        // Lokal box i rummets koordinatsystem för inredRum
        const relBox = lokalBox.clone().applyMatrix4(invRum);
        objPoster.push({ def, grupp: g, box: relBox });

        this.laggKollision(rumKollisioner, def, res, g, relBox);

        if (res.blad) {
          res.blad.traverse((o) => { if (o.isMesh) o.userData.ejSkugga = true; });
          dorrBlad.set(nyckel, { blad: res.blad, skjut: !!res.skjut, grupp: g, def });
        }

        if (def.interaktiv || def.funktion || def.gar_till) {
          const { hp } = this.skapaMarkor(scen, def, g, res, relBox, { klickId: nyckel, rumId, rumGrupp, invRum, inspekterade });
          // Lokal proxy för inredRum (behöver bara halo.position i rummets lokala koordinater)
          rumInteraktiva.set(def.id, { halo: { position: hp.clone() } });
        }

        this.kopplaStamningOchModell(def, g, prefabBox, { arLampa: lList.some((l) => l.grupp === g), klickId: nyckel, aktiv, modeller, spec });
      }

      modeller.push(...inredRum(rumGrupp, rum, { fallId, rumId, objPoster, interaktiva: rumInteraktiva, kollisioner: rumKollisioner, mobil: this.mobil, husLage: true, aktiv }));
      if (VERKLIG) this.levande.push(byggRumLiv(rumGrupp, objPoster, rum, { mobil: this.mobil }));
      let rumSno = null;
      if (rum.sno) {
        rumSno = this.skapaSno(rumGrupp, rum, W, D, H);
      } else if (VERKLIG && rum.tak !== false) {
        this.levande.push(byggDamm(rumGrupp, W, D, H, { mobil: this.mobil }));
      }

      // Omvandla rummets lokala kollisionsboxar till världskoordinater (taggade med golvhöjd y)
      rumGrupp.updateMatrixWorld(true);
      for (const b of rumKollisioner) {
        const p1 = rumGrupp.localToWorld(new THREE.Vector3(b.minX, 0, b.minZ));
        const p2 = rumGrupp.localToWorld(new THREE.Vector3(b.maxX, 0, b.maxZ));
        this.kollisioner.push({
          minX: Math.min(p1.x, p2.x), maxX: Math.max(p1.x, p2.x),
          minZ: Math.min(p1.z, p2.z), maxZ: Math.max(p1.z, p2.z),
          y: pos[1],
        });
      }

      // Registrera rummets golvzon i världskoordinater
      const c1 = rumGrupp.localToWorld(new THREE.Vector3(-W / 2 + RADIE, 0, -D / 2 + RADIE));
      const c2 = rumGrupp.localToWorld(new THREE.Vector3(W / 2 - RADIE, 0, D / 2 - RADIE));
      this.golvZoner.push({
        minX: Math.min(c1.x, c2.x), maxX: Math.max(c1.x, c2.x),
        minZ: Math.min(c1.z, c2.z), maxZ: Math.max(c1.z, c2.z),
        y0: pos[1], y1: pos[1], rumId, golvTyp,
      });

      this.husRum.set(rumId, { id: rumId, rum, grupp: rumGrupp, pos, rot, golvTyp, ytor, lampor: lList, sno: rumSno, ljudKallor: rumLjudKallor });
      allaYtor.push({ ytor, rum, W, D, golvFarg });
    }

    // Hjälpare för världskoordinaten för en dörrs golvcentrum (projicerad på exakt väggplan)
    const dorrVard = (ref) => {
      const rm = this.husRum.get(ref.rum);
      const def = rm.rum.objekt.find((o) => o.id === ref.dorr);
      const { lx, lz } = dorrVagg(rm.rum, def);
      return rm.grupp.localToWorld(new THREE.Vector3(lx, 0, lz));
    };

    // Flytta rummens och trapphusets PointLight till scenrot (med bevarad världskoordinat) och styr dem via
    // intensity i stället för visible. Annars ändras NUM_POINT_LIGHTS varje gång en dörr öppnas eller stängs,
    // vilket tvingar Three.js att synkront kompilera om alla shaders i scenen (flera sekunders frysning på mobil).
    const lossaLjus = (rot, rumId, trappGrupp = null) => {
      const funna = [];
      rot.traverse((o) => { if (o.isPointLight) funna.push(o); });
      for (const l of funna) {
        l.updateMatrixWorld(true);
        const wp = new THREE.Vector3();
        l.getWorldPosition(wp);
        l.position.copy(wp);
        scen.add(l);
        l.userData.basStyrka = l.intensity;
        l.userData.rumId = rumId;
        l.userData.trappGrupp = trappGrupp;
        l.userData.aktiv = true;
        this._husLjus.push(l);
      }
    };
    for (const [rumId, rm] of this.husRum) lossaLjus(rm.grupp, rumId);

    // Flytta delade/trappans dörrblad till scenrot under ett eget ankare med samma världstransform som karmen,
    // så att stängda dörrblad syns och går att klicka på även när grannrummet bakom är dolt av portalsynligheten.
    const lossaBlad = (bInfo) => {
      if (!bInfo?.blad || !bInfo.grupp) return null;
      bInfo.grupp.updateMatrixWorld(true);
      const ankare = new THREE.Group();
      bInfo.grupp.matrixWorld.decompose(ankare.position, ankare.quaternion, ankare.scale);
      ankare.add(bInfo.blad);
      scen.add(ankare);
      return ankare;
    };

    // Bygg kopplingar (trappor, delade dörrsmygar, animationsposter & passagezoner)
    for (const k of kopplingar) {
      const pA = dorrVard(k.fran), pB = dorrVard(k.till);
      const nA = `${k.fran.rum}:${k.fran.dorr}`, nB = `${k.till.rum}:${k.till.dorr}`;

      if (k.typ === 'trappa') {
        const rmA = this.husRum.get(k.fran.rum), rmB = this.husRum.get(k.till.rum);
        const tr = byggTrappa(scen, k, pA, pB, { rumUppe: rmA.rum, rumNere: rmB.rum });
        lossaLjus(tr.grupp, null, tr.grupp);
        if (VERKLIG && tr.ytor) modeller.push(forbattraTrappa(tr.ytor, { aktiv }));
        this.golvZoner.push(...tr.zoner);
        const ankA = lossaBlad(dorrBlad.get(nA)), ankB = lossaBlad(dorrBlad.get(nB));
        this.husKopplingar.push({ typ: 'trappa', rumA: k.fran.rum, rumB: k.till.rum, nA, nB, trappGrupp: tr.grupp, ankA, ankB });
        // Varje trappdörr har sitt eget animationsblad
        for (const [nyckel, pt, rumId, malRum] of [[nA, pA, k.fran.rum, k.till.rum], [nB, pB, k.till.rum, k.fran.rum]]) {
          const bInfo = dorrBlad.get(nyckel);
          const dPost = {
            id: nyckel, blad: bInfo?.blad || null, skjut: !!bInfo?.skjut,
            skjutRiktning: k.skjut_riktning ?? 1,
            oppen: false, vinkel: 0, malVinkel: 0, skak: 0,
            rumA: rumId, rumB: malRum, trappDorr: true, centrum: pt.clone(),
          };
          this.dorrar.set(nyckel, dPost);
        }
      } else {
        const defA = this.husRum.get(k.fran.rum).rum.objekt.find((o) => o.id === k.fran.dorr);
        const arKupe = defA?.typ === 'kupedorr';
        byggDorrSmyg(scen, pA, pB, { hojd: arKupe ? 2.04 : 2.26, bredd: arKupe ? 0.90 : 1.06, farg: arKupe ? '#2e160c' : '#3e2512' });
        const agare = k.svang_in === k.fran.rum ? nA : nB;
        const bInfo = dorrBlad.get(agare);
        const bladAnkare = lossaBlad(bInfo);
        this.husKopplingar.push({ typ: 'dorr', rumA: k.fran.rum, rumB: k.till.rum, nA, nB, bladAnkare });
        const mitt = pA.clone().add(pB).multiplyScalar(0.5);
        const dPost = {
          id: agare, blad: bInfo?.blad || null, skjut: !!bInfo?.skjut,
          skjutRiktning: k.skjut_riktning ?? 1,
          oppen: false, vinkel: 0, malVinkel: 0, skak: 0,
          rumA: k.fran.rum, rumB: k.till.rum, par: [nA, nB], centrum: mitt.clone(),
        };
        this.dorrar.set(nA, dPost);
        this.dorrar.set(nB, dPost);

        // Passagezon genom dörröppningen (öppen endast när dörren är öppen)
        const dx = pB.x - pA.x, dz = pB.z - pA.z;
        const axelZ = Math.abs(dz) >= Math.abs(dx);
        const halvBredd = arKupe ? 0.16 : 0.22;
        const minX = Math.min(pA.x, pB.x) - (axelZ ? halvBredd : RADIE + 0.08);
        const maxX = Math.max(pA.x, pB.x) + (axelZ ? halvBredd : RADIE + 0.08);
        const minZ = Math.min(pA.z, pB.z) - (axelZ ? RADIE + 0.08 : halvBredd);
        const maxZ = Math.max(pA.z, pB.z) + (axelZ ? RADIE + 0.08 : halvBredd);
        this.golvZoner.push({
          minX, maxX, minZ, maxZ, y0: pA.y, y1: pB.y,
          rumId: null, golvTyp: 'tra', kraverDorr: nA,
        });
      }
    }

    // Skuggor: bara aktiva rummets starkaste lampa kastar skuggor (1 skuggkarta åt gången)
    this.skuggorHus();
    const fallbackStart = this.rum.start || { pos: [0, 0], titta: 0 };
    const start = position || fallbackStart;
    this.flyttaTill(start.pos[0], start.pos[1], start.titta || 0, startRumId, { lutning: start.lutning });
    if (position) {
      const gp = this.golvPunkt(this.kamera.position.x, this.kamera.position.z);
      if (!gp || gp.rumId !== startRumId || this.kolliderar(this.kamera.position.x, this.kamera.position.z)) {
        this.flyttaTill(fallbackStart.pos[0], fallbackStart.pos[1], fallbackStart.titta || 0, startRumId, { lutning: fallbackStart.lutning });
      }
    }
    this.anpassa();

    if (VERKLIG) {
      for (const y of allaYtor) modeller.push(forbattraYtor(y.ytor, y.rum, y.W, y.D, y.golvFarg, { aktiv }));
      modeller.push(forbattraDetaljer(scen, { aktiv }));
      if ([...this.husRum.values()].some((rm) => rm.rum.tak === false)) this.miljoKarta('natt');
    }
    this.modellerKlara = Promise.all(modeller).then(() => { if (aktiv()) this.renderer.shadowMap.needsUpdate = true; });
    if (VERKLIG) this.visaNarKlart(scen);
  }

  skuggorHus() {
    const scen = this.scen;
    if (!scen || this.utanSkuggor) return;
    this.sattSkuggEgenskaper(scen);
    this._skuggNyckel = null;
    this.aktiveraRum(this.aktivtRumId, { meddela: false });
  }

  /** Portal-synlighet (2-stegs BFS): rita nuvarande rum samt rum/trapphus som syns genom öppna dörrar. */
  uppdateraSynlighet() {
    if (!this.husLage) return;
    const dorrSynlig = (nyckel) => {
      const d = this.dorrar.get(nyckel);
      return !!(d && (d.oppen || Math.abs(d.vinkel) > 0.05));
    };
    const synliga = new Map([[this.aktivtRumId, 0]]);
    const ko = [[this.aktivtRumId, 0]];
    if (this._iTrappa) {
      for (const k of this.husKopplingar) {
        if (k.typ !== 'trappa') continue;
        if (this.aktivtRumId === k.rumA || this.aktivtRumId === k.rumB) {
          for (const r of [k.rumA, k.rumB]) if (!synliga.has(r)) { synliga.set(r, 0); ko.push([r, 0]); }
        }
      }
    }
    const maxDjup = 1;
    while (ko.length) {
      const [cur, djup] = ko.shift();
      if (djup >= maxDjup) continue;
      for (const k of this.husKopplingar) {
        if (k.typ === 'trappa') {
          const aOpp = dorrSynlig(k.nA), bOpp = dorrSynlig(k.nB);
          if (cur === k.rumA && aOpp && bOpp && !synliga.has(k.rumB)) { synliga.set(k.rumB, djup + 1); ko.push([k.rumB, djup + 1]); }
          else if (cur === k.rumB && aOpp && bOpp && !synliga.has(k.rumA)) { synliga.set(k.rumA, djup + 1); ko.push([k.rumA, djup + 1]); }
        } else if (k.typ === 'dorr' && dorrSynlig(k.nA)) {
          const andra = cur === k.rumA ? k.rumB : cur === k.rumB ? k.rumA : null;
          if (andra && !synliga.has(andra)) { synliga.set(andra, djup + 1); ko.push([andra, djup + 1]); }
        }
      }
    }
    for (const k of this.husKopplingar) {
      if (k.typ !== 'trappa') continue;
      const aOpp = dorrSynlig(k.nA), bOpp = dorrSynlig(k.nB);
      const visaTrappa = this._iTrappa || (synliga.has(k.rumA) && aOpp) || (synliga.has(k.rumB) && bOpp);
      k.trappGrupp.visible = visaTrappa;
      if (k.ankA) k.ankA.visible = visaTrappa || synliga.has(k.rumA);
      if (k.ankB) k.ankB.visible = visaTrappa || synliga.has(k.rumB);
      if (visaTrappa) {
        if (aOpp && !synliga.has(k.rumA)) synliga.set(k.rumA, 2);
        if (bOpp && !synliga.has(k.rumB)) synliga.set(k.rumB, 2);
      }
    }
    for (const [rumId, rm] of this.husRum) {
      rm.grupp.visible = synliga.has(rumId);
    }
    for (const k of this.husKopplingar) {
      if (k.typ === 'dorr' && k.bladAnkare) {
        k.bladAnkare.visible = synliga.has(k.rumA) || synliga.has(k.rumB);
      }
    }
    for (const l of this._husLjus) {
      const synlig = l.userData.trappGrupp ? !!l.userData.trappGrupp.visible : synliga.has(l.userData.rumId);
      if (l.userData.aktiv !== synlig) {
        l.userData.aktiv = synlig;
        l.intensity = synlig ? l.userData.basStyrka : 0;
      }
    }
    // Skuggorna räknas om när det syns andra rum än förut, inte när spelaren går mellan två som redan syns.
    const rumIdn = [...synliga].sort((a, b) => a[1] - b[1]).map(([id]) => id), nyckel = [...rumIdn].sort().join('|');
    if (nyckel !== this._skuggNyckel) { this._skuggNyckel = nyckel; this.fordelaSkuggor(rumIdn); }
  }

  aktiveraRum(rumId, { meddela = true, tyst = false } = {}) {
    const rm = this.husRum.get(rumId);
    if (!rm) return;
    this.aktivtRumId = rumId;
    this.rum = rm.rum;
    this.golvTyp = rm.golvTyp;
    this.ljudKallor = rm.ljudKallor || {};
    const rum = rm.rum;
    const natt = rum.tak === false;
    const ljus = rum.ljus || {};
    const ljudTyper = new Set((rum.ljud || []).map((x) => (typeof x === 'string' ? x : x.typ)));
    this._miljoRorelse = ljudTyper.has('tag') ? 'tag' : ljudTyper.has('vatten') ? 'bat' : null;
    // Luften mellan rummen (dis, grundljus, färgsättning) tonas över i loop(); rummens eget ljus sitter i deras material.
    this._malLuft = this.rumsLuft(rum, natt, ljus);
    if (VERKLIG) this._miljoLage = natt ? 'natt' : 'inne';
    if (!meddela || this._dold || !VERKLIG) this.tonaLuft(1);
    this.film?.sattLook(LOOK[this._miljoLage], !meddela || this._dold);
    if (VERKLIG && !this.film && !this._rumsMat && this.scen) { // utan filmbild: gemensamt omgivningsljus som förut
      this.scen.environment = this.miljoKarta(this._miljoLage); this.scen.environmentIntensity = natt ? 0.34 : 0.68;
      this.renderer.toneMappingExposure = natt ? 1.04 : 1.14;
    }
    this.uppdateraSynlighet();
    if (meddela) this.onBytRum?.(rumId, { tyst });
  }

  /** Bakgrund, dis och grundljus för ett rum i huset. */
  rumsLuft(rum, natt, ljus) {
    const fyll = VERKLIG ? 0.52 * (this.film || this._rumsMat ? LOOK[natt ? 'natt' : 'inne'].fyll : 1) : 1, dimma = rum.dimma || [], c = (f) => new THREE.Color(f);
    return {
      bakgrund: c(rum.bakgrund || (natt ? '#0c111c' : '#1a120a')),
      dimma: c(dimma[2] || rum.bakgrund || (natt ? '#0c111c' : '#24170c')), nara: dimma[0] ?? (natt ? 12 : 10), langt: dimma[1] ?? (natt ? 32 : 26),
      himmel: c(ljus.omgivning || (natt ? '#748db0' : '#f0d8b6')), mark: c(natt ? '#121720' : '#23262e'), hemi: (ljus.omgivning_styrka ?? (natt ? 0.42 : 0.48)) * fyll,
      bas: c(natt ? '#7a94b8' : '#c8d0dc'), amb: (ljus.bas ?? (natt ? 0.10 : 0.14)) * fyll,
    };
  }
  /** Flyttar luften en andel k (0–1) mot det aktiva rummets värden. */
  tonaLuft(k, m = this._malLuft) {
    const { scen, _hemi: h, _amb: a } = this;
    if (!scen || !m) return;
    const t = (x, y) => x + (y - x) * k;
    scen.background?.lerp?.(m.bakgrund, k); scen.fog.color.lerp(m.dimma, k); scen.fog.near = t(scen.fog.near, m.nara); scen.fog.far = t(scen.fog.far, m.langt);
    if (h) { h.color.lerp(m.himmel, k); h.groundColor.lerp(m.mark, k); h.intensity = t(h.intensity, m.hemi); }
    if (a) { a.color.lerp(m.bas, k); a.intensity = t(a.intensity, m.amb); }
  }

  /**
   * Delar ut skuggkartorna i huset. Varje synligt rum får alltid lika många skugglampor (lamporPerRum) vare sig spelaren
   * står i det eller ser in i det, så att inga skuggor kommer eller går när man passerar dörren. Antalet i hela huset är
   * konstant, annars måste alla material kompileras om.
   */
  fordelaSkuggor(rumIdn, { rita = true } = {}) {
    if (!this.husLage || this.utanSkuggor) return;
    const styrka = (l) => l.userData.basStyrka ?? l.intensity, alla = this._husLjus, n = Math.min(this.antalHusSkuggor(), alla.length), per = this.lamporPerRum();
    const val = [];
    for (const id of rumIdn) val.push(...alla.filter((l) => l.userData.rumId === id && !l.userData.trappGrupp).sort((x, y) => styrka(y) - styrka(x)).slice(0, per));
    val.length = Math.min(val.length, n);
    // Fyll på med släckta lampor från rum som inte syns; behåll helst dem som redan har en skuggkarta.
    const ovriga = alla.filter((l) => !val.includes(l) && !rumIdn.includes(l.userData.rumId)).sort((x, y) => (y.castShadow ? 1 : 0) - (x.castShadow ? 1 : 0));
    val.push(...[...ovriga, ...alla.filter((l) => !val.includes(l) && !ovriga.includes(l))].slice(0, n - val.length));
    for (const l of alla) if (!val.includes(l) && l.castShadow) { l.castShadow = false; l.shadow.dispose(); l.shadow.map = null; }
    for (const l of val) {
      const r = this.husRum.get(l.userData.rumId)?.rum;
      if (!l.castShadow) this.lampSkugga(l, 0, (r ? Math.max(r.bredd, r.djup, r.hojd || 3) : 5) * 1.6);
    }
    if (rita && val.length) this.renderer.shadowMap.needsUpdate = true;
  }
  lamporPerRum() { return VERKLIG && !this.mobil ? 2 : 1; }
  antalHusSkuggor() { return VERKLIG ? this.lamporPerRum() * 2 : 1; }

  /**
   * Binder varje rum i huset till sitt eget ljus: egna material, egna lampor och en egen reflektionssond.
   * Görs en gång, innan huset visas, med dörrarna stängda och bara det egna rummet tänt.
   */
  bindRumsljus() {
    const { scen } = this;
    if (!this.film || !this.husLage || !scen) return;
    let nr = 0;
    const rum = [...this.husRum.values()];
    if (!this._rumsMat) {
      this._rumsMat = new Map();
      for (const rm of rum) {
        nr += 1;
        this._rumsMat.set(rm.id, rumsMaterial(rm.grupp, nr));
        for (const l of this._husLjus) if (l.userData.rumId === rm.id && !l.userData.trappGrupp) markLampa(l, nr);
      }
      for (const k of this.husKopplingar) if (k.trappGrupp) {
        nr += 1; k.trappNr = `trappa${nr}`;
        this._rumsMat.set(k.trappNr, rumsMaterial(k.trappGrupp, nr));
        for (const l of this._husLjus) if (l.userData.trappGrupp === k.trappGrupp) markLampa(l, nr);
      }
    }
    const luft = this._malLuft, dolda = [], ejRum = scen.children.filter((o) => !o.isLight && o.visible && !rum.some((rm) => rm.grupp === o));
    for (const o of ejRum) o.visible = false;
    scen.traverse((o) => { if (o.visible && (o.isSprite || o.isPoints || o.userData.gloria || o.userData.ejSond)) { o.visible = false; dolda.push(o); } });
    const { environmentIntensity, fog } = scen; scen.fog = null;
    for (const lista of this._rumsMat.values()) for (const m of lista) m.envMap = null;
    const pm = new THREE.PMREMGenerator(this.renderer), synliga = new Map(rum.map((rm) => [rm.id, rm.grupp.visible]));
    for (const rm of rum) {
      const natt = rm.rum.tak === false, H = rm.rum.hojd || 3;
      for (const r2 of rum) r2.grupp.visible = r2 === rm;
      for (const l of this._husLjus) l.intensity = l.userData.rumId === rm.id && !l.userData.trappGrupp ? l.userData.basStyrka : 0;
      for (const k of this.husKopplingar) if (k.bladAnkare) k.bladAnkare.visible = k.rumA === rm.id || k.rumB === rm.id; else { if (k.ankA) k.ankA.visible = k.rumA === rm.id; if (k.ankB) k.ankB.visible = k.rumB === rm.id; }
      scen.fog = fog; this.tonaLuft(1, this.rumsLuft(rm.rum, natt, rm.rum.ljus || {})); scen.fog = null;
      if (this._hemi) this._hemi.intensity *= 1.6; // sonden fotas utan eget studsljus och får lite mer grundljus i stället
      scen.environment = this.miljoKarta(natt ? 'natt' : 'inne'); scen.environmentIntensity = natt ? 0.34 : 0.55;
      this.fordelaSkuggor([rm.id]);
      this._sonder.set(rm.id, pm.fromScene(scen, 0.03, 0.12, 80, { position: rm.grupp.localToWorld(sondPlats(H)) }));
    }
    pm.dispose();
    for (const [id, lista] of this._rumsMat) {
      const k = this.husKopplingar.find((x) => x.trappNr === id), rm = this.husRum.get(k ? k.rumB : id), look = LOOK[rm.rum.tak === false ? 'natt' : 'inne'];
      for (const m of lista) { m.envMap = this._sonder.get(rm.id).texture; m.envMapIntensity = look.studs * (m.userData.studs ?? 1); }
    }
    // Dörrblad och smygar hör till två rum och får ljuset från startrummet – ett och samma hela tiden.
    scen.environment = this._sonder.get(this.aktivtRumId).texture; scen.environmentIntensity = LOOK[this._miljoLage]?.studs ?? environmentIntensity;
    scen.fog = fog; this.tonaLuft(1, luft);
    for (const o of dolda) o.visible = true;
    for (const o of ejRum) o.visible = true;
    for (const rm of rum) rm.grupp.visible = synliga.get(rm.id);
    for (const l of this._husLjus) l.intensity = l.userData.aktiv ? l.userData.basStyrka : 0;
    this._skuggNyckel = null; this.uppdateraSynlighet();
  }

  hittaInteraktiv(id) {
    if (!id) return null;
    if (this.interaktiva.has(id)) return this.interaktiva.get(id);
    if (this.aktivtRumId && this.interaktiva.has(`${this.aktivtRumId}:${id}`)) return this.interaktiva.get(`${this.aktivtRumId}:${id}`);
    for (const post of this.interaktiva.values()) if (post.objId === id) return post;
    return null;
  }

  /** Öppnar, stänger eller växlar en kopplad dörr. Returnerar nya läget, eller null om blockerad/ej kopplad. */
  oppnaDorr(nyckelEllerId, { tvinga = null } = {}) {
    const post = this.hittaInteraktiv(nyckelEllerId);
    const d = this.dorrar.get(nyckelEllerId) || (post && this.dorrar.get(post.nyckel));
    if (!d) return null;
    const mal = tvinga !== null ? !!tvinga : !d.oppen;
    if (!mal && d.oppen && this.kamera) {
      const dist = Math.hypot(this.kamera.position.x - d.centrum.x, this.kamera.position.z - d.centrum.z);
      if (dist < 0.55) { this.onMeddelande?.('Kliv undan från dörröppningen först.'); return null; }
    }
    d.oppen = mal;
    d.malVinkel = d.oppen ? (d.skjut ? 0.78 * (d.skjutRiktning ?? 1) : -1.65) : 0;
    this.uppdateraSynlighet();
    return d.oppen;
  }

  skakaDorr(nyckelEllerId) {
    const post = this.hittaInteraktiv(nyckelEllerId);
    const d = this.dorrar.get(nyckelEllerId) || (post && this.dorrar.get(post.nyckel));
    if (d) d.skak = 0.35;
  }

  dorrStatus(nyckelEllerId) {
    const post = this.hittaInteraktiv(nyckelEllerId);
    const d = this.dorrar.get(nyckelEllerId) || (post && this.dorrar.get(post.nyckel));
    if (!d) return null;
    return { kopplad: true, oppen: d.oppen, vinkel: d.vinkel };
  }

  oppnaAllaDorrar() {
    for (const d of new Set(this.dorrar.values())) {
      const mal = d.skjut ? 0.78 * (d.skjutRiktning ?? 1) : -1.65;
      d.oppen = true; d.malVinkel = mal; d.vinkel = mal;
      if (d.blad) {
        if (d.skjut) d.blad.position.x = mal;
        else d.blad.rotation.y = mal;
      }
    }
    this.uppdateraSynlighet();
  }

  bytRum(rumId) {
    const rm = this.husRum.get(rumId);
    if (!rm) return;
    const s = rm.rum.start || { pos: [0, 0], titta: 0 };
    this.flyttaTill(s.pos[0], s.pos[1], s.titta || 0, rumId, { tyst: false, lutning: s.lutning });
  }

  /**
   * Den verkliga stilen: rummet visas först när modellerna och texturerna har laddats och skuggorna
   * och materialen är förberedda, så att spelaren aldrig ser de enkla föremålen bytas ut. Duken tonas in. Om det
   * dröjer mer än MAX_VANTA ms (långsamt nät) visas rummet ändå, med de enkla föremålen tills modellerna kommer.
   */
  async visaNarKlart(scen) {
    const MAX_VANTA = 20000, duk = this.renderer.domElement;
    const nr = (this._visning = (this._visning || 0) + 1);
    duk.style.transition = 'none'; duk.style.opacity = '0';
    this._dold = true; // ingen idé att rita bildrutor som inte syns medan modellerna laddas
    const meddela = setTimeout(() => { if (this._visning === nr) this.onMeddelande?.('Laddar rummet …'); }, 1200);
    const klar = this.modellerKlara.then(async () => {
      if (this.scen !== scen) return;
      if (this.film) this.anpassaSken(scen);
      this.slappSonder(); this._sondVantar = !!this.film && !this.husLage;
      if (this.husLage) this.bindRumsljus();
      if (this.husLage) {
        for (const rm of this.husRum.values()) rm.grupp.visible = true;
        for (const k of this.husKopplingar) {
          if (k.trappGrupp) k.trappGrupp.visible = true;
          if (k.ankA) k.ankA.visible = true;
          if (k.ankB) k.ankB.visible = true;
          if (k.bladAnkare) k.bladAnkare.visible = true;
        }
      }
      try {
        if (this.husLage) {
          const dolda = [];
          scen.traverse((o) => {
            if (o.isMesh && o.frustumCulled) { o.frustumCulled = false; dolda.push(o); }
          });
          // Rita en enda dold bildruta med alla rum synliga och utan frustum-culling så att Three.js
          // kompilerar även transmission-/skugg-shaders och laddar upp alla texturer till GPU:n i förväg.
          this.rita();
          for (const o of dolda) o.frustumCulled = true;
          this.uppdateraSynlighet();
        } else {
          if (this.film) this.rita(); else await this.renderer.compileAsync(scen, this.kamera);
        }
      } catch { /* äldre webbläsare: kompileras vid första bilden */ }
    });
    await Promise.race([klar, new Promise((r) => setTimeout(r, MAX_VANTA))]);
    clearTimeout(meddela);
    if (this._visning !== nr || this.scen !== scen) return;
    this._dold = false;
    this._ramar = 0; this._fpsT = this.tid; this._langsam = 0; this._stilleTill = this.tid + 4;
    this.rita(); // första bilden ritas medan duken fortfarande är osynlig
    requestAnimationFrame(() => { duk.style.transition = 'opacity .35s ease-out'; duk.style.opacity = '1'; });
  }

  /** Den verkliga stilen: hämtar modeller och texturer för rum man kan gå till härnäst. */
  forladda(rumLista, { fallId = null } = {}) {
    if (!VERKLIG || !rumLista?.length) return;
    import('./modeller.js').then((m) => {
      for (const r of rumLista) for (const o of r.objekt || []) {
        const spec = standardModell(o, { fallId });
        if (spec?.fil) m.laddaModell(spec.fil).catch(() => {});
        for (const d of Object.values(spec?.delar || {})) if (d.fil) m.laddaModell(d.fil).catch(() => {});
      }
      const inne = rumLista.filter((r) => r.miljo !== 'ute' && r.miljo !== 'veranda' && r.tak !== false);
      if (inne.some((r) => Math.min(r.bredd || 0, r.djup || 0) >= 2.5)) {
        (this.modellerKlara || Promise.resolve()).then(() => {
          m.laddaModell('modeller/fancy_picture_frame_01.glb').catch(() => {});
          m.laddaModell('modeller/fancy_picture_frame_02.glb').catch(() => {});
          if (inne.some((r) => (r.bredd || 0) >= 3.8 && (r.djup || 0) >= 3.6)) {
            m.laddaModell('modeller/potted_plant_02.glb').catch(() => {});
          }
        });
      }
    }).catch(() => {});
    const harPerson = rumLista.some((r) => (r.objekt || []).some((o) => o.typ === 'person'));
    if (harPerson) import('./personmodell.js').then((pm) => { for (const r of rumLista) for (const o of r.objekt || []) if (o.typ === 'person') pm.laddaPersonModell(o.kon).catch(() => {}); }).catch(() => {});
    import('./ytor.js').then((y) => { for (const r of rumLista) y.forladdaYtor(r); }).catch(() => {});
  }

  /**
   * Den verkliga stilen: en förfiltrerad omgivningskarta som blanka ytor speglar och som ger mjukt
   * indirekt ljus. Inomhus ett varmt rum med en taklampa och två fönsterljus, utomhus himmel och gräs.
   * Byggs en gång per sort och återanvänds mellan rummen.
   */
  miljoKarta(lage) {
    const nyckel = typeof lage === 'string' ? lage : lage ? 'ute' : 'inne';
    if (this._miljo?.[nyckel]) return this._miljo[nyckel];
    const s = new THREE.Scene(), delar = [];
    const lagg = (geo, farg, styrka, pos, side = THREE.DoubleSide, rot = null) => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(farg).multiplyScalar(styrka), side }));
      if (pos) {
        m.position.set(...pos);
        if (rot) m.rotation.set(...rot);
        else m.lookAt(0, 0, 0);
      }
      s.add(m); delar.push(m);
      return m;
    };
    if (nyckel === 'ute') {
      lagg(new THREE.BoxGeometry(10, 6, 10), '#89a7c2', 1, null, THREE.BackSide);
      lagg(new THREE.PlaneGeometry(10, 10), '#b8cde0', 1.35, [0, 2.9, 0]);
      lagg(new THREE.CircleGeometry(1.1, 20), '#fff2d0', 7.5, [2.2, 2.1, -4.6]);
      lagg(new THREE.PlaneGeometry(10, 1.4), '#e6dfc8', 1.35, [0, 0.35, -4.9]);
      lagg(new THREE.PlaneGeometry(10, 1.4), '#d8d2be', 1.15, [0, 0.35, 4.9]);
      lagg(new THREE.PlaneGeometry(10, 0.9), '#3b4e2f', 0.85, [0, -0.5, -4.85]);
      lagg(new THREE.PlaneGeometry(10, 0.9), '#3d5130', 0.85, [0, -0.5, 4.85]);
      lagg(new THREE.PlaneGeometry(10, 10), '#556e38', 0.95, [0, -2.9, 0]);
    } else if (nyckel === 'natt') {
      lagg(new THREE.BoxGeometry(10, 6, 10), '#0d1524', 1, null, THREE.BackSide);
      lagg(new THREE.PlaneGeometry(10, 1.6), '#22324c', 1.1, [0, 0.1, -4.9]);
      lagg(new THREE.PlaneGeometry(10, 1.6), '#1b283d', 0.95, [0, 0.1, 4.9]);
      lagg(new THREE.CircleGeometry(1.3, 20), '#6d8cb8', 1.3, [-2.4, 2.2, -4.7]);
      lagg(new THREE.CircleGeometry(0.48, 20), '#dceaff', 6.5, [-2.4, 2.2, -4.65]);
      lagg(new THREE.CircleGeometry(0.55, 16), '#ffbe6e', 3.4, [4.6, 0.8, 1.2]);
      lagg(new THREE.PlaneGeometry(10, 10), '#151920', 0.9, [0, -2.9, 0]);
    } else {
      // Varm herrgårdssalong: takkrona + gloria, eldstads-/lampettsken och kalla fönsterrutor med spröjs
      lagg(new THREE.BoxGeometry(10, 6, 10), '#1f1914', 1, null, THREE.BackSide);
      lagg(new THREE.PlaneGeometry(10, 10), '#35261a', 1.0, [0, 2.95, 0]);
      lagg(new THREE.CircleGeometry(1.45, 20), '#ffcf8e', 2.4, [0, 2.88, 0]);
      lagg(new THREE.CircleGeometry(0.62, 18), '#ffe2b0', 9.0, [0, 2.82, 0]);
      // Två kalla månljusfönster med spröjs på västra väggen
      for (const z of [-1.2, 1.2]) {
        lagg(new THREE.PlaneGeometry(1.15, 1.9), '#7d9ab8', 2.8, [-4.88, 1.0, z]);
        lagg(new THREE.PlaneGeometry(0.08, 1.9), '#1a1512', 1.0, [-4.82, 1.0, z]);
        lagg(new THREE.PlaneGeometry(1.15, 0.08), '#1a1512', 1.0, [-4.82, 1.0, z]);
      }
      // Varma vägglampetter och eldstadsreflex på motsatt sida
      lagg(new THREE.PlaneGeometry(1.4, 2.0), '#df9d5c', 2.2, [4.86, 0.9, 1.1]);
      lagg(new THREE.CircleGeometry(0.65, 16), '#ffba6a', 3.6, [4.82, 1.35, -1.5]);
      lagg(new THREE.PlaneGeometry(2.2, 1.2), '#a87c54', 1.3, [0, 0.8, -4.88]);
      lagg(new THREE.PlaneGeometry(10, 10), '#1b130c', 0.95, [0, -2.9, 0]);
    }
    const pm = new THREE.PMREMGenerator(this.renderer);
    const t = pm.fromScene(s, 0.04).texture;
    pm.dispose(); for (const m of delar) { m.geometry.dispose(); m.material.dispose(); }
    (this._miljo ||= {})[nyckel] = t;
    return t;
  }

  /** Ritar en bild: genom filmkedjan i den verkliga stilen, annars direkt. */
  rita(tid = this.tid) {
    if (!this.scen) return;
    if (this._sondVantar) { this._sondVantar = false; this.tillampaSond(); }
    if (this.film) this.film.rita(this.scen, this.kamera, tid, { stillaKorn: this._lugn });
    else this.renderer.render(this.scen, this.kamera);
  }

  /**
   * Reflektionssond: rummet fotas åt sex håll från sin mitt och bilden används som omgivningsljus. Då speglar
   * blanka ytor det riktiga rummet, och väggarnas och golvets färger studsar tillbaka på föremålen.
   * Tas en gång per rum, när modellerna är på plats.
   */
  tillampaSond() {
    const scen = this.scen;
    if (!this.film || !scen) return;
    const nyckel = 'rum'; // hus med flera rum: se bindRumsljus()
    if (!this._sonder.has(nyckel)) {
      const rum = this.rum, H = rum.hojd || 3, mitt = sondPlats(H);
      const dolda = [];
      scen.traverse((o) => { if (o.visible && (o.isSprite || o.isPoints || o.userData.gloria || o.userData.ejSond)) { o.visible = false; dolda.push(o); } });
      const { environment, environmentIntensity, fog } = scen;
      scen.fog = null; scen.environment = this.miljoKarta(this._miljoLage); scen.environmentIntensity = this._utomhus ? 0.28 : this._miljoLage === 'natt' ? 0.34 : 0.55;
      const pm = new THREE.PMREMGenerator(this.renderer);
      this._sonder.set(nyckel, pm.fromScene(scen, 0.03, 0.12, 80, { position: mitt }));
      pm.dispose();
      Object.assign(scen, { environment, environmentIntensity, fog });
      for (const o of dolda) o.visible = true;
    }
    const L = this.film.malLook;
    scen.environment = this._sonder.get(nyckel).texture;
    scen.environmentIntensity = L.studs;
    if (this._hemi) this._hemi.intensity = this._hemiBas * L.fyll;
    if (this._amb) this._amb.intensity = this._ambBas * L.fyll;
  }

  /**
   * I filmbilden sker all ljusblandning i linjärt HDR, där genomskinligt sken (glorior, ljuskäglor, damm) blir mycket
   * starkare än i den gamla vägen. De dämpas, och lågor och lampglas görs i stället riktigt ljusa så att glöden kommer från dem.
   */
  anpassaSken(scen) {
    for (const { halo } of this.interaktiva.values()) if (halo?.material && !halo.material.userData.sken) { halo.material.userData.sken = true; halo.material.color.multiplyScalar(1.8); } // markörerna ska synas tydligt
    scen.traverse((o) => {
      for (const m of [].concat(o.material || [])) {
        if (!m || m.userData.sken) continue;
        if (m.blending === THREE.AdditiveBlending && !m.isShaderMaterial) {
          m.userData.sken = true;
          const kagla = o.geometry?.type === 'ConeGeometry' && m.isMeshBasicMaterial && !o.userData.eld;
          if (kagla) mjukKagla(m);
          m.color.multiplyScalar(kagla ? 0.35 : o.userData.eld ? 5 : o.isPoints ? 0.25 : o.userData.gloria || o.userData.bloomAura ? 0.3 : 0.16);
        } else if (m.emissive && (o.userData.flamma || o.userData.lampglas || (m.emissive.r + m.emissive.g + m.emissive.b > 0.35))) {
          m.userData.sken = true; m.emissiveIntensity *= o.userData.flamma ? 9 : 2.2;
        }
      }
    });
  }

  slappSonder() { for (const t of this._sonder.values()) t.dispose(); this._sonder.clear(); this._sondVantar = false; }

  byggVeranda(rum, W, D, H) {
    const scen = this.scen;
    // Husvägg i söder
    const vagg = new THREE.Mesh(uvSkala(new THREE.PlaneGeometry(W, H), W / 1.6, 1), mat('#ffffff', { map: T.panel(rum.panel || '#d9ccb0') }));
    vagg.position.set(0, H / 2, D / 2); vagg.rotation.y = Math.PI; scen.add(vagg);
    // Räcke runt övriga sidor
    const rack = (L, x, z, ry) => { const g = prefabs.racke({ langd: L }).grupp; g.position.set(x, 0, z); g.rotation.y = ry; scen.add(g); };
    rack(W, 0, -D / 2, 0); rack(D, -W / 2, 0, Math.PI / 2); rack(D, W / 2, 0, Math.PI / 2);
    // Pelare och tak
    const pel = mat('#e8e0cc');
    for (const [x, z] of [[-W / 2, -D / 2], [W / 2, -D / 2]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, H, 0.2), pel); p.position.set(x, H / 2, z); scen.add(p); }
    const tak = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 0.1, D + 0.4), mat('#cbbd9e')); tak.position.set(0, H, 0); scen.add(tak);
    // Utsikt: trädgård, fjärd och himmel
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mat('#56603a')); mark.rotation.x = -Math.PI / 2; mark.position.y = -0.4; this._enkelNatur.add(mark);
    // Panoramat går tre kvarts varv runt (inte bara norrut), så att utsikten inte tar slut i en rak kant när man tittar åt sidorna.
    const geo = new THREE.CylinderGeometry(18, 18, 14, 48, 1, true, Math.PI * 0.25, Math.PI * 1.5);
    const pano = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: T.utsikt(), side: THREE.BackSide, fog: false }));
    pano.position.set(0, 3.5, 2); this._enkelNatur.add(pano);
    for (let i = 0; i < 9; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.9 + (i % 3) * 0.3, 8, 6), mat('#4b5a30'));
      b.position.set(-8 + i * 2, 0.2, -D / 2 - 2.5 - (i % 2)); this._enkelNatur.add(b);
    }
  }

  /** Utomhus: gräsmark, himmelspanorama med berg och en skogsrand. Gångbar yta = bredd × djup. */
  /**
   * Skuggor från rummets viktigaste ljuskälla: solen utomhus, annars den starkaste lampan.
   * Rum utan lampor får ett svagt takljus som kastar mjuka skuggor. Lampans egna delar
   * (skärm, glas, kupa) kastar ingen skugga, och inte heller genomskinliga eller självlysande ytor.
   */
  antalSkuggor() { return VERKLIG ? (this.mobil ? 2 : 3) : 1; }
  lampSkugga(l, nr, rackvidd) {
    const karta = (this.mobil ? 768 : 1024) >> (nr ? 1 : 0); // bilampornas skuggor är mjukare och grövre
    l.castShadow = true;
    l.shadow.mapSize.set(karta, karta);
    l.shadow.camera.near = 0.05; l.shadow.camera.far = rackvidd;
    l.shadow.bias = -0.003; l.shadow.normalBias = 0.02; l.shadow.radius = nr ? 4 : 3;
  }

  skuggor(rum, W, D, H, utomhus) {
    const scen = this.scen;
    const karta = this.mobil ? 768 : 1024;
    let kalla = null;
    if (this.sol) {
      kalla = this.sol;
      const r = Math.max(W, D) / 2 + 2;
      kalla.position.multiplyScalar(2.5);
      Object.assign(kalla.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.5, far: 60 });
      kalla.shadow.mapSize.set(karta * 2, karta * 2);
      kalla.shadow.bias = -0.0008; kalla.shadow.normalBias = 0.03;
    } else if (!utomhus) {
      const ordnade = this.lampor.map((x) => x.l).sort((a, b) => b.intensity - a.intensity);
      if (ordnade.length) {
        kalla = ordnade[0];
        if (!this.utanSkuggor) ordnade.slice(1, this.antalSkuggor()).forEach((l, i) => this.lampSkugga(l, i + 1, Math.max(W, D, H) * 1.5));
      } else {
        kalla = new THREE.PointLight('#ffe2b8', 0.9, Math.max(W, D) * 1.6, 1.6);
        kalla.position.set(0, H - 0.25, 0.2); scen.add(kalla);
      }
      if (!this.utanSkuggor) this.lampSkugga(kalla, 0, Math.max(W, D, H) * 1.5);
    }
    if (!kalla || this.utanSkuggor) return;
    kalla.castShadow = true;
    this.sattSkuggEgenskaper(scen);
    this.renderer.shadowMap.needsUpdate = true;
  }

  byggUte(rum, W, D) {
    const scen = this.scen;
    const S = Math.max(W, D) + 50;
    const gt = T.grasmark(rum.gras || '#6a8440'); 
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(S, S), mat('#ffffff', { map: gt }));
    mark.rotation.x = -Math.PI / 2; this._enkelNatur.add(mark);
    if (rum.grus) for (const [x, z, w, d] of rum.grus) { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat('#b8a888')); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.005, z); this._enkelNatur.add(p); }
    const R = S / 2 - 2;
    const pano = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 30, 32, 1, true), new THREE.MeshBasicMaterial({ map: T.himmel('#8fb0c8', '#e9e4cc', { berg: '#5a6a5a', seed: 8 }), side: THREE.BackSide, fog: false }));
    pano.position.y = 10; this._enkelNatur.add(pano);
    const skog = mat('#3a5030');
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2, r = R - 3 - (i % 3) * 1.5;
      const c = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6 + (i % 4), 6), skog); c.position.set(Math.cos(a) * r, 3, Math.sin(a) * r); this._enkelNatur.add(c);
    }
  }

  flyttaTill(x, z, tittaGrader = null, rumId = null, { tyst = true, lutning = null } = {}) {
    // Blickens lutning när man kommer in: rummets start.lutning (grader, minus = nedåt) eller ett standardläge
    const pitch = Number.isFinite(lutning) ? rad(lutning) : this.kamera.aspect < 0.8 ? START_LUTNING_MOBIL : -0.1;
    if (this.film) this.film.nollstall = true;
    this._gangVikt = 0;
    if (this.husLage) {
      const rm = this.husRum.get(rumId || this.aktivtRumId);
      if (rm) {
        const w = rm.grupp.localToWorld(new THREE.Vector3(x, 0, z));
        this._golvY = rm.pos[1];
        this.kamera.position.set(w.x, this._golvY + OGONHOJD, w.z);
        this.kamera.rotation.z = 0;
        if (tittaGrader !== null) { this.yaw = rad(tittaGrader) + (rm.rot || 0); this.pitch = pitch; }
        if (rm.id !== this.aktivtRumId) this.aktiveraRum(rm.id, { meddela: true, tyst });
        this._iTrappa = false;
        this.uppdateraSynlighet();
        this.uppdateraKamera();
        return;
      }
    }
    this._golvY = 0;
    this.kamera.position.set(x, OGONHOJD, z);
    this.kamera.rotation.z = 0;
    if (tittaGrader !== null) { this.yaw = rad(tittaGrader); this.pitch = pitch; }
    this.uppdateraKamera();
  }
  uppdateraKamera() { this.kamera.rotation.y = this.yaw; this.kamera.rotation.x = this.pitch; }
  position() {
    if (this.husLage) {
      const rm = this.husRum.get(this.aktivtRumId);
      if (rm) {
        const l = rm.grupp.worldToLocal(this.kamera.position.clone());
        return { pos: [+l.x.toFixed(2), +l.z.toFixed(2)], titta: +(((this.yaw - (rm.rot || 0)) * 180) / Math.PI).toFixed(1) };
      }
    }
    return { pos: [+this.kamera.position.x.toFixed(2), +this.kamera.position.z.toFixed(2)], titta: +((this.yaw * 180) / Math.PI).toFixed(1) };
  }
  /** True om spelaren står tryggt inne i det aktiva rummet (inte i ett trapphus eller en dörrsmyg). */
  iAktivtRum() {
    if (!this.husLage) return true;
    if (this._iTrappa || !this.aktivtRumId) return false;
    const gp = this.golvPunkt(this.kamera.position.x, this.kamera.position.z);
    return !!(gp && gp.rumId === this.aktivtRumId);
  }

  /** Returnerar den öppna golvzonen som innehåller världspunkten (x, z), eller null. */
  golvPunkt(x, z) {
    for (const z0 of this.golvZoner) {
      if (x < z0.minX || x > z0.maxX || z < z0.minZ || z > z0.maxZ) continue;
      if (z0.kraverDorr) {
        const d = this.dorrar.get(z0.kraverDorr);
        if (!d || !d.oppen) continue;
      }
      let y = z0.y0;
      if (z0.y1 !== z0.y0 && z0.axel) {
        const s = z0.axel === 'z' ? z : x;
        const t = Math.max(0, Math.min(1, (s - z0.sStart) / (z0.sSlut - z0.sStart)));
        y = z0.y0 + t * (z0.y1 - z0.y0);
      }
      return { y, rumId: z0.rumId, golvTyp: z0.golvTyp || 'tra' };
    }
    return null;
  }

  kolliderar(x, z) {
    if (this.husLage) {
      const gp = this.golvPunkt(x, z);
      if (!gp) return true;
      for (const b of this.kollisioner) {
        if (Math.abs((b.y ?? 0) - gp.y) > 1.2) continue;
        if (x > b.minX - RADIE && x < b.maxX + RADIE && z > b.minZ - RADIE && z < b.maxZ + RADIE) return true;
      }
      return false;
    }
    const W = this.rum.bredd / 2 - RADIE, D = this.rum.djup / 2 - RADIE;
    if (x < -W || x > W || z < -D || z > D) return true;
    for (const b of this.kollisioner) if (x > b.minX - RADIE && x < b.maxX + RADIE && z > b.minZ - RADIE && z < b.maxZ + RADIE) return true;
    return false;
  }

  stega(dt) {
    const s = this.kontroller.las();
    const musKansl = 0.0045;
    const smalSkarm = (this.behallare.clientWidth || 0) < 480 ? 1.12 : 1;
    const touchKanslH = 0.0068 * smalSkarm * (1 + Math.min(0.65, Math.abs(s.tittaTouchX) * 0.018));
    const touchKanslV = 0.0046 * smalSkarm;
    let dYaw = s.tittaMusX * musKansl + s.tittaTouchX * touchKanslH;
    let dPitch = s.tittaMusY * musKansl + s.tittaTouchY * touchKanslV;
    const fart = this.kontroller.fartTouch;
    if (!this._lugn && fart && (Math.abs(fart.x) > 0.05 || Math.abs(fart.y) > 0.05)) {
      const fdt = dt * 60;
      const fartKanslH = 0.0068 * smalSkarm * (1 + Math.min(0.65, Math.abs(fart.x) * 0.018));
      dYaw += fart.x * fdt * fartKanslH;
      dPitch += fart.y * fdt * touchKanslV;
      const damp = Math.exp(-15 * dt);
      fart.x *= damp; fart.y *= damp;
      if (Math.abs(fart.x) <= 0.05) fart.x = 0;
      if (Math.abs(fart.y) <= 0.05) fart.y = 0;
    } else if (this._lugn && fart) {
      fart.x = 0; fart.y = 0;
    }
    this.yaw -= dYaw + -s.vrid * dt * 1.8;
    this.pitch = Math.max(-1.1, Math.min(0.9, this.pitch - dPitch));
    this.uppdateraKamera();
    const p = this.kamera.position;
    let flytt = 0;
    if (s.fram || s.sida) {
      const x0 = p.x, z0 = p.z;
      const fx = -Math.sin(this.yaw), fz = -Math.cos(this.yaw);
      const hx = Math.cos(this.yaw), hz = -Math.sin(this.yaw);
      const dx = (fx * s.fram + hx * s.sida) * FART * dt, dz = (fz * s.fram + hz * s.sida) * FART * dt;
      if (!this.kolliderar(p.x + dx, p.z)) p.x += dx;
      if (!this.kolliderar(p.x, p.z + dz)) p.z += dz;
      flytt = Math.hypot(p.x - x0, p.z - z0);
    }
    if (this.husLage) {
      const gp = this.golvPunkt(p.x, p.z);
      if (gp) {
        this._golvY += (gp.y - this._golvY) * Math.min(1, dt * 16);
        this.golvTyp = gp.golvTyp;
        const iTrappa = !gp.rumId;
        if (iTrappa !== this._iTrappa) { this._iTrappa = iTrappa; this.uppdateraSynlighet(); }
        if (gp.rumId && gp.rumId !== this.aktivtRumId) this.aktiveraRum(gp.rumId, { meddela: true });
      }
    }
    if (flytt > 0.001) {
      this._stegFas += flytt * 3.8;
      this._gangVikt = Math.min(1, this._gangVikt + dt * 7);
      const nr = Math.floor(this._stegFas / Math.PI);
      if (nr !== this._stegNr) { this._stegNr = nr; this.onSteg?.(this.golvTyp); }
    } else {
      this._gangVikt = Math.max(0, this._gangVikt - dt * 8);
    }
    if (!this._lugn) {
      const t = this.tid;
      const gangY = Math.sin(this._stegFas * 2) * 0.014 * this._gangVikt;
      let miljoY = 0, roll = 0;
      if (this._miljoRorelse === 'tag') {
        roll = Math.sin(t * 2.1) * 0.0035;
        miljoY = Math.sin(t * 5.2) * 0.0035;
      } else if (this._miljoRorelse === 'bat') {
        roll = Math.sin(t * 0.85) * 0.0055;
        miljoY = Math.sin(t * 1.15) * 0.006;
      }
      p.y = this._golvY + OGONHOJD + gangY + miljoY;
      this.kamera.rotation.z = roll;
    } else {
      p.y = this._golvY + OGONHOJD;
    }
  }

  /** Styr om en interaktiv markör hör hemma i nuvarande vy (husläge döljer djupt liggande rums markörer). */
  arSynligPost(post) {
    if (!this.husLage) return true;
    if (post.rumId === this.aktivtRumId) return true;
    const d = this.dorrar.get(post.nyckel);
    if (!d) return false;
    // Dölj baksidans dubblettmarkör för delade dörrpar när spelaren står på någon sida om dörren
    if (d.par && (d.rumA === this.aktivtRumId || d.rumB === this.aktivtRumId)) return false;
    // Dörrar mot nuvarande rum (t.ex. i trapphuset) eller när spelaren själv står i trapphuset/nära dörren
    if (d.rumA === this.aktivtRumId || d.rumB === this.aktivtRumId) return true;
    const k = this.kamera.position;
    return Math.hypot(post.halo.position.x - k.x, post.halo.position.z - k.z) < 4.5 && Math.abs(post.halo.position.y - k.y) < 2.2;
  }

  /** True om objektet och alla dess föräldrar är synliga (Three.js Raycaster filtrerar inte på visible). */
  arSynligtObjekt(obj) {
    for (let o = obj; o; o = o.parent) if (!o.visible) return false;
    return true;
  }

  tryck(nx, ny) {
    if (!this.scen) return;
    this.raycaster.setFromCamera(new THREE.Vector2(nx * 2 - 1, -(ny * 2 - 1)), this.kamera);
    const mal = this.scen.children.filter((c) => c.visible);
    const traffar = this.raycaster.intersectObjects(mal, true).filter((t) => this.arSynligtObjekt(t.object));
    let valt = null;
    const forsta = traffar.find((t) => !t.object.isSprite && t.object.material?.opacity !== 0);
    for (const t of traffar) {
      if (!t.object.userData.interaktivId) continue;
      if (t.object.isSprite && !t.object.visible) continue;
      if (t.object.isSprite || !forsta || t.distance <= forsta.distance + 0.35) { valt = t; break; }
    }
    let id = valt?.object.userData.interaktivId;
    if (!id) {
      // Generös träffyta: närmaste synliga markör inom ca 56 px på mobil (48 px på dator)
      const w = this.behallare.clientWidth || 1, h = this.behallare.clientHeight || 1;
      let bast = this.mobil ? 56 : 48;
      for (const [pid, p] of this.interaktiva) {
        if (!p.halo.visible || !this.arSynligPost(p)) continue;
        const v = this._v.copy(p.halo.position).project(this.kamera);
        if (v.z > 1) continue;
        const dx = ((v.x + 1) / 2 - nx) * w, dy = ((1 - v.y) / 2 - ny) * h;
        const d = Math.hypot(dx, dy);
        if (d < bast) { bast = d; id = pid; }
      }
    }
    if (!id) return;
    let post = this.hittaInteraktiv(id);
    // Om spelaren klickar på baksidan av ett delat dörrblad, använd posten för det rum spelaren står i
    if (post && this.husLage) {
      const d = this.dorrar.get(post.nyckel);
      if (d?.par && post.rumId !== this.aktivtRumId) {
        const alt = d.par.map((k) => this.interaktiva.get(k)).find((p) => p && p.rumId === this.aktivtRumId);
        if (alt) post = alt;
      }
    }
    if (!post) return;
    const centrum = new THREE.Box3().setFromObject(post.grupp).getCenter(new THREE.Vector3());
    const avst = Math.hypot(centrum.x - this.kamera.position.x, centrum.z - this.kamera.position.z);
    const maxA = this.maxAvstand(post.def);
    if (avst > maxA && (!valt || valt.distance > maxA)) { this.onMeddelande?.('Gå närmare för att undersöka.'); return; }
    this.onInspektera?.(post.def, { nyckel: post.nyckel });
  }

  maxAvstand(def) { return def.avstand ?? (def.typ === 'fotspar' ? 4 : MAX_AVSTAND); }

  /** Väljer det föremål spelaren tittar mot och står nära (för knappen Undersök och den större markören). */
  raknaFokus() {
    let bast = null, bastS = Infinity;
    const k = this.kamera.position;
    for (const p of this.interaktiva.values()) {
      if (!this.arSynligPost(p)) { p.nara = false; continue; }
      const c = p.halo.position;
      const d = Math.hypot(c.x - k.x, c.z - k.z);
      if (this.husLage && Math.abs(c.y - k.y) > 1.8) { p.nara = false; continue; }
      p.nara = d <= this.maxAvstand(p.def) + 0.2;
      if (!p.nara) continue;
      const v = this._v.copy(c).project(this.kamera);
      const minY = d < 2.3 ? -0.78 : -0.58;
      if (v.z > 1 || Math.abs(v.x) > 0.48 || v.y < minY || v.y > 0.58) continue;
      const straff = p.def.funktion === 'anteckningsbok' ? 0.22
        : p.def.gar_till ? (p.inspekterad ? 0.16 : 0)
        : (p.inspekterad ? 0.36 : 0);
      const s = Math.hypot(v.x * 1.75, v.y * 1.15) + d * 0.045 + straff;
      if (s < bastS) { bastS = s; bast = p; }
    }
    if (bast !== this.fokus) {
      const gammal = this.fokus;
      const gammalCtrl = gammal ? (this.personKontroller.get(gammal.nyckel) || this.personKontroller.get(gammal.objId || gammal.def?.id)) : null;
      const nyCtrl = bast ? (this.personKontroller.get(bast.nyckel) || this.personKontroller.get(bast.objId || bast.def?.id)) : null;
      if (gammalCtrl && gammalCtrl !== nyCtrl) gammalCtrl.sattFokus?.(false);
      if (nyCtrl && nyCtrl !== gammalCtrl) nyCtrl.sattFokus?.(true);
      this.fokus = bast;
      this.onFokus?.(bast ? bast.def : null, bast?.nyckel || null);
    }
  }

  markera(id, klar = true) {
    const p = this.hittaInteraktiv(id);
    if (p) p.inspekterad = klar;
  }
  /** Förhör: spelaren står stilla medan blicken och zoomen glider till personens ansikte, i den del av bilden som kortet lämnar fri. */
  borjaSamtal(id) {
    const p = this.hittaInteraktiv(id); if (!p) return;
    this.kontroller.aktiv = false; this.kontroller.nollstall();
    const c = this.kamera.position, g = p.grupp;
    this.samtal = { post: p, pitch: this.pitch, yaw: this.yaw, hem: [c.x, c.z] };
    const o = g.getWorldPosition(new THREE.Vector3()), v = new THREE.Euler().setFromQuaternion(g.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y;
    const mot = Math.atan2(c.x - o.x, c.z - o.z), diff = Math.atan2(Math.sin(mot - v), Math.cos(mot - v));
    if (p.def.pose === 'sitta') { // den som sitter kan inte vända sig: flytta blicken till platsen mitt emot
      if (Math.abs(diff) > 0.6) this.samtal.plats = [o.x + Math.sin(v + 0.22) * 1.35, o.z + Math.cos(v + 0.22) * 1.35];
    } else this.samtal.vrid = g.rotation.y + diff * 0.88;
  }
  slutaSamtal() {
    if (!this.samtal) return;
    this._aterPitch = { mal: this.samtal.pitch, kvar: 0.7 };
    if (this.samtal.plats) { [this.kamera.position.x, this.kamera.position.z] = this.samtal.hem; this.yaw = this.samtal.yaw; } // tillbaka dit spelaren stod
    this.samtal = null;
    this.kontroller.aktiv = this.kor;
  }
  _stegaSamtal(dt) {
    const k = this._lugn ? 1 : 1 - Math.exp(-7 * dt);
    let fov = this._basFov;
    if (this.samtal) {
      const h = this.samtal.post.halo, c = this.kamera.position, { plats, vrid } = this.samtal;
      if (plats) { c.x += (plats[0] - c.x) * k; c.z += (plats[1] - c.z) * k; }
      if (vrid !== undefined) {
        const g = this.samtal.post.grupp;
        g.rotation.y += (vrid - g.rotation.y) * k * 0.6;
        if (Math.abs(vrid - g.rotation.y) < 0.02) { g.rotation.y = vrid; delete this.samtal.vrid; this.renderer.shadowMap.needsUpdate = true; } // skuggan följer med
      }
      const dx = h.position.x - c.x, dz = h.position.z - c.z, d = Math.max(0.6, Math.hypot(dx, dz));
      const liggande = this.kamera.aspect > 1;
      // Hur många meter av personen som ska rymmas i bildhöjden, och var i bilden (−1…1) ansiktet hamnar
      fov = Math.min(this._basFov, Math.max(26, (2 * Math.atan((liggande ? 0.62 : 0.95) / d) * 180) / Math.PI));
      const t = Math.tan(rad(fov) / 2);
      const malYaw = Math.atan2(-dx, -dz) - (liggande ? Math.atan(0.44 * t * this.kamera.aspect) : 0);
      const malPitch = Math.atan2(h.userData.y0 - 0.36 - c.y, d) - Math.atan((liggande ? 0.12 : 0.5) * t);
      const dy = Math.atan2(Math.sin(malYaw - this.yaw), Math.cos(malYaw - this.yaw));
      this.yaw += dy * k; this.pitch += (malPitch - this.pitch) * k;
      this.uppdateraKamera();
    } else if (this._aterPitch) {
      this.pitch += (this._aterPitch.mal - this.pitch) * k;
      this._aterPitch.kvar -= dt;
      if (this._lugn || this._aterPitch.kvar <= 0) this._aterPitch = null;
      this.uppdateraKamera();
    }
    if (Math.abs(fov - this.kamera.fov) > 0.02) { this.kamera.fov += (fov - this.kamera.fov) * k; this.kamera.updateProjectionMatrix(); }
  }

  reageraPerson(id) {
    if (!id) return;
    const post = this.hittaInteraktiv(id);
    const ctrl = this.personKontroller.get(id)
      || (post?.nyckel && this.personKontroller.get(post.nyckel))
      || (post?.objId && this.personKontroller.get(post.objId));
    ctrl?.reagera?.(this.kamera.position);
  }

  /** Testkrok: skärmkoordinater (0–1) för ett föremåls halo. */
  projicera(id) {
    const p = this.hittaInteraktiv(id); if (!p) return null;
    const v = p.halo.position.clone().project(this.kamera);
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, synlig: v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 };
  }
  /** Riktning till ett föremål: vinkel i radianer (positiv = till höger), skärmläge och om det syns. */
  riktning(id) {
    const p = this.hittaInteraktiv(id); if (!p) return null;
    this.kamera.updateMatrixWorld();
    const c = p.halo.position.clone().applyMatrix4(this.kamera.matrixWorldInverse);
    const vinkel = Math.atan2(c.x, -c.z);
    const v = p.halo.position.clone().project(this.kamera);
    const k = this.kamera.position;
    return { vinkel, x: (v.x + 1) / 2, y: (1 - v.y) / 2, synlig: v.z < 1 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.95, avstand: Math.hypot(p.halo.position.x - k.x, p.halo.position.z - k.z), nara: !!p.nara };
  }
  /** Vänd blicken mot ett föremål. */
  tittaPa(id) {
    const p = this.hittaInteraktiv(id); if (!p) return;
    const c = p.halo.position, k = this.kamera.position;
    this.yaw = Math.atan2(-(c.x - k.x), -(c.z - k.z));
    this.pitch = Math.atan2(c.y - k.y, Math.hypot(c.x - k.x, c.z - k.z));
    this.uppdateraKamera();
  }

  starta() { if (this.kor) return; if (this.tappad) { this._startaIgen = true; return; } this.kor = true; this.kontroller.aktiv = !this.samtal; this.forraT = performance.now(); requestAnimationFrame(this._loop); }
  pausa() { this._startaIgen = false; this.kor = false; this.kontroller.aktiv = false; this.kontroller.nollstall(); }

  loop() {
    if (!this.kor || !this.scen) return;
    const nu = performance.now();
    // Högst 0,1 s per bildruta: gånghastigheten är densamma ned till 10 bilder/s, och ett steg (17 cm)
    // är ändå kortare än kollisionsradien gånger två.
    const dt = Math.min((nu - this.forraT) / 1000, 0.1);
    this.forraT = nu; this.tid += dt;
    const t = this.tid;
    this.stega(dt);
    this._stegaSamtal(dt);
    // Animera svängdörrar och ryckningar i låsta dörrar
    let behovSynl = false;
    for (const d of new Set(this.dorrar.values())) {
      const prevVinkel = d.vinkel;
      if (Math.abs(d.malVinkel - d.vinkel) > 0.002) {
        d.vinkel += (d.malVinkel - d.vinkel) * (1 - Math.exp(-8 * dt));
      } else {
        d.vinkel = d.malVinkel;
      }
      if (prevVinkel !== 0 && d.vinkel === 0) behovSynl = true;
      let skakV = 0;
      if (d.skak > 0) {
        d.skak = Math.max(0, d.skak - dt);
        skakV = Math.sin(d.skak * 65) * (d.skjut ? 0.025 : 0.045) * (d.skak / 0.35);
      }
      if (d.blad) {
        if (d.skjut) d.blad.position.x = d.vinkel + skakV;
        else d.blad.rotation.y = d.vinkel + skakV;
      }
    }
    if (behovSynl) this.uppdateraSynlighet();
    for (const f of this.flimmer) if (f.l.userData.aktiv !== false) f.l.intensity = f.bas * (0.86 + 0.1 * Math.sin(t * 9 + f.fas) + 0.06 * Math.sin(t * 23 + f.fas * 2));
    if (VERKLIG) uppdateraVaderTexturer(dt);
    for (const fn of this.levande) fn(t, this.kamera.position, dt);
    const animeraSno = (sno) => {
      const a = sno.pts.geometry.attributes.position, v = a.array, { W, D, H } = sno;
      for (let i = 0; i < v.length; i += 3) {
        v[i + 1] -= dt * (0.5 + (i % 7) * 0.06); v[i] += dt * 0.25 * Math.sin(t * 0.7 + i);
        if (v[i + 1] < 0) { v[i + 1] = H; v[i] = (Math.random() - 0.5) * W; v[i + 2] = (Math.random() - 0.5) * D; }
      }
      a.needsUpdate = true;
    };
    if (this.sno) animeraSno(this.sno);
    if (this.husLage) {
      for (const rm of this.husRum.values()) if (rm.sno && rm.grupp.visible) animeraSno(rm.sno);
    }
    if (this.husLage && VERKLIG) this.tonaLuft(1 - Math.exp(-dt * 3));
    this.raknaFokus();
    const k = this.kamera.position;
    for (const post of this.interaktiva.values()) {
      const { halo, inspekterad, def } = post;
      if (this.samtal || !this.arSynligPost(post)) { halo.visible = false; continue; }
      const bas = halo.userData.bas;
      // Undersökta ledtrådar får ingen markör. Övriga tonas in när man närmar sig, och den man tittar på
      // blir lite större och guppar.
      const klar = inspekterad && def.funktion !== 'anteckningsbok' && !def.gar_till;
      if (inspekterad && def.gar_till && halo.userData.typ === 'ledtrad') { halo.material.map = T.markor('dorr'); halo.userData.typ = 'dorr'; } // undersökt dörr: bara en pil kvar
      const d = Math.hypot(halo.position.x - k.x, halo.position.z - k.z);
      const syns = klar ? 0 : Math.max(0, Math.min(1, (SYNS_AVSTAND - d) / TONING));
      halo.visible = syns > 0.01;
      if (!halo.visible) continue;
      const iFokus = post === this.fokus;
      halo.material.opacity = syns;
      halo.scale.setScalar(bas * (iFokus ? 1.3 : 1));
      halo.position.y = halo.userData.y0 + (iFokus ? 0.035 : 0.015) * Math.sin(t * (iFokus ? 4 : 2) + halo.id);
    }
    if (this.onLyssnare && t - this._ljudT >= 0.065) {
      this._ljudT = t;
      this.onLyssnare(this.kamera.position, this.yaw, this.ljudKallor);
    }
    this.onRam?.();
    if (!this._dold) {
      this.rita(t);
      this._ramar++;
      if (t - this._fpsT >= 1) {
        this.fps = this._ramar / (t - this._fpsT); this._ramar = 0; this._fpsT = t; window.__fps = this.fps;
        if (!this._auraAv) {
          this._langsamAura = this.fps < 28 ? this._langsamAura + 1 : 0;
          if (this._langsamAura >= 3) {
            this._auraAv = true;
            this.scen.traverse((o) => { if (o.userData?.bloomAura) o.visible = false; });
          }
        }
        // Fyra sekunder i rad under 24 bilder/s (äldre telefoner): sänk kvaliteten ett steg. Sekunder då rum laddas
        // eller dörrar rör sig räknas inte. Nivån sparas, så att bilden inte ändras igen i nästa rum eller fall.
        const dorrRor = [...this.dorrar.values()].some((d) => Math.abs(d.malVinkel - d.vinkel) > 0.01);
        if (t < (this._stilleTill || 0) || dorrRor) this._langsam = 0;
        else this._langsam = this.fps < 24 ? this._langsam + 1 : 0;
        if (this._langsam >= 4 && !this._lastKvalitet) { this._langsam = 0; this.sankKvalitet(); }
      }
    }
    requestAnimationFrame(this._loop);
  }

  /** Ett steg lägre bildkvalitet: kontaktskuggor → upplösning → filmbilden → skuggor. */
  sankKvalitet({ spara = true } = {}) {
    const omkompilera = () => this.scen?.traverse((o) => { for (const m of [].concat(o.material || [])) m.needsUpdate = true; });
    this._kvalitetssteg = (this._kvalitetssteg || 0) + 1;
    if (this.film?.niva === 2) this.film.niva = 1; // utan kontaktskuggor
    else if (this.pixelkvot > 1) { this.pixelkvot = Math.max(1, this.pixelkvot - 0.5); this.renderer.setPixelRatio(this.pixelkvot); this.anpassa(); }
    else if (this.film) { this.renderer.toneMappingExposure = this.film.malLook.exp * 1.35; this.film.forstor(); this.film = null; omkompilera(); }
    else if (this.renderer.shadowMap.enabled) { this.renderer.shadowMap.enabled = false; this.utanSkuggor = true; omkompilera(); }
    if (spara) try { localStorage.setItem(KVALITET, JSON.stringify({ steg: this._kvalitetssteg, tid: Date.now() })); } catch { /* privat läge */ }
  }

  rensa() {
    if (this.fokus) { this.fokus = null; this.onFokus?.(null); }
    // Frigör grafikminnet för rummet som lämnas. Delade geometrier/material och de cachade texturerna
    // ligger kvar; Sprite-geometrin delas internt av three.js och rörs inte.
    this.scen?.traverse((o) => {
      if (o.isLight && o.shadow?.map) o.shadow.dispose(); // skuggkartan
      if (o.geometry && !o.isSprite && !DELADE.has(o.geometry)) o.geometry.dispose();
      for (const m of [].concat(o.material || [])) {
        if (DELADE.has(m)) continue;
        for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'emissiveMap']) {
          const tx = m[k];
          if (tx?.userData?.frigor && !DELADE.has(tx)) tx.dispose();
        }
        m.dispose();
      }
    });
    this.interaktiva.clear(); this.flimmer = []; this.levande = []; this.kollisioner = []; this.sno = null;
    this.husLage = false; this.aktivtRumId = null; this._golvY = 0;
    this._iTrappa = false; this.husKopplingar = []; this._husLjus = [];
    this.husRum.clear(); this.golvZoner = []; this.dorrar.clear();
    this.personKontroller.clear(); this.ljudKallor = {}; this._ljudT = 0;
    this._langsamAura = 0; this._auraAv = false; this.slappSonder();
    this._hemi = null; this._amb = null; this._malLuft = null; this._rumsMat = null; this._skuggNyckel = null;
    this.scen = null;
  }
  forstor() {
    this._forstord = true;
    this.pausa(); this.rensa(); this.ro.disconnect(); this.kontroller.forstor();
    for (const t of Object.values(this._miljo || {})) t?.dispose?.();
    this._miljo = null; this.film?.forstor(); this.film = null;
    this.renderer.dispose();
    const c = this.renderer.domElement;
    if (c) { c.width = 1; c.height = 1; }
    this.behallare.innerHTML = '';
  }
}
