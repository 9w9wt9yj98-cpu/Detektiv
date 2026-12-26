// Förstapersonskontroller: vänster tumme = joystick, dra höger = titta, kort tryck = undersök.
// Skrivbord: WASD/piltangenter + dra med musen, klick = undersök.
export class Kontroller {
  constructor(yta, { joystick, knopp, onTap }) {
    this.yta = yta; this.joyEl = joystick; this.knoppEl = knopp; this.onTap = onTap;
    this.rorelse = { x: 0, y: 0 };
    this.titta = { x: 0, y: 0 };
    this.tittaTouch = { x: 0, y: 0 };
    this.tittaMus = { x: 0, y: 0 };
    this.fartTouch = { x: 0, y: 0 };
    this.vrid = 0;
    this.tangenter = new Set();
    this.pekare = new Map();
    this.aktiv = true;
    this._ned = this.ned.bind(this); this._flytt = this.flytt.bind(this); this._upp = this.upp.bind(this);
    this._tn = (e) => { if (this.ignoreraTangent(e)) return; this.tangenter.add(e.code); };
    this._tu = (e) => this.tangenter.delete(e.code);
    yta.addEventListener('pointerdown', this._ned);
    window.addEventListener('pointermove', this._flytt);
    window.addEventListener('pointerup', this._upp);
    window.addEventListener('pointercancel', this._upp);
    window.addEventListener('keydown', this._tn);
    window.addEventListener('keyup', this._tu);
    this._blur = () => this.tangenter.clear();
    window.addEventListener('blur', this._blur);
  }
  ignoreraTangent(e) { const t = e.target?.tagName; return t === 'INPUT' || t === 'TEXTAREA' || !this.aktiv; }

  ned(e) {
    if (!this.aktiv) return;
    e.preventDefault();
    try { this.yta.setPointerCapture?.(e.pointerId); } catch { /* syntetiska händelser */ }
    const r = this.yta.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const arTouch = e.pointerType !== 'mouse';
    const joystick = arTouch && x < r.width * 0.45 && y > r.height * 0.20 && ![...this.pekare.values()].some((p) => p.joystick);
    if (arTouch && !joystick) { this.fartTouch.x = 0; this.fartTouch.y = 0; }
    const nu = performance.now();
    const p = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, t: nu, lt: nu, arTouch, joystick, flyttat: 0, vx: 0, vy: 0 };
    this.pekare.set(e.pointerId, p);
    if (joystick) {
      this.joyEl.style.left = x + 'px'; this.joyEl.style.top = y + 'px';
      this.joyEl.classList.add('synlig');
      this.knoppEl.style.transform = 'translate(-50%,-50%)';
    }
  }
  flytt(e) {
    const p = this.pekare.get(e.pointerId);
    if (!p) return;
    const nu = performance.now();
    const dtMs = Math.max(8, nu - p.lt);
    p.lt = nu;
    const dx = e.clientX - p.lx, dy = e.clientY - p.ly;
    p.flyttat += Math.abs(dx) + Math.abs(dy);
    p.lx = e.clientX; p.ly = e.clientY;
    if (p.joystick) {
      const R = 52, DOD = 6;
      let jx = e.clientX - p.sx, jy = e.clientY - p.sy;
      let l = Math.hypot(jx, jy);
      // Följande joystickbas när tummen dras utanför radien för snabb vändning
      if (l > R) {
        const flytt = l - R;
        const ux = jx / l, uy = jy / l;
        p.sx += ux * flytt; p.sy += uy * flytt;
        const r = this.yta.getBoundingClientRect();
        this.joyEl.style.left = (p.sx - r.left) + 'px';
        this.joyEl.style.top = (p.sy - r.top) + 'px';
        jx = ux * R; jy = uy * R; l = R;
      }
      this.knoppEl.style.transform = `translate(calc(-50% + ${jx}px), calc(-50% + ${jy}px))`;
      if (l < DOD) {
        this.rorelse.x = 0; this.rorelse.y = 0;
      } else {
        const n = Math.min(1, (l - DOD) / (R - DOD));
        const skal = Math.pow(n, 1.2) / l;
        this.rorelse.x = jx * skal;
        this.rorelse.y = -jy * skal;
      }
    } else if (p.arTouch) {
      this.tittaTouch.x += dx; this.tittaTouch.y += dy;
      this.titta.x += dx; this.titta.y += dy;
      p.vx = p.vx * 0.45 + (dx / dtMs) * 16.67 * 0.55;
      p.vy = p.vy * 0.45 + (dy / dtMs) * 16.67 * 0.55;
    } else {
      this.tittaMus.x += dx; this.tittaMus.y += dy;
      this.titta.x += dx; this.titta.y += dy;
    }
  }
  upp(e) {
    const p = this.pekare.get(e.pointerId);
    if (!p) return;
    this.pekare.delete(e.pointerId);
    const maxFlytt = p.arTouch ? 16 : 10;
    if (p.joystick) {
      this.rorelse.x = 0; this.rorelse.y = 0; this.joyEl.classList.remove('synlig');
      if (p.flyttat < maxFlytt && performance.now() - p.t < 380) this.tap(p);
    } else {
      if (p.arTouch && p.flyttat >= maxFlytt && (performance.now() - p.lt) < 90) {
        this.fartTouch.x = Math.max(-42, Math.min(42, p.vx));
        this.fartTouch.y = Math.max(-24, Math.min(24, p.vy));
      }
      if (p.flyttat < maxFlytt && performance.now() - p.t < 750) this.tap(p);
    }
  }
  tap(p) {
    const r = this.yta.getBoundingClientRect();
    this.onTap?.((p.sx - r.left) / r.width, (p.sy - r.top) / r.height);
  }
  /** Rörelse: {fram, sida} i [-1,1] från joystick + tangenter samt separata titta-deltan. */
  las() {
    const k = this.tangenter;
    let fram = this.rorelse.y, sida = this.rorelse.x;
    if (k.has('KeyW') || k.has('ArrowUp')) fram += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) fram -= 1;
    if (k.has('KeyA')) sida -= 1;
    if (k.has('KeyD')) sida += 1;
    let vrid = 0;
    if (k.has('ArrowLeft') || k.has('KeyQ')) vrid += 1;
    if (k.has('ArrowRight') || k.has('KeyE')) vrid -= 1;
    const t = { ...this.titta }; this.titta.x = 0; this.titta.y = 0;
    const tt = { ...this.tittaTouch }; this.tittaTouch.x = 0; this.tittaTouch.y = 0;
    const tm = { ...this.tittaMus }; this.tittaMus.x = 0; this.tittaMus.y = 0;
    return {
      fram: Math.max(-1, Math.min(1, fram)),
      sida: Math.max(-1, Math.min(1, sida)),
      tittaX: t.x, tittaY: t.y,
      tittaTouchX: tt.x, tittaTouchY: tt.y,
      tittaMusX: tm.x, tittaMusY: tm.y,
      vrid,
    };
  }
  nollstall() {
    this.pekare.clear(); this.rorelse.x = this.rorelse.y = 0;
    this.titta.x = this.titta.y = 0; this.tittaTouch.x = this.tittaTouch.y = 0; this.tittaMus.x = this.tittaMus.y = 0;
    this.fartTouch.x = this.fartTouch.y = 0;
    this.tangenter.clear(); this.joyEl.classList.remove('synlig');
  }
  forstor() {
    this.yta.removeEventListener('pointerdown', this._ned);
    window.removeEventListener('pointermove', this._flytt);
    window.removeEventListener('pointerup', this._upp);
    window.removeEventListener('pointercancel', this._upp);
    window.removeEventListener('keydown', this._tn);
    window.removeEventListener('keyup', this._tu);
    window.removeEventListener('blur', this._blur);
  }
}
