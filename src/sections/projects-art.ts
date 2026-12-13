// Generative riso "cover art" for projects. Deterministic per project (seeded by slug),
// two spot inks overprinted with multiply, halftone screens, a giant cropped initial,
// scanlines and registration marks. Pure canvas, redrawn only on resize.
import type { Project } from '../data';

const PAPER = '#efe7d6';
const INK = '#141210';
const RED = '#ff4a1c';
const BLUE = '#1f5bff';

type Rand = () => number;

function seedFrom(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(a: number): Rand {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(r: Rand, arr: readonly T[]): T => arr[Math.floor(r() * arr.length) % arr.length];
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** The two spot inks used for a project: its own hue, plus red or blue (whichever contrasts). */
export function inksFor(p: Project): [string, string] {
  const h = ((p.hue % 360) + 360) % 360;
  const blueish = h >= 170 && h <= 300;
  const hueInk = `hsl(${h} 90% ${blueish ? 52 : 56}%)`;
  return [hueInk, blueish ? RED : BLUE];
}

type Field = (u: number, v: number) => number;

function makeField(r: Rand): { field: Field; kind: string } {
  const kind = pick(r, ['sun', 'rings', 'diag', 'waves', 'blob'] as const);
  const cx = 0.25 + r() * 0.5;
  const cy = 0.2 + r() * 0.5;
  const freq = 3 + Math.floor(r() * 5);
  const ang = r() * Math.PI;
  switch (kind) {
    case 'sun':
      return { kind, field: (u, v) => clamp01(1.15 - Math.hypot(u - cx, v - cy) * 1.9) };
    case 'rings':
      return { kind, field: (u, v) => clamp01(0.5 + 0.5 * Math.sin(Math.hypot(u - cx, v - cy) * freq * 6.3)) * clamp01(1.2 - Math.hypot(u - cx, v - cy)) };
    case 'diag': {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      return { kind, field: (u, v) => clamp01(((u - 0.5) * ca + (v - 0.5) * sa) * 1.3 + 0.5) };
    }
    case 'waves':
      return { kind, field: (u, v) => clamp01(0.5 + 0.5 * Math.sin(v * freq * 4 + Math.sin(u * 5 + cx * 6) * 1.6)) };
    default: {
      const bx = 0.3 + r() * 0.4, by = 0.3 + r() * 0.4;
      return { kind, field: (u, v) => clamp01(1.25 - (Math.hypot((u - bx) * 1.4, v - by) + 0.12 * Math.sin(u * 13 + v * 7)) * 2.1) };
    }
  }
}

/** Draws an amplitude-modulated halftone screen as one path. */
function halftone(ctx: CanvasRenderingContext2D, w: number, h: number, step: number, angleDeg: number, field: Field, color: string, gain = 1) {
  const a = (angleDeg * Math.PI) / 180;
  const ca = Math.cos(a), sa = Math.sin(a);
  const R = Math.hypot(w, h) / 2 + step;
  const cx = w / 2, cy = h / 2;
  const maxR = step * 0.62;
  ctx.beginPath();
  for (let gy = -R; gy <= R; gy += step) {
    for (let gx = -R; gx <= R; gx += step) {
      const x = cx + gx * ca - gy * sa;
      const y = cy + gx * sa + gy * ca;
      if (x < -step || y < -step || x > w + step || y > h + step) continue;
      const v = field(x / w, y / h) * gain;
      if (v < 0.04) continue;
      const rad = maxR * Math.sqrt(Math.min(1, v));
      ctx.moveTo(x + rad, y);
      ctx.arc(x, y, rad, 0, Math.PI * 2);
    }
  }
  ctx.fillStyle = color;
  ctx.fill();
}

function regMark(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.arc(x, y, s * 0.55, 0, Math.PI * 2);
  ctx.moveTo(x - s, y); ctx.lineTo(x + s, y);
  ctx.moveTo(x, y - s); ctx.lineTo(x, y + s);
  ctx.stroke();
}

let scratch: HTMLCanvasElement | null = null;

export interface CoverOpts { index: number; compact?: boolean }

/** Draw the cover for `p` into `canvas`, sized to its CSS box (DPR capped at 2). */
export function drawCover(canvas: HTMLCanvasElement, p: Project, opts: CoverOpts) {
  const w = Math.max(1, Math.round(canvas.clientWidth));
  const h = Math.max(1, Math.round(canvas.clientHeight));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
  if (canvas.width !== bw) canvas.width = bw;
  if (canvas.height !== bh) canvas.height = bh;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;

  const r = mulberry32(seedFrom(p.slug));
  const [inkA, inkB] = inksFor(p);
  const min = Math.min(w, h);
  const step = Math.max(5, Math.round(min / (opts.compact ? 34 : 52)));

  // paper
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'multiply';

  // 1. halftone field in the hue ink
  const { field } = makeField(r);
  halftone(ctx, w, h, step, 15 + Math.floor(r() * 4) * 15, field, inkA, 1.05);

  // 2. bold geometric slab in the second ink (overprints the halftone)
  const shape = pick(r, ['circle', 'bars', 'half', 'tri'] as const);
  ctx.fillStyle = inkB;
  ctx.globalAlpha = 0.92;
  if (shape === 'circle') {
    ctx.beginPath();
    ctx.arc(w * (0.55 + r() * 0.35), h * (0.15 + r() * 0.35), min * (0.22 + r() * 0.16), 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === 'bars') {
    const n = 3 + Math.floor(r() * 4);
    const bh2 = h * (0.03 + r() * 0.03);
    const y0 = h * (0.08 + r() * 0.3);
    for (let i = 0; i < n; i++) ctx.fillRect(w * (0.35 + r() * 0.15), y0 + i * bh2 * 2.1, w * (0.4 + r() * 0.3), bh2);
  } else if (shape === 'half') {
    ctx.beginPath();
    const cx = w * (0.5 + r() * 0.4);
    ctx.arc(cx, h, min * (0.4 + r() * 0.15), Math.PI, 0);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(w, 0); ctx.lineTo(w, h * (0.5 + r() * 0.4)); ctx.lineTo(w * (0.35 + r() * 0.25), 0);
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 3. giant cropped initial: halftoned in inkB + solid misregistered in inkA
  const letter = p.name.replace(/[^A-Za-z0-9]/g, '').charAt(0).toUpperCase() || 'G';
  const fs = h * (opts.compact ? 1.25 : 1.15);
  const lx = w * (-0.06 + r() * 0.12);
  const ly = h * (1.02 + r() * 0.1);
  const font = `800 ${fs}px "Bricolage Grotesque Variable", "Arial Narrow", sans-serif`;
  const off = Math.max(2, min * 0.012);

  scratch ??= document.createElement('canvas');
  scratch.width = bw; scratch.height = bh;
  const sc = scratch.getContext('2d');
  if (sc) {
    sc.setTransform(dpr, 0, 0, dpr, 0, 0);
    sc.clearRect(0, 0, w, h);
    sc.globalCompositeOperation = 'source-over';
    halftone(sc, w, h, step * 0.8, 45, () => 0.75, inkB);
    sc.globalCompositeOperation = 'destination-in';
    sc.font = font; sc.textBaseline = 'alphabetic'; sc.fillStyle = '#000';
    sc.fillText(letter, lx, ly);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(scratch, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  ctx.font = font; ctx.textBaseline = 'alphabetic';
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = inkA;
  ctx.fillText(letter, lx + off * 3, ly - off * 2);
  ctx.globalAlpha = 1;

  // 4. scanlines
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(20,18,16,0.07)';
  for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);

  // 5. print furniture: grid, registration marks, labels
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.18;
  const g = Math.round(min / 6);
  ctx.beginPath();
  for (let x = g; x < w; x += g) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); }
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1.25;
  const m = Math.max(10, min * 0.045);
  regMark(ctx, m * 1.6, m * 1.6, m * 0.7);
  regMark(ctx, w - m * 1.6, h - m * 1.6, m * 0.7);

  if (!opts.compact) {
    const fsz = Math.max(10, Math.round(min * 0.026));
    ctx.font = `600 ${fsz}px "JetBrains Mono Variable", ui-monospace, monospace`;
    ctx.fillStyle = INK;
    ctx.textBaseline = 'top';
    const no = String(opts.index + 1).padStart(2, '0');
    ctx.fillText(`NO.${no} / ${p.slug.toUpperCase()} / ${p.year}`, m * 3, m * 1.6 - fsz / 2);
    // colour swatches (like a riso test strip)
    const sw = fsz * 1.4;
    const sx = w - m * 3 - sw * 3;
    const sy = h - m * 1.6 - sw / 2;
    ctx.fillStyle = inkA; ctx.fillRect(sx, sy, sw, sw);
    ctx.fillStyle = inkB; ctx.fillRect(sx + sw, sy, sw, sw);
    ctx.fillStyle = INK; ctx.fillRect(sx + sw * 2, sy, sw, sw);
  }
  ctx.globalCompositeOperation = 'source-over';
}

/** Keep a canvas drawn at its current size; returns a disconnect function. */
const hasIdle = typeof window.requestIdleCallback === 'function';
const requestIdle = (cb: () => void): number =>
  hasIdle ? window.requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 300);
const cancelIdle = (id: number) => { if (hasIdle) window.cancelIdleCallback(id); else clearTimeout(id); };

export function mountCover(canvas: HTMLCanvasElement, p: Project, opts: CoverOpts): () => void {
  let last = '';
  let raf = 0;
  // Covers are drawn lazily, the first time they come near the viewport: keeps boot off the main thread.
  let active = typeof IntersectionObserver === 'undefined';
  const paint = () => {
    raf = 0;
    if (!active) return;
    const key = `${canvas.clientWidth}x${canvas.clientHeight}@${window.devicePixelRatio}`;
    if (key === last || canvas.clientWidth === 0) return;
    last = key;
    drawCover(canvas, p, opts);
  };
  const ro = new ResizeObserver(() => { if (!raf) raf = requestAnimationFrame(paint); });
  ro.observe(canvas);
  let io: IntersectionObserver | null = null;
  let idle = 0;
  const activate = () => {
    if (active) return;
    active = true;
    io?.disconnect();
    if (idle) cancelIdle(idle);
    paint();
  };
  if (active) paint();
  else {
    io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) activate(); }, { rootMargin: '100% 100%' });
    io.observe(canvas);
    // Fallback for covers clipped by a scroller/pin (the observer can't see past those clips): paint when idle.
    idle = requestIdle(activate);
  }
  return () => { ro.disconnect(); io?.disconnect(); if (idle) cancelIdle(idle); if (raf) cancelAnimationFrame(raf); };
}
