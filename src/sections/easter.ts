import { gsap, prefersReducedMotion } from '../lib/motion';

const WORD = 'kopi';
const KEY = 'gerson:kopi-count';
const CUPS = 24;

let rainActive = false;
let sessionCount = 0;

function bumpCount(): number {
  let n = 1;
  try {
    const prev = parseInt(localStorage.getItem(KEY) ?? '0', 10);
    n = (Number.isFinite(prev) ? prev : 0) + 1;
    localStorage.setItem(KEY, String(n));
  } catch {
    // storage blocked (private mode etc.): count this session only
    n = ++sessionCount;
  }
  return n;
}

function rain() {
  if (prefersReducedMotion || rainActive) return;
  rainActive = true;
  const layer = document.createElement('div');
  layer.className = 'ee-rain';
  layer.setAttribute('aria-hidden', 'true');
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const tl = gsap.timeline({
    onComplete: () => { layer.remove(); rainActive = false; },
  });
  for (let i = 0; i < CUPS; i++) {
    const img = document.createElement('img');
    img.src = 'img/coffee.webp';
    img.alt = '';
    img.decoding = 'async';
    const size = gsap.utils.random(56, 128, 1);
    img.width = size; img.height = size;
    img.className = 'ee-cup';
    layer.appendChild(img);
    const x0 = gsap.utils.random(-40, vw - 40);
    const drift = gsap.utils.random(-120, 120);
    const dur = gsap.utils.random(1.1, 2.0);
    const delay = gsap.utils.random(0, 0.7);
    gsap.set(img, { x: x0, y: -size - 40, rotation: gsap.utils.random(-60, 60) });
    // gravity fall + sideways drift + tumble
    tl.to(img, { y: vh + 60, duration: dur, ease: 'power2.in' }, delay)
      .to(img, { x: x0 + drift, duration: dur, ease: 'sine.out' }, delay)
      .to(img, { rotation: `+=${gsap.utils.random(-540, 540)}`, duration: dur, ease: 'none' }, delay);
  }
  document.body.appendChild(layer);
}

/** Wire up the "kopi" easter egg. Returns a trigger function (used by the footer hint button). */
export function initEaster(toast: (msg: string) => void): () => void {
  const fire = () => {
    const n = bumpCount();
    rain();
    toast(`☕ +1 kopi. Total: ${n}`);
  };
  let buffer = '';
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]'))) return;
    if (e.key.length !== 1) return;
    buffer = (buffer + e.key.toLowerCase()).slice(-WORD.length);
    if (buffer === WORD) { buffer = ''; fire(); }
  });
  return fire;
}
