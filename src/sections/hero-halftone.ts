/**
 * Interactive riso halftone of the hero portrait.
 * Samples image luminance on an offset grid and draws ink dots sized by darkness.
 * The pointer acts like an ink loupe: dots near it swell, push outward, smear along the
 * pointer velocity and split into red + blue misregistered layers, then spring back.
 */

const INK = '#141210';
const RED = '#ff4a1c';
const BLUE = '#1f5bff';

export interface HalftoneOptions {
  reduced: boolean;
  touch: boolean;
}

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const smooth = (t: number) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

export class Halftone {
  private ctx: CanvasRenderingContext2D;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private cell = 7;
  private n = 0;
  // per-dot data
  private bx = new Float32Array(0);
  private by = new Float32Array(0);
  private rad = new Float32Array(0);
  private tint = new Uint8Array(0);
  private order = new Float32Array(0);
  private s = new Float32Array(0); private vs = new Float32Array(0);
  private ox = new Float32Array(0); private vox = new Float32Array(0);
  private oy = new Float32Array(0); private voy = new Float32Array(0);
  private mx = new Float32Array(0); private vmx = new Float32Array(0);
  private my = new Float32Array(0); private vmy = new Float32Array(0);

  // pointer
  private tx = -9999; private ty = -9999;
  private px = -9999; private py = -9999;
  private lastTx = 0; private lastTy = 0;
  private vx = 0; private vy = 0;
  private inside = false;
  private power = 0;
  private lastInput = 0;
  private idlePaused = false;

  private printP = 0;
  private printStart = -1;
  private printDur = 1700;
  private printing = false;

  private visible = true;
  private raf = 0;
  private settled = true;
  private ready = false;
  private destroyed = false;
  private ro: ResizeObserver | null = null;
  private io: IntersectionObserver | null = null;
  private resizeQueued = 0;
  private cleanup: Array<() => void> = [];

  constructor(
    private canvas: HTMLCanvasElement,
    private host: HTMLElement,
    private img: HTMLImageElement,
    private opts: HalftoneOptions,
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2d context unavailable');
    this.ctx = ctx;
    if (opts.reduced) this.printP = 1;
  }

  /** Resolves true once the image is decoded and the first layout is built. */
  async init(): Promise<boolean> {
    try {
      if (!this.img.complete || !this.img.naturalWidth) {
        await new Promise<void>((res, rej) => {
          this.img.addEventListener('load', () => res(), { once: true });
          this.img.addEventListener('error', () => rej(new Error('img')), { once: true });
        });
      }
      if (this.img.decode) await this.img.decode().catch(() => undefined);
    } catch {
      return false;
    }
    if (this.destroyed || !this.img.naturalWidth) return false;
    this.ready = true;
    this.build();
    this.bind();
    this.draw();
    return true;
  }

  /** Animate dots "printing" in from blank paper. */
  print(duration = 1700) {
    if (this.opts.reduced) { this.printP = 1; this.draw(); return; }
    this.printDur = duration;
    this.printStart = -1;
    this.printP = 0;
    this.printing = true;
    this.kick();
  }

  /** Show everything immediately (used as a safety net). */
  finishPrint() { this.printP = 1; this.printing = false; this.draw(); }
  /** Stop / resume the autonomous touch-screen wander (WCAG 2.2.2 pause control). */
  setIdlePaused(v: boolean) { this.idlePaused = v; this.kick(); }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    this.ro?.disconnect();
    this.io?.disconnect();
    this.cleanup.forEach((f) => f());
  }

  // ---------------------------------------------------------------- layout
  private build() {
    const rect = this.host.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    this.w = w; this.h = h;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);

    const cell = clamp(w / 132, 3.8, 7.5);
    this.cell = cell;
    const rowH = cell * 0.866; // hex packing
    const cols = Math.ceil(w / cell) + 1;
    const rows = Math.ceil(h / rowH) + 1;

    // sample the image at 2 px per cell, stepping down for decent averaging
    const SW = Math.max(2, Math.round((w / cell) * 2));
    const SH = Math.max(2, Math.round((h / cell) * 2));
    const { lum, alpha } = this.sample(SW, SH);

    const max = cols * rows;
    const bx = new Float32Array(max), by = new Float32Array(max), rad = new Float32Array(max);
    const tint = new Uint8Array(max), order = new Float32Array(max);
    let n = 0;
    for (let r = 0; r < rows; r++) {
      const y = r * rowH + rowH * 0.5;
      const shift = r % 2 ? cell * 0.5 : 0;
      for (let c = 0; c < cols; c++) {
        const x = c * cell + shift;
        if (x > w + cell || y > h + cell) continue;
        const sx = clamp(Math.floor((x / w) * SW), 0, SW - 1);
        const sy = clamp(Math.floor((y / h) * SH), 0, SH - 1);
        const k = sy * SW + sx;
        const a = alpha[k];
        if (a < 0.04) continue;
        let d = 1 - lum[k];
        d = clamp((d - 0.28) / 0.62, 0, 1);
        d = Math.pow(d, 1.2);
        // area-proportional coverage, with a little overspill so solid blacks fill in
        const radius = Math.min(cell * 0.56, Math.sqrt((d * cell * rowH) / Math.PI) * 1.04);
        const isTint = a > 0.6 && lum[k] > 0.86 ? 1 : 0;
        if (radius < 0.45 && !isTint) continue;
        bx[n] = x; by[n] = y; rad[n] = radius < 0.45 ? 0 : radius; tint[n] = isTint;
        // pseudo-random hash so printing feels like a press roller with ink noise
        const hsh = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
        order[n] = (y / h) * 0.72 + hsh * 0.28;
        n++;
      }
    }
    this.n = n;
    this.bx = bx; this.by = by; this.rad = rad; this.tint = tint; this.order = order;
    this.s = new Float32Array(n).fill(1); this.vs = new Float32Array(n);
    this.ox = new Float32Array(n); this.vox = new Float32Array(n);
    this.oy = new Float32Array(n); this.voy = new Float32Array(n);
    this.mx = new Float32Array(n); this.vmx = new Float32Array(n);
    this.my = new Float32Array(n); this.vmy = new Float32Array(n);
  }

  private sample(SW: number, SH: number): { lum: Float32Array; alpha: Float32Array } {
    // progressive halving keeps the downscale smooth (no aliasing sparkle in the hair)
    let src: CanvasImageSource = this.img;
    let cw = this.img.naturalWidth, ch = this.img.naturalHeight;
    while (cw / 2 > SW * 1.5) {
      const nw = Math.round(cw / 2), nh = Math.round(ch / 2);
      const c = document.createElement('canvas');
      c.width = nw; c.height = nh;
      const x = c.getContext('2d')!;
      x.imageSmoothingQuality = 'high';
      x.drawImage(src, 0, 0, nw, nh);
      src = c; cw = nw; ch = nh;
    }
    const out = document.createElement('canvas');
    out.width = SW; out.height = SH;
    const o = out.getContext('2d', { willReadFrequently: true })!;
    o.imageSmoothingQuality = 'high';
    o.drawImage(src, 0, 0, SW, SH);
    const px = o.getImageData(0, 0, SW, SH).data;
    const N = SW * SH;
    const lum = new Float32Array(N), alpha = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const a = px[i * 4 + 3] / 255;
      const l = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
      alpha[i] = a;
      lum[i] = a * l + (1 - a); // composite over white
    }
    // unsharp mask (3x3 box blur) so glasses, eyes and hair edges survive the dot screen
    const out2 = new Float32Array(N);
    for (let y = 0; y < SH; y++) {
      for (let x = 0; x < SW; x++) {
        let sum = 0, c = 0;
        for (let j = -1; j <= 1; j++) {
          const yy = y + j; if (yy < 0 || yy >= SH) continue;
          for (let i = -1; i <= 1; i++) {
            const xx = x + i; if (xx < 0 || xx >= SW) continue;
            sum += lum[yy * SW + xx]; c++;
          }
        }
        const v = lum[y * SW + x];
        out2[y * SW + x] = clamp(v + 0.9 * (v - sum / c), 0, 1);
      }
    }
    return { lum: out2, alpha };
  }

  // ---------------------------------------------------------------- input
  private bind() {
    const local = (e: { clientX: number; clientY: number }) => {
      const r = this.canvas.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * this.w, ((e.clientY - r.top) / r.height) * this.h];
    };
    const move = (x: number, y: number) => {
      if (!this.inside) { this.px = x; this.py = y; this.lastTx = x; this.lastTy = y; }
      this.tx = x; this.ty = y; this.inside = true; this.lastInput = performance.now();
      this.kick();
    };
    const onMove = (e: PointerEvent) => { const [x, y] = local(e); move(x, y); };
    const onLeave = () => { this.inside = false; this.lastInput = performance.now(); this.kick(); };
    const onUp = () => { this.inside = false; this.lastInput = performance.now(); this.kick(); };
    // touch keeps reporting positions during native vertical scroll
    const onTouch = (e: TouchEvent) => { const t = e.touches[0]; if (!t) return; const [x, y] = local(t); move(x, y); };

    if (!this.opts.reduced) {
      const c = this.canvas;
      c.addEventListener('pointermove', onMove);
      c.addEventListener('pointerdown', onMove);
      c.addEventListener('pointerleave', onLeave);
      c.addEventListener('pointerup', onUp);
      c.addEventListener('pointercancel', () => this.kick());
      c.addEventListener('touchmove', onTouch, { passive: true });
      c.addEventListener('touchend', onUp, { passive: true });
      this.cleanup.push(() => {
        c.removeEventListener('pointermove', onMove);
        c.removeEventListener('pointerdown', onMove);
        c.removeEventListener('pointerleave', onLeave);
        c.removeEventListener('pointerup', onUp);
        c.removeEventListener('touchmove', onTouch);
        c.removeEventListener('touchend', onUp);
      });
    }

    this.ro = new ResizeObserver(() => {
      if (this.resizeQueued) return;
      this.resizeQueued = requestAnimationFrame(() => {
        this.resizeQueued = 0;
        const r = this.host.getBoundingClientRect();
        if (Math.round(r.width) === this.w && Math.round(r.height) === this.h && Math.min(2, devicePixelRatio || 1) === this.dpr) return;
        this.build();
        this.draw();
      });
    });
    this.ro.observe(this.host);

    this.io = new IntersectionObserver((entries) => {
      this.visible = entries[0]?.isIntersecting ?? true;
      if (this.visible) this.kick(); else { cancelAnimationFrame(this.raf); this.raf = 0; }
    });
    this.io.observe(this.host);
  }

  private get idleMode() {
    return this.opts.touch && !this.opts.reduced && !this.idlePaused && !this.inside && performance.now() - this.lastInput > 2200;
  }

  private kick() {
    if (this.destroyed || !this.ready || this.raf || !this.visible || this.opts.reduced) return;
    let last = performance.now();
    const loop = (now: number) => {
      this.raf = 0;
      const dt = Math.min(48, now - last); last = now;
      this.step(now, dt);
      this.draw();
      if (this.visible && (this.printing || !this.settled || this.inside || this.power > 0.002 || this.idleMode)) {
        this.raf = requestAnimationFrame(loop);
      }
    };
    this.raf = requestAnimationFrame(loop);
  }

  // ---------------------------------------------------------------- simulation
  private step(now: number, dt: number) {
    const f60 = dt / 16.67;
    if (this.printing) {
      if (this.printStart < 0) this.printStart = now;
      this.printP = Math.min(1, (now - this.printStart) / this.printDur);
      if (this.printP >= 1) this.printing = false;
    }

    let targetPower = this.inside ? 1 : 0;
    const idle = this.idleMode && this.printP >= 1;
    if (idle) {
      // gentle lissajous wander for touch screens
      const t = now * 0.001;
      this.tx = this.w * (0.5 + 0.28 * Math.sin(t * 0.55));
      this.ty = this.h * (0.42 + 0.22 * Math.sin(t * 0.83 + 1.2));
      if (this.px < -1000) { this.px = this.tx; this.py = this.ty; this.lastTx = this.tx; this.lastTy = this.ty; }
      // kept light so the portrait stays readable while the loupe drifts over the face
      targetPower = 0.3;
    }
    this.power += (targetPower - this.power) * Math.min(1, 0.1 * f60);
    this.px += (this.tx - this.px) * Math.min(1, 0.3 * f60);
    this.py += (this.ty - this.py) * Math.min(1, 0.3 * f60);
    const rawVx = (this.tx - this.lastTx) / f60, rawVy = (this.ty - this.lastTy) / f60;
    this.lastTx = this.tx; this.lastTy = this.ty;
    this.vx += (rawVx - this.vx) * 0.25; this.vy += (rawVy - this.vy) * 0.25;
    this.vx *= 0.92; this.vy *= 0.92;

    const speed = Math.hypot(this.vx, this.vy);
    let dirx = 0.85, diry = -0.5;
    if (speed > 0.5) { dirx = this.vx / speed; diry = this.vy / speed; }
    const misAmp = 2.2 + Math.min(speed, 45) * 0.55;
    const R = Math.max(54, this.w * 0.12) * (idle ? 0.72 : 1);
    const R2 = R * R, cutoff = R2 * 7;
    const pw = this.power;
    const K = 0.14 * f60, D = Math.pow(0.76, f60);
    const KM = 0.07 * f60, DM = Math.pow(0.8, f60);
    let energy = 0;
    const { bx, by, rad, s, vs, ox, vox, oy, voy, mx, vmx, my, vmy } = this;
    for (let i = 0; i < this.n; i++) {
      const dx = bx[i] - this.px, dy = by[i] - this.py;
      const d2 = dx * dx + dy * dy;
      let f = 0;
      if (pw > 0.002 && d2 < cutoff) f = pw * Math.exp(-d2 / R2);
      let ts = 1, tox = 0, toy = 0, tmx = 0, tmy = 0;
      if (f > 0.002) {
        const dist = Math.sqrt(d2) + 0.001;
        const push = f * R * 0.26;
        ts = 1 + f * (0.12 + 0.75 * (1 - rad[i] / (this.cell * 0.56)));
        tox = (dx / dist) * push + this.vx * f * 0.9;
        toy = (dy / dist) * push + this.vy * f * 0.9;
        tmx = dirx * misAmp * f;
        tmy = diry * misAmp * f;
      }
      vs[i] = (vs[i] + (ts - s[i]) * K) * D; s[i] += vs[i];
      vox[i] = (vox[i] + (tox - ox[i]) * K) * D; ox[i] += vox[i];
      voy[i] = (voy[i] + (toy - oy[i]) * K) * D; oy[i] += voy[i];
      vmx[i] = (vmx[i] + (tmx - mx[i]) * KM) * DM; mx[i] += vmx[i];
      vmy[i] = (vmy[i] + (tmy - my[i]) * KM) * DM; my[i] += vmy[i];
      energy += Math.abs(vs[i]) + Math.abs(vox[i]) + Math.abs(voy[i]) + Math.abs(vmx[i]) + Math.abs(vmy[i])
        + Math.abs(s[i] - 1) * 0.5 + Math.abs(ox[i]) * 0.05 + Math.abs(oy[i]) * 0.05 + Math.abs(mx[i]) * 0.05 + Math.abs(my[i]) * 0.05;
    }
    this.settled = energy / Math.max(1, this.n) < 0.0008 && pw < 0.002;
    if (this.settled) {
      // snap exactly to rest to avoid sub-pixel residue
      s.fill(1); ox.fill(0); oy.fill(0); mx.fill(0); my.fill(0);
      vs.fill(0); vox.fill(0); voy.fill(0); vmx.fill(0); vmy.fill(0);
    }
  }

  // ---------------------------------------------------------------- render
  private draw() {
    if (!this.ready) return;
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, this.w, this.h);
    if (this.printP <= 0) return;

    const P = this.printP >= 1 ? 2 : this.printP * 1.3;
    const TAU = Math.PI * 2;
    const { bx, by, rad, tint, order, s, ox, oy, mx, my, cell } = this;
    const tintR = cell * 0.17;

    // layer 1: blue screen tint on the paper parallelogram
    ctx.beginPath();
    for (let i = 0; i < this.n; i++) {
      if (!tint[i]) continue;
      const ap = P >= 2 ? 1 : smooth((P - order[i]) / 0.3);
      if (ap <= 0) continue;
      const x = bx[i] + ox[i] * 0.5, y = by[i] + oy[i] * 0.5;
      const r = tintR * ap;
      ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
    }
    ctx.fillStyle = BLUE;
    ctx.globalAlpha = 0.42;
    ctx.fill();
    ctx.globalAlpha = 1;

    // layers 2+3: misregistered red / blue plates for displaced dots
    const red = new Path2D(), blue = new Path2D(), ink = new Path2D();
    let hasMis = false;
    for (let i = 0; i < this.n; i++) {
      const r0 = rad[i];
      if (r0 <= 0) continue;
      const ap = P >= 2 ? 1 : smooth((P - order[i]) / 0.3);
      if (ap <= 0) continue;
      const x = bx[i] + ox[i], y = by[i] + oy[i];
      const r = Math.min(r0 * s[i], cell * 0.78) * ap;
      const m = Math.abs(mx[i]) + Math.abs(my[i]);
      const sep = m > 0.25 ? Math.min(1, m / 3.2) : 0;
      if (sep > 0) {
        hasMis = true;
        const rr = r * (0.55 + 0.45 * sep);
        red.moveTo(x + mx[i] + rr, y + my[i]); red.arc(x + mx[i], y + my[i], rr, 0, TAU);
        blue.moveTo(x - mx[i] + rr, y - my[i]); blue.arc(x - mx[i], y - my[i], rr, 0, TAU);
      }
      const ri = r * (1 - 0.72 * sep);
      if (ri > 0.3) { ink.moveTo(x + ri, y); ink.arc(x, y, ri, 0, TAU); }
    }
    if (hasMis) {
      ctx.fillStyle = RED; ctx.fill(red);
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = BLUE; ctx.fill(blue);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.fillStyle = INK;
    ctx.fill(ink);
  }
}
