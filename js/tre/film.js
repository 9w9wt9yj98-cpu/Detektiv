// Filmbilden: rummet ritas i högt dynamiskt omfång (HDR) och efterbehandlas som en filmruta.
//   scen (HDR, kantutjämnad) → kontaktskuggor i vrår (GTAO, halv upplösning) → ljusglöd (bloom)
//   → exponering, tonkurva (AgX), färgsättning, vinjettering, filmkorn.
// Bara den verkliga stilen. Tre nivåer: 2 = allt, 1 = utan kontaktskuggor och med mindre glöd (svagare telefoner),
// 0 = av (rummet ritas direkt, som förut). motor3d.js sänker nivån om bildfrekvensen inte räcker.
import * as THREE from '../../vendor/three/three.module.min.js';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const HJALP = `
  float zVy(float d){ return uP.w / (uP.z + d * 2.0 - 1.0); }           // avstånd framför kameran (m)
  vec3 punkt(vec2 uv, float z){ return vec3((uv * 2.0 - 1.0) * uP.xy * z, -z); }
  float brus(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }`;

// Kontaktskuggor: hur mycket av himlen/rummet ser varje punkt? Horisontsökning i två skivor, en halv meter runt punkten.
const AO = `precision highp float; varying vec2 vUv; uniform highp sampler2D tDjup; uniform vec4 uP; uniform vec2 uPx; uniform float uRadie;
  ${HJALP}
  vec3 las(vec2 uv){ return punkt(uv, zVy(texture2D(tDjup, uv).x)); }
  void main(){
    float d = texture2D(tDjup, vUv).x;
    float z = zVy(d);
    if (d >= 1.0 || z > 30.0) { gl_FragColor = vec4(1.0, z, 0.0, 1.0); return; }
    vec3 p = punkt(vUv, z);
    vec3 r = las(vUv + vec2(uPx.x, 0.0)) - p, l = p - las(vUv - vec2(uPx.x, 0.0));
    vec3 u = las(vUv + vec2(0.0, uPx.y)) - p, n = p - las(vUv - vec2(0.0, uPx.y));
    vec3 N = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(n.z) ? u : n));
    vec3 V = normalize(-p);
    float slump = brus(gl_FragCoord.xy), slump2 = fract(slump * 7.13 + 0.37);
    vec2 skala = vec2(uRadie) / (uP.xy * z * 2.0);
    skala = min(skala, vec2(0.22));
    float summa = 0.0;
    for (int s = 0; s < SKIVOR; s++) {
      float v = (float(s) + slump) * 3.14159265 / float(SKIVOR);
      vec2 o = vec2(cos(v), sin(v));
      vec3 T = normalize(vec3(o, 0.0) - V * dot(vec3(o, 0.0), V));
      vec3 B = normalize(cross(T, V));
      vec3 Np = N - B * dot(N, B);
      float nl = max(length(Np), 1e-4);
      float g = sign(dot(Np, T)) * acos(clamp(dot(Np, V) / nl, -1.0, 1.0));
      float h1 = -1.0, h2 = -1.0;
      for (int i = 0; i < STEG; i++) {
        float t = (float(i) + slump2) / float(STEG); t = t * t + 0.012;
        vec2 a = o * skala * t;
        vec3 d1 = las(vUv + a) - p, d2 = las(vUv - a) - p;
        float l1 = length(d1), l2 = length(d2);
        float f1 = clamp(1.0 - l1 / uRadie, 0.0, 1.0), f2 = clamp(1.0 - l2 / uRadie, 0.0, 1.0);
        h1 = max(h1, mix(-1.0, dot(d1, V) / max(l1, 1e-4), sqrt(f1)));
        h2 = max(h2, mix(-1.0, dot(d2, V) / max(l2, 1e-4), sqrt(f2)));
      }
      float a1 = g + min(acos(clamp(h1, -1.0, 1.0)) - g, 1.5708), a2 = g + max(-acos(clamp(h2, -1.0, 1.0)) - g, -1.5708);
      summa += nl * 0.25 * ((-cos(2.0 * a1 - g) + cos(g) + 2.0 * a1 * sin(g)) + (-cos(2.0 * a2 - g) + cos(g) + 2.0 * a2 * sin(g)));
    }
    gl_FragColor = vec4(clamp(summa / float(SKIVOR), 0.0, 1.0), z, 0.0, 1.0);
  }`;
const AO_MJUK = `precision highp float; varying vec2 vUv; uniform sampler2D tAo; uniform vec2 uSteg;
  void main(){
    vec2 c = texture2D(tAo, vUv).xy; float s = c.x * 0.20, w = 0.20;
    for (int i = 1; i <= 4; i++) for (int k = -1; k <= 1; k += 2) {
      vec2 q = texture2D(tAo, vUv + uSteg * float(i * k)).xy;
      float v = (0.18 - 0.033 * float(i)) * exp(-abs(q.y - c.y) * 22.0 / max(0.6, c.y * 0.5));
      s += q.x * v; w += v;
    }
    gl_FragColor = vec4(s / w, c.y, 0.0, 1.0);
  }`;
// Glöd: bilden halveras stegvis och läggs ihop igen, som ljusspridningen i ett riktigt objektiv.
const NER = `precision highp float; varying vec2 vUv; uniform sampler2D tBild; uniform vec2 uPx; uniform float uForsta;
  vec3 h(vec2 o){ vec3 c = texture2D(tBild, vUv + o * uPx).rgb; return any(isnan(c)) ? vec3(0.0) : min(c, vec3(60.0)); } // en ogiltig punkt får inte spridas av glöden
  vec3 k(vec3 a, vec3 b, vec3 c, vec3 d){ vec3 m = (a + b + c + d) * 0.25; if (uForsta < 0.5) return m; return m / (1.0 + max(m.r, max(m.g, m.b)) * 0.25); }
  void main(){
    vec3 a=h(vec2(-2,2)),b=h(vec2(0,2)),c=h(vec2(2,2)),d=h(vec2(-2,0)),e=h(vec2(0)),f=h(vec2(2,0)),g=h(vec2(-2,-2)),i=h(vec2(0,-2)),j=h(vec2(2,-2));
    vec3 l=h(vec2(-1,1)),m=h(vec2(1,1)),n=h(vec2(-1,-1)),o=h(vec2(1,-1));
    gl_FragColor = vec4(k(l,m,n,o)*0.5 + (k(a,b,d,e)+k(b,c,e,f)+k(d,e,g,i)+k(e,f,i,j))*0.125, 1.0);
  }`;
const UPP = `precision highp float; varying vec2 vUv; uniform sampler2D tBild; uniform vec2 uPx; uniform float uVikt;
  void main(){
    vec3 s = texture2D(tBild, vUv).rgb * 4.0;
    s += (texture2D(tBild, vUv + vec2(uPx.x,0)).rgb + texture2D(tBild, vUv - vec2(uPx.x,0)).rgb + texture2D(tBild, vUv + vec2(0,uPx.y)).rgb + texture2D(tBild, vUv - vec2(0,uPx.y)).rgb) * 2.0;
    s += texture2D(tBild, vUv + uPx).rgb + texture2D(tBild, vUv - uPx).rgb + texture2D(tBild, vUv + vec2(uPx.x,-uPx.y)).rgb + texture2D(tBild, vUv + vec2(-uPx.x,uPx.y)).rgb;
    gl_FragColor = vec4(s / 16.0 * uVikt, 1.0);
  }`;
// Ljusmätaren: bildens medelljus (log2) i en enda bildpunkt som följer med långsamt, som ögat när man går från ett mörkt
// till ett ljust rum. Slutsteget ställer in exponeringen efter den (delvis, så att mörka rum förblir mörka).
const MATT = `precision highp float; varying vec2 vUv; uniform sampler2D tSnitt, tForra; uniform float uTakt;
  void main(){
    float s = 0.0, w = 0.0;
    for (int i = 0; i < 6; i++) for (int k = 0; k < 6; k++) {
      vec2 q = (vec2(float(i), float(k)) + 0.5) / 6.0; float v = 1.0 - 0.6 * length(q - 0.5);
      s += v * log2(clamp(dot(texture2D(tSnitt, q).rgb, vec3(0.25, 0.6, 0.15)), 0.002, 64.0)); w += v;
    }
    float ny = s / w, forra = texture2D(tForra, vec2(0.5)).x;
    ny = (ny > -12.0 && ny < 12.0) ? ny : -3.6; forra = (forra > -12.0 && forra < 12.0) ? forra : ny;
    gl_FragColor = vec4(mix(forra, ny, uTakt), 0.0, 0.0, 1.0);
  }`;
const SLUT = `precision highp float; varying vec2 vUv;
  uniform sampler2D tBild, tAo, tGlod, tMatt; uniform float uAnpassa; uniform vec2 uStorlek; uniform float uExp, uAo, uGlod, uVinjett, uKontrast, uMattnad, uAber;
  uniform vec3 uSkugga, uDager, uVb;
  const mat3 TILL2020 = mat3(vec3(0.6274,0.0691,0.0164), vec3(0.3293,0.9195,0.0880), vec3(0.0433,0.0113,0.8956));
  const mat3 FRAN2020 = mat3(vec3(1.6605,-0.1246,-0.0182), vec3(-0.5876,1.1329,-0.1006), vec3(-0.0728,-0.0083,1.1187));
  const mat3 INS = mat3(vec3(0.856627153315983,0.137318972929847,0.11189821299995), vec3(0.0951212405381588,0.761241990602591,0.0767994186031903), vec3(0.0482516061458583,0.101439036467562,0.811302368396859));
  const mat3 UTS = mat3(vec3(1.1271005818144368,-0.1413297634984383,-0.14132976349843826), vec3(-0.11060664309660323,1.157823702216272,-0.11060664309660294), vec3(-0.016493938717834573,-0.016493938717834257,1.2519364065950405));
  vec3 kurva(vec3 x){ vec3 x2 = x*x, x4 = x2*x2; return 15.5*x4*x2 - 40.14*x4*x + 31.96*x4 - 6.868*x2*x + 0.4298*x2 + 0.1191*x - 0.00232; }
  float slump(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  void main(){
    vec2 m = vUv - 0.5; float r2 = dot(m, m);
    vec2 ab = m * r2 * uAber;
    vec3 c = vec3(texture2D(tBild, vUv - ab).r, texture2D(tBild, vUv).g, texture2D(tBild, vUv + ab).b);
    if (any(isnan(c))) c = vec3(0.0);
    float ao = mix(1.0, texture2D(tAo, vUv).x, uAo);
    // Ljusa och starkt färgade ytor studsar ljus ned i vrån: skuggan blir varmare och mjukare i stället för grå.
    vec3 alb = clamp(c / (max(c.r, max(c.g, c.b)) + 1e-4), 0.0, 1.0) * 0.55;
    vec3 fa = max(vec3(ao), ((ao * (2.0404 * alb - 0.3324) + (-4.7951 * alb + 0.6417)) * ao + (2.7552 * alb + 0.6903)) * ao);
    float stark = smoothstep(1.2, 5.0, max(c.r, max(c.g, c.b)));
    c *= mix(fa, vec3(1.0), stark);
    c = mix(c, texture2D(tGlod, vUv).rgb, uGlod);
    float v = 1.0 - uVinjett * smoothstep(0.10, 0.62, r2 * mix(1.0, 1.25, step(uStorlek.x, uStorlek.y)));
    c *= uExp * clamp(exp2((-3.6 - texture2D(tMatt, vec2(0.5)).x) * uAnpassa), 0.45, 5.0) * v * uVb;
    c = INS * (TILL2020 * c);
    c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0.0, 1.0);
    c = kurva(c);
    // Färgsättning i tonkurvans rum: kontrast, kalla skuggor och varma dagrar, mättnad
    c = pow(max(c, 0.0), vec3(uKontrast));
    float lj = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c += uSkugga * (1.0 - smoothstep(0.0, 0.45, lj)) * smoothstep(0.0, 0.08, lj) + uDager * smoothstep(0.35, 0.9, lj);
    c = max(vec3(0.0), lj + (c - lj) * uMattnad);
    c = UTS * c;
    c = pow(max(c, 0.0), vec3(2.2));
    c = clamp(FRAN2020 * c, 0.0, 1.0);
    c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0031308)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
    gl_FragColor = vec4(c, 1.0);
  }`;

// Sista steget: kantutjämning på den färdiga bilden (FXAA; tar de taggiga kanter som blir kvar mellan mycket ljusa och
// mörka ytor) och filmkornet ovanpå.
const KANT = `precision highp float; varying vec2 vUv; uniform sampler2D tBild; uniform vec2 uStorlek; uniform float uTid, uKorn;
  float slump(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float L(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
  void main(){
    vec2 px = 1.0 / uStorlek;
    vec3 m = texture2D(tBild, vUv).rgb;
    float nv = L(texture2D(tBild, vUv + vec2(-0.5, 0.5) * px).rgb), no = L(texture2D(tBild, vUv + vec2(0.5, 0.5) * px).rgb);
    float sv = L(texture2D(tBild, vUv + vec2(-0.5, -0.5) * px).rgb), so = L(texture2D(tBild, vUv + vec2(0.5, -0.5) * px).rgb), lm = L(m);
    float lo = min(lm, min(min(nv, no), min(sv, so))), hi = max(lm, max(max(nv, no), max(sv, so)));
    vec3 c = m;
    if (hi - lo > max(0.03, hi * 0.10)) {
      vec2 d = vec2((nv + no) - (sv + so), -((nv + sv) - (no + so)));
      d = vec2(-d.x, -d.y);
      float r = max((nv + no + sv + so) * 0.03125, 0.0078);
      d = clamp(d / (min(abs(d.x), abs(d.y)) + r), -6.0, 6.0) * px;
      vec3 a = 0.5 * (texture2D(tBild, vUv + d * (1.0 / 3.0 - 0.5)).rgb + texture2D(tBild, vUv + d * (2.0 / 3.0 - 0.5)).rgb);
      vec3 q = a * 0.5 + 0.25 * (texture2D(tBild, vUv - d * 0.5).rgb + texture2D(tBild, vUv + d * 0.5).rgb);
      float lq = L(q); c = (lq < lo || lq > hi) ? a : q;
    }
    // Filmkorn, starkast i mellantonerna. Det tar också bort ränder i mjuka övergångar.
    vec2 k = floor(vUv * uStorlek);
    float g = slump(k + fract(uTid * 13.7) * 311.0) + slump(k * 1.37 + fract(uTid * 7.3) * 173.0) - 1.0;
    float l2 = dot(c, vec3(0.3, 0.6, 0.1));
    c += g * (uKorn * (0.35 + 1.6 * l2 * (1.0 - l2)) + 0.0022);
    gl_FragColor = vec4(c, 1.0);
  }`;

/** Färgsättning per ljusläge. exp = exponering, korn/vinjett = styrka, skugga/dager = färgskift i mörka/ljusa toner. */
export const LOOK = {
  inne: { vb: [0.97, 1.0, 1.05], studs: 1.45, fyll: 0.25, anpassa: 0.72, exp: 1.9, kontrast: 1.30, mattnad: 1.10, skugga: [-0.012, 0.000, 0.016], dager: [0.018, 0.006, -0.016], glod: 0.055, vinjett: 0.42, korn: 0.026 },
  natt: { vb: [0.97, 1.0, 1.05], studs: 1.2, fyll: 0.6, anpassa: 0.6, exp: 1.6, kontrast: 1.24, mattnad: 1.04, skugga: [-0.014, 0.0, 0.020], dager: [0.014, 0.005, -0.010], glod: 0.10, vinjett: 0.42, korn: 0.030 },
  ute: { vb: [1, 1, 1], studs: 0.9, fyll: 0.4, anpassa: 0.6, exp: 1.9, kontrast: 1.28, mattnad: 1.10, skugga: [-0.008, 0.000, 0.012], dager: [0.014, 0.006, -0.012], glod: 0.06, vinjett: 0.28, korn: 0.016 },
};

export class Film {
  constructor(renderer, { mobil = false } = {}) {
    this.r = renderer; this.mobil = mobil; this.niva = 2;
    this.kamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.yta = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.yta.frustumCulled = false;
    this.scen = new THREE.Scene(); this.scen.add(this.yta);
    const m = (frag, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, v]) => [k, { value: v }])), defines, depthTest: false, depthWrite: false, toneMapped: false });
    const v2 = () => new THREE.Vector2();
    this.mAo = m(AO, { tDjup: null, uP: new THREE.Vector4(), uPx: v2(), uRadie: 0.55 }, { SKIVOR: mobil ? 2 : 3, STEG: mobil ? 4 : 6 });
    this.mMjuk = m(AO_MJUK, { tAo: null, uSteg: v2() });
    this.mNer = m(NER, { tBild: null, uPx: v2(), uForsta: 0 });
    this.mUpp = m(UPP, { tBild: null, uPx: v2(), uVikt: 1 });
    this.mUpp.blending = THREE.CustomBlending; this.mUpp.blendSrc = THREE.OneFactor; this.mUpp.blendDst = THREE.OneFactor; this.mUpp.transparent = true;
    this.mSlut = m(SLUT, { tBild: null, tAo: null, tGlod: null, tMatt: null, uAnpassa: 0.7, uStorlek: v2(), uExp: 1, uAo: 1, uGlod: 0.07, uVinjett: 0.4, uKontrast: 1.1, uMattnad: 1, uAber: mobil ? 0.006 : 0.008, uVb: new THREE.Vector3(1, 1, 1), uSkugga: new THREE.Vector3(), uDager: new THREE.Vector3() });
    this.mMatt = m(MATT, { tSnitt: null, tForra: null, uTakt: 1 });
    this.matt = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }));
    this.nollstall = true; this._forraTid = -1; // nollstall: ställ in exponeringen direkt vid nästa bild (nytt rum, förflyttning)
    this.mKant = m(KANT, { tBild: null, uStorlek: v2(), uTid: 0, uKorn: 0.03 });
    this.vit = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); this.vit.needsUpdate = true;
    this.look = { ...LOOK.inne }; this.malLook = LOOK.inne; this.expJustering = 1;
    this._w = 0; this._h = 0; this.glod = [];
  }

  /** Kan enheten rita i HDR? Annars används den gamla vägen. */
  static stods(renderer) {
    const gl = renderer.getContext();
    return !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  }

  _rt(w, h, extra = {}) {
    return new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...extra });
  }

  anpassa() {
    const s = this.r.getDrawingBufferSize(new THREE.Vector2());
    const w = s.x, h = s.y;
    if (w === this._w && h === this._h && this._n === this.niva) return;
    this.frigorYtor();
    this._w = w; this._h = h; this._n = this.niva;
    const djup = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    this.hdr = this._rt(w, h, { depthBuffer: true, depthTexture: djup, samples: this.niva >= 2 ? 4 : 2 });
    this.ldr = this._rt(w, h, { type: THREE.UnsignedByteType });
    if (this.niva >= 2) { this.ao1 = this._rt(w / 2, h / 2); this.ao2 = this._rt(w / 2, h / 2); }
    let gw = w / 2, gh = h / 2;
    const antal = this.niva >= 2 ? 6 : 4;
    if (this.niva < 2) { gw /= 2; gh /= 2; }
    for (let i = 0; i < antal && Math.min(gw, gh) > 6; i++) { this.glod.push(this._rt(gw, gh)); gw /= 2; gh /= 2; }
  }

  /** Byter färgsättning: direkt när ett rum laddas, annars mjukt över ungefär en sekund. */
  sattLook(look, direkt = false) { this.malLook = look; if (direkt) { this.look = { ...look }; this.nollstall = true; } }
  _tonaLook(k) {
    for (const [n, v] of Object.entries(this.malLook)) this.look[n] = Array.isArray(v) ? v.map((x, i) => this.look[n][i] + (x - this.look[n][i]) * k) : this.look[n] + (v - this.look[n]) * k;
  }

  _pass(mat, mal) { this.yta.material = mat; this.r.setRenderTarget(mal); this.r.render(this.scen, this.kamera); }

  rita(scen, kamera, tid = 0, { stillaKorn = false } = {}) {
    const r = this.r;
    this.anpassa();
    const { autoClear } = r, tm = r.toneMapping;
    // Går tiden inte framåt (stillbild) eller har spelaren flyttats ställs allt in direkt.
    const dt = tid - this._forraTid, direkt = this.nollstall || !(dt > 0 && dt < 2); this._forraTid = tid; this.nollstall = false;
    this._tonaLook(direkt ? 1 : 1 - Math.exp(-dt * 3));
    r.toneMapping = THREE.NoToneMapping;
    r.setRenderTarget(this.hdr); r.autoClear = true; r.render(scen, kamera);
    const su = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    r.autoClear = false;
    let ao = this.vit;
    if (this.ao1) {
      const e = kamera.projectionMatrix.elements, a = this.mAo.uniforms;
      a.tDjup.value = this.hdr.depthTexture;
      a.uP.value.set(1 / e[0], 1 / e[5], e[10], e[14]);
      a.uPx.value.set(1 / this._w, 1 / this._h);
      this._pass(this.mAo, this.ao1);
      const b = this.mMjuk.uniforms;
      b.tAo.value = this.ao1.texture; b.uSteg.value.set(1 / this.ao1.width, 0); this._pass(this.mMjuk, this.ao2);
      b.tAo.value = this.ao2.texture; b.uSteg.value.set(0, 1 / this.ao1.height); this._pass(this.mMjuk, this.ao1);
      ao = this.ao1.texture;
    }
    const n = this.mNer.uniforms, u = this.mUpp.uniforms, g = this.glod;
    let kalla = this.hdr;
    g.forEach((mal, i) => { n.tBild.value = kalla.texture; n.uPx.value.set(1 / kalla.width, 1 / kalla.height); n.uForsta.value = i === 0 ? 1 : 0; this._pass(this.mNer, mal); kalla = mal; });
    for (let i = g.length - 1; i > 0; i--) { u.tBild.value = g[i].texture; u.uPx.value.set(1 / g[i].width, 1 / g[i].height); u.uVikt.value = 0.95; this._pass(this.mUpp, g[i - 1]); }
    const q = this.mMatt.uniforms;
    q.tSnitt.value = g[g.length - 1].texture; q.tForra.value = this.matt[0].texture; q.uTakt.value = direkt ? 1 : 1 - Math.exp(-dt * 1.4);
    this._pass(this.mMatt, this.matt[1]); this.matt.reverse();
    const f = this.mSlut.uniforms, L = this.look;
    f.tBild.value = this.hdr.texture; f.tAo.value = ao; f.tGlod.value = g[0].texture; f.tMatt.value = this.matt[0].texture; f.uAnpassa.value = L.anpassa;
    f.uStorlek.value.set(this._w, this._h); f.uExp.value = L.exp * this.expJustering;
    f.uGlod.value = L.glod / g.length * 1.6; f.uVinjett.value = L.vinjett; f.uKontrast.value = L.kontrast; f.uMattnad.value = L.mattnad;
    f.uVb.value.fromArray(L.vb); f.uSkugga.value.fromArray(L.skugga); f.uDager.value.fromArray(L.dager);
    this._pass(this.mSlut, this.ldr);
    const k = this.mKant.uniforms; k.tBild.value = this.ldr.texture; k.uStorlek.value.set(this._w, this._h); k.uTid.value = stillaKorn ? 0 : tid % 100; k.uKorn.value = L.korn;
    this._pass(this.mKant, null);
    r.autoClear = autoClear; r.toneMapping = tm; r.shadowMap.autoUpdate = su;
  }

  frigorYtor() {
    this.hdr?.depthTexture?.dispose(); this.hdr?.dispose(); this.ao1?.dispose(); this.ao2?.dispose(); this.ldr?.dispose();
    for (const t of this.glod) t.dispose();
    this.hdr = this.ao1 = this.ao2 = null; this.glod = []; this._w = 0;
  }
  forstor() {
    this.frigorYtor(); this.vit.dispose(); for (const t of this.matt) t.dispose(); this.yta.geometry.dispose();
    for (const m of [this.mAo, this.mMjuk, this.mNer, this.mUpp, this.mSlut, this.mKant, this.mMatt]) m.dispose();
  }
}
