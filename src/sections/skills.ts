import type { Section } from './types';
import { disciplines, stack } from '../data';
import { gsap, ScrollTrigger, prefersReducedMotion, isTouch, splitChars } from '../lib/motion';
import './skills.css';

/* ------------------------------------------------------------------ */
/* Static content helpers                                              */
/* ------------------------------------------------------------------ */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Deterministic pseudo-random so render() output is stable. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** A jagged torn-paper edge. Filled region is the bottom of the viewBox. */
function tearPath(seed: number, w = 1440, h = 44): string {
  const r = rng(seed);
  let d = `M0 ${h} L0 ${(h * 0.55).toFixed(1)}`;
  let x = 0;
  while (x < w) {
    x = Math.min(w, x + 8 + r() * 26);
    const y = h * 0.12 + r() * h * 0.72;
    d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d} L${w} ${h} Z`;
}

const tearSvg = (cls: string, seed: number) => `
  <svg class="sk-tear ${cls}" viewBox="0 0 1440 44" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path class="sk-tear-misreg" d="${tearPath(seed)}" />
    <path class="sk-tear-ink" d="${tearPath(seed)}" />
  </svg>`;

const panelMeta: Record<string, { alt: string; sfx: string; mod: string }> = {
  ux: {
    alt: 'A 3D purple wireframe page with an image block, text lines and a text tool, symbolising interface design',
    sfx: 'WUSH!',
    mod: 'a',
  },
  eng: {
    alt: 'A 3D blue browser window showing a code bracket symbol, symbolising front-end engineering',
    sfx: 'TAK-TIK-TUK!',
    mod: 'b',
  },
  solve: {
    alt: 'A 3D orange head silhouette with a glowing light bulb and a pointing hand, symbolising problem solving',
    sfx: 'TING!',
    mod: 'c',
  },
};

const panel = (d: (typeof disciplines)[number], i: number) => {
  const m = panelMeta[d.id];
  const n = String(i + 1).padStart(2, '0');
  return `
  <article class="sk-panel sk-panel--${m.mod}" aria-labelledby="sk-p-${d.id}">
    <div class="sk-frame">
      <div class="sk-in">
        <div class="sk-tone" aria-hidden="true"></div>
        <div class="sk-speed" aria-hidden="true"></div>
        <span class="sk-sfx" aria-hidden="true">${m.sfx}</span>
        <figure class="sk-fig">
          <img src="${d.img}" alt="${esc(m.alt)}" width="360" height="360" loading="lazy" decoding="async" />
        </figure>
        <div class="sk-cap">
          <span class="sk-cap-no mono">Panel ${n}</span>
          <h3 class="sk-cap-title" id="sk-p-${d.id}">${esc(d.title)}</h3>
        </div>
        <p class="sk-bubble" lang="id">${esc(d.desc)}</p>
        <ul class="sk-chips" aria-label="Tools for ${esc(d.title)}">
          ${d.tools.map((t) => `<li class="sk-chip mono">${esc(t)}</li>`).join('')}
        </ul>
        <div class="sk-glare" aria-hidden="true"></div>
      </div>
    </div>
  </article>`;
};

/* Marquee rows: three rows built from the stack groups. */
const rowsData: string[][] = [
  [...stack.Frontend],
  [...stack.Backend, ...stack['Ops & AI']],
  [...stack['Desktop & Mobile'], ...stack.Design],
];

const marqueeRow = (items: string[], r: number) => {
  const set = items
    .map(
      (t, i) =>
        `<span class="sk-word ${(i + r) % 2 ? 'sk-word--outline' : 'sk-word--fill'}">${esc(t)}</span><span class="sk-star sk-star--${(i + r) % 2 ? 'blue' : 'red'}">✱</span>`,
    )
    .join('');
  const sets = [0, 1, 2].map(() => `<div class="sk-set">${set}</div>`).join('');
  return `<div class="sk-row" data-dir="${r % 2 ? 1 : -1}"><div class="sk-track">${sets}</div></div>`;
};

const symbol = (t: string) => t.replace(/[^a-z0-9]/gi, '').slice(0, 4).toUpperCase();

const indexCol = ([cat, items]: [string, readonly string[]]) => `
  <div class="sk-idx-col">
    <dt class="sk-idx-cat mono"><span>${esc(cat)}</span><span class="sk-idx-count" aria-hidden="true">${String(items.length).padStart(2, '0')}</span></dt>
    <dd class="sk-idx-dd">
      <ul class="sk-idx-list">
        ${items
          .map(
            (t) => `<li class="sk-idx-row"><span class="sk-idx-tick" aria-hidden="true">▲</span><span class="sk-idx-name">${esc(t)}</span><span class="sk-idx-lead" aria-hidden="true"></span><span class="sk-idx-sym mono" aria-hidden="true">${symbol(t)}</span></li>`,
          )
          .join('')}
      </ul>
    </dd>
  </div>`;

const totalTools = Object.values(stack).reduce((n, g) => n + g.length, 0);

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export const skills: Section = {
  render: () => `
<section id="skills" class="section section--night sk" aria-labelledby="sk-title">
  <div class="sk-ink" aria-hidden="true"></div>
  ${tearSvg('sk-tear--top', 7)}
  ${tearSvg('sk-tear--bottom', 23)}

  <div class="sk-body">
    <div class="wrap">
      <header class="section-head sk-head">
        <p class="kicker mono">§ 03 · <span lang="id">Keahlian</span></p>
        <h2 id="sk-title" class="section-title sk-title">
          <span class="sk-title-main misreg">What He Does</span>
          <span class="sk-title-aside serif">(Besides Coffee)</span>
        </h2>
        <div class="sk-deck">
          <p class="serif sk-deck-text">Three disciplines, drawn as panels. Every tool in tonight's index appears in at least one of his public repos.</p>
          <span class="stamp sk-stamp" aria-hidden="true">Night Edition</span>
        </div>
      </header>

      <div class="sk-manga">
        ${disciplines.map(panel).join('')}
      </div>
    </div>

    <div class="sk-stack">
      <div class="wrap">
        <p class="sk-sub mono"><span>§ 03-B · The Stack</span><span class="sk-sub-end"><span class="sk-sub-r">Late City Final</span><button type="button" class="sk-pause mono" hidden>Pause<span class="sr-only"> the moving tool names</span></button></span></p>
      </div>
      <div class="sk-marquee" aria-hidden="true">
        ${rowsData.map(marqueeRow).join('')}
      </div>

      <div class="wrap">
        <div class="sk-idx">
          <div class="sk-idx-head">
            <h3 class="sk-idx-title" id="sk-idx-title">Index of Tools</h3>
            <p class="sk-idx-meta mono">${totalTools} listings · ${Object.keys(stack).length} sectors · all trading up</p>
          </div>
          <dl class="sk-idx-grid" aria-labelledby="sk-idx-title">
            ${(Object.entries(stack) as [string, readonly string[]][]).map(indexCol).join('')}
          </dl>
          <p class="sk-idx-foot mono">Source: public repositories of github.com/CallMeSon. Not financial advice.</p>
        </div>
      </div>
    </div>
  </div>
</section>`,

  enhance(root) {
    const section = root.querySelector<HTMLElement>('#skills');
    if (!section) return;
    if (prefersReducedMotion) return; // final state is the static render

    initFlood(section);
    initHead(section);
    initPanels(section);
    initMarquee(section);
    initIndex(section);
  },
};

/* ------------------------------------------------------------------ */
/* Ink flood: a drippy clip-path front pours down the section          */
/* ------------------------------------------------------------------ */

function initFlood(section: HTMLElement) {
  const ink = section.querySelector<HTMLElement>('.sk-ink');
  if (!ink) return;
  const N = 28;
  const r = rng(41);
  // drip depth per point: smooth waves + a few long drips
  const drip = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    let d = 0.35 + 0.25 * Math.sin(t * 17.3) + 0.15 * Math.sin(t * 41.1 + 1.3);
    if (r() > 0.8) d -= 0.45; // long drip
    return Math.min(1, Math.max(0, d));
  });

  section.classList.add('sk--flood');

  const apply = (p: number) => {
    if (p >= 0.999) {
      ink.style.clipPath = 'none';
      return;
    }
    const V = window.innerHeight;
    const reach = p * (V * 1.25);
    const pts: string[] = ['0 0', '100% 0'];
    for (let i = N; i >= 0; i--) {
      const y = Math.max(0, reach - drip[i] * V * 0.35 * (1 - p * 0.5));
      pts.push(`${((i / N) * 100).toFixed(2)}% ${y.toFixed(1)}px`);
    }
    ink.style.clipPath = `polygon(${pts.join(',')})`;
  };
  apply(0);

  ScrollTrigger.create({
    trigger: section,
    start: 'top 92%',
    end: 'top 15%',
    onUpdate: (self) => apply(self.progress),
    onRefresh: (self) => apply(self.progress),
  });
}

/* ------------------------------------------------------------------ */
/* Head: title letters stamp in                                        */
/* ------------------------------------------------------------------ */

function initHead(section: HTMLElement) {
  const main = section.querySelector<HTMLElement>('.sk-title-main');
  const aside = section.querySelector<HTMLElement>('.sk-title-aside');
  const stamp = section.querySelector<HTMLElement>('.sk-stamp');
  if (!main) return;
  const chars = splitChars(main);
  const tl = gsap.timeline({ scrollTrigger: { trigger: main, start: 'top 85%', once: true } });
  tl.from(chars, {
    yPercent: -60,
    rotation: () => gsap.utils.random(-18, 18),
    scale: 1.6,
    opacity: 0,
    duration: 0.7,
    ease: 'stamp',
    stagger: 0.035,
  });
  if (aside) tl.from(aside, { xPercent: 12, opacity: 0, duration: 0.8, ease: 'expo.out' }, '-=0.45');
  if (stamp) tl.from(stamp, { scale: 2.4, rotation: -30, opacity: 0, duration: 0.6, ease: 'stamp' }, '-=0.5');
}

/* ------------------------------------------------------------------ */
/* Manga panels: slam in, then pointer tilt + glare                    */
/* ------------------------------------------------------------------ */

function initPanels(section: HTMLElement) {
  const manga = section.querySelector<HTMLElement>('.sk-manga');
  const panels = gsap.utils.toArray<HTMLElement>('.sk-panel', section);
  if (!manga || !panels.length) return;

  gsap.set(panels, { transformPerspective: 1100 });
  const rots = [-6, 5, -3];
  const tl = gsap.timeline({
    scrollTrigger: { trigger: manga, start: 'top 78%', once: true },
    onComplete: () => panels.forEach(enableTilt),
  });
  panels.forEach((p, i) => {
    const at = i * 0.22;
    tl.from(p, { scale: 1.15, rotation: rots[i % rots.length], opacity: 0, duration: 0.75, ease: 'stamp' }, at);
    const sfx = p.querySelector('.sk-sfx');
    if (sfx) tl.from(sfx, { scale: 0, rotation: -25, duration: 0.5, ease: 'back.out(3)' }, at + 0.3);
    const speed = p.querySelector('.sk-speed');
    if (speed) tl.from(speed, { scale: 1.6, opacity: 0, duration: 0.6, ease: 'expo.out' }, at + 0.1);
    // impact shake of the whole page
    tl.fromTo(manga, { x: 0 }, { x: () => gsap.utils.random(-6, 6), duration: 0.05, repeat: 3, yoyo: true, ease: 'none', clearProps: 'x' }, at + 0.32);
  });
}

function enableTilt(panel: HTMLElement) {
  if (isTouch) return;
  const rx = gsap.quickTo(panel, 'rotationX', { duration: 0.5, ease: 'power3.out' });
  const ry = gsap.quickTo(panel, 'rotationY', { duration: 0.5, ease: 'power3.out' });
  let rect: DOMRect | null = null;
  panel.addEventListener('pointerenter', () => {
    rect = panel.getBoundingClientRect();
    panel.classList.add('is-hot');
  });
  panel.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!rect) rect = panel.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    ry((px - 0.5) * 12);
    rx((0.5 - py) * 10);
    panel.style.setProperty('--sk-gx', `${(px * 100).toFixed(1)}%`);
    panel.style.setProperty('--sk-gy', `${(py * 100).toFixed(1)}%`);
  });
  panel.addEventListener('pointerleave', () => {
    rect = null;
    rx(0);
    ry(0);
    panel.classList.remove('is-hot');
  });
}

/* ------------------------------------------------------------------ */
/* Marquee: velocity-reactive rows                                     */
/* ------------------------------------------------------------------ */

function initMarquee(section: HTMLElement) {
  const wrap = section.querySelector<HTMLElement>('.sk-marquee');
  if (!wrap) return;
  const rows = gsap.utils.toArray<HTMLElement>('.sk-row', wrap).map((row) => {
    const track = row.querySelector<HTMLElement>('.sk-track')!;
    const set = row.querySelector<HTMLElement>('.sk-set')!;
    return {
      row,
      set,
      dir: Number(row.dataset.dir) || 1,
      x: 0,
      w: 1,
      setX: gsap.quickSetter(track, 'x', 'px') as (v: number) => void,
      setSkew: gsap.quickSetter(row, 'skewX', 'deg') as (v: number) => void,
    };
  });
  const measure = () => rows.forEach((r) => { r.w = Math.max(1, r.set.offsetWidth); });
  measure();
  rows.forEach((r, i) => { r.x = -r.w * (0.15 + i * 0.27); });

  let active = false;
  let paused = false;
  const toggle = section.querySelector<HTMLButtonElement>('.sk-pause');
  if (toggle) {
    toggle.hidden = false;
    const label = toggle.firstChild as Text;
    toggle.addEventListener('click', () => {
      paused = !paused;
      label.textContent = paused ? 'Play' : 'Pause';
    });
  }
  let vel = 0;
  let boost = 1;
  let skew = 0;
  let sign = 1;

  ScrollTrigger.create({
    trigger: wrap,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => { active = self.isActive; },
    onUpdate: (self) => {
      vel = self.getVelocity();
      sign = self.direction;
    },
    onRefresh: measure,
  });

  gsap.ticker.add((_time, delta) => {
    if (!active || paused) return;
    const dt = Math.min(delta, 64) / 1000;
    vel *= 0.9;
    const targetBoost = 1 + Math.min(Math.abs(vel) / 350, 9);
    boost += (targetBoost - boost) * 0.12;
    const targetSkew = gsap.utils.clamp(-14, 14, -vel / 160);
    skew += (targetSkew - skew) * 0.12;
    const base = Math.max(40, window.innerWidth * 0.035);
    for (const r of rows) {
      r.x += r.dir * sign * base * boost * dt;
      // keep x in (-w, 0]
      r.x = ((r.x % r.w) - r.w) % r.w;
      r.setX(r.x);
      r.setSkew(skew * (r.dir > 0 ? 1 : -1));
    }
  });
}

/* ------------------------------------------------------------------ */
/* Index of tools: rows tick in like a stock board                     */
/* ------------------------------------------------------------------ */

function initIndex(section: HTMLElement) {
  const grid = section.querySelector<HTMLElement>('.sk-idx-grid');
  if (!grid) return;
  const cols = gsap.utils.toArray<HTMLElement>('.sk-idx-col', grid);
  const tl = gsap.timeline({ scrollTrigger: { trigger: grid, start: 'top 85%', once: true } });
  cols.forEach((col, i) => {
    const rows = col.querySelectorAll('.sk-idx-row');
    tl.from(col.querySelector('.sk-idx-cat'), { yPercent: 100, opacity: 0, duration: 0.5, ease: 'power4.out' }, i * 0.08);
    tl.from(rows, { x: -14, opacity: 0, duration: 0.45, ease: 'power4.out', stagger: 0.035 }, i * 0.08 + 0.1);
    tl.from(col.querySelectorAll('.sk-idx-tick'), { yPercent: 80, opacity: 0, duration: 0.3, ease: 'back.out(4)', stagger: 0.035 }, i * 0.08 + 0.3);
  });
}
