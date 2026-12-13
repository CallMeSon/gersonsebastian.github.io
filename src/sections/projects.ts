import type { Section } from './types';
import { projects as data, type Project } from '../data';
import { gsap, ScrollTrigger, getLenis, prefersReducedMotion, isTouch } from '../lib/motion';
import { mountCover, drawCover } from './projects-art';
import './projects.css';

const featured = data.filter((p) => p.featured);
const archive = data.filter((p) => !p.featured);
const pad = (n: number) => String(n).padStart(2, '0');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bySlug = new Map(data.map((p) => [p.slug, p] as const));

const ext = 'target="_blank" rel="noopener noreferrer" data-cursor="OPEN"';

function links(p: Project, cls: string, short = false) {
  const src = `<a class="${cls}" href="${esc(p.repo)}" ${ext} >${short ? 'Src' : 'Source'}<span class="sr-only"> code of ${esc(p.name)} on GitHub (opens in new tab)</span> <span aria-hidden="true">↗</span></a>`;
  const live = p.live
    ? `<a class="${cls} ${cls}--live" href="${esc(p.live)}" ${ext} >Live<span class="sr-only"> site of ${esc(p.name)} (opens in new tab)</span> <span aria-hidden="true">↗</span></a>`
    : '';
  return src + live;
}

function panel(p: Project, i: number) {
  const no = pad(i + 1);
  return `
  <li class="pj-panel" data-slug="${p.slug}" style="--pj-hue:${p.hue}">
    <article class="pj-page" aria-labelledby="pj-t-${p.slug}">
      <header class="pj-strip mono" aria-hidden="true">
        <span>The Gerson Times · Front page</span>
        <span>No. ${no} of ${pad(featured.length)}</span>
        <span class="pj-strip-vol">Vol. ${p.year}</span>
      </header>
      <div class="pj-page-grid">
        <div class="pj-copy">
          <p class="pj-issue"><span class="sr-only">Issue number ${no}</span>
            <span class="pj-issue-no mono" aria-hidden="true">No.</span>
            <span class="pj-digits display misreg" aria-hidden="true" data-num="${no}">${no}</span>
            <span class="pj-year stamp" aria-hidden="true">${p.year}</span>
          </p>
          <h3 class="pj-name display" id="pj-t-${p.slug}"><span class="pj-name-in">${esc(p.name)}</span></h3>
          <p class="pj-kicker mono">${esc(p.kicker)} · <span class="sr-only">Year </span>${p.year}</p>
          <p class="pj-blurb"${p.blurbLang ? ` lang="${p.blurbLang}"` : ''}>${esc(p.blurb)}</p>
          <ul class="pj-highlights">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
          <ul class="pj-tech" aria-label="Built with">${p.tech.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          <div class="pj-links">${links(p, 'btn pj-btn')}</div>
        </div>
        <div class="pj-art" aria-hidden="true">
          <div class="pj-art-frame">
            <div class="pj-art-inner"><canvas class="pj-canvas" data-slug="${p.slug}" data-index="${i}"></canvas></div>
          </div>
          <p class="pj-caption mono">Fig. ${no} · Cover printed from seed “${p.slug}” · 2 inks</p>
        </div>
      </div>
    </article>
  </li>`;
}

function row(p: Project, i: number) {
  const no = pad(featured.length + i + 1);
  return `
  <li class="pj-row" data-slug="${p.slug}">
    <span class="pj-row-rule" aria-hidden="true"></span>
    <div class="pj-row-main">
      <span class="pj-row-no mono"><span class="sr-only">Number </span>${no}</span>
      <h4 class="pj-row-name">
        <button class="pj-row-btn" type="button" aria-expanded="true" aria-controls="pj-d-${p.slug}" id="pj-b-${p.slug}">
          <span class="pj-row-title display">${esc(p.name)}</span>
          <span class="pj-row-plus" aria-hidden="true"></span>
        </button>
      </h4>
      <span class="pj-row-kicker serif">${esc(p.kicker)}</span>
      <span class="pj-row-tech mono">${p.tech.map(esc).join(' · ')}</span>
      <span class="pj-row-year mono"><span class="sr-only">Year </span>${p.year}</span>
      <span class="pj-row-links">${links(p, 'pj-mini', true)}</span>
    </div>
    <div class="pj-row-detail" id="pj-d-${p.slug}" role="region" aria-labelledby="pj-b-${p.slug}">
      <div class="pj-row-detail-in">
        <div class="pj-row-thumb" aria-hidden="true"><canvas class="pj-canvas--thumb" data-slug="${p.slug}" data-index="${featured.length + i}"></canvas></div>
        <div class="pj-row-text">
          <p class="pj-row-blurb"${p.blurbLang ? ` lang="${p.blurbLang}"` : ''}>${esc(p.blurb)}</p>
          <ul class="pj-highlights pj-highlights--sm">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
          <div class="pj-links">${links(p, 'btn pj-btn')}</div>
        </div>
      </div>
    </div>
  </li>`;
}

/** Odometer: replace "01" with rolling digit columns (keeps final glyph if JS animation never runs). */
function buildRoller(el: HTMLElement): HTMLElement[] {
  const num = el.dataset.num ?? el.textContent ?? '';
  el.textContent = '';
  const cols: HTMLElement[] = [];
  for (const ch of num) {
    const d = document.createElement('span');
    d.className = 'pj-digit';
    const col = document.createElement('span');
    col.className = 'pj-digit-col';
    const target = Number(ch);
    const seq = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, target];
    col.innerHTML = seq.map((n) => `<span>${n}</span>`).join('');
    d.appendChild(col);
    el.appendChild(d);
    // Rest state = final digit, so nothing reads "00" if the roll never plays (reduced motion, errors).
    gsap.set(col, { yPercent: -(10 / 11) * 100 });
    cols.push(col);
  }
  return cols;
}

function introTimeline(panel: HTMLElement, cols: HTMLElement[]) {
  const q = gsap.utils.selector(panel);
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } });
  tl.fromTo(cols, { yPercent: 0 }, { yPercent: -(10 / 11) * 100, duration: 1.4, ease: 'expo.out', stagger: 0.12 }, 0)
    .from(q('.pj-name-in'), { yPercent: 105, duration: 1, ease: 'expo.out' }, 0.1)
    .from(q('.pj-year'), { scale: 2.4, opacity: 0, rotate: -24, duration: 0.6, ease: 'stamp' }, 0.45)
    .from(q('.pj-kicker, .pj-blurb'), { y: 24, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.25)
    .from(q('.pj-highlights li'), { x: -24, opacity: 0, duration: 0.6, stagger: 0.07 }, 0.4)
    .from(q('.pj-tech li'), { y: 14, opacity: 0, duration: 0.45, stagger: 0.04, ease: 'back.out(2)' }, 0.5)
    .from(q('.pj-links > *'), { y: 18, opacity: 0, duration: 0.5, stagger: 0.08 }, 0.6)
    .fromTo(q('.pj-art-frame'), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'expo.inOut' }, 0)
    .from(q('.pj-caption'), { opacity: 0, duration: 0.5 }, 0.8);
  return tl;
}

export const projects: Section = {
  render: () => `
  <section id="work" class="section pj" aria-labelledby="pj-title">
    <div class="wrap">
      <header class="section-head pj-head">
        <p class="kicker mono">§ 04 · <span lang="id">Karya</span></p>
        <div class="pj-head-row">
          <h2 class="section-title display pj-title" id="pj-title">
            <span class="pj-title-a">The Work</span>
            <span class="pj-title-b serif">Hot off the press</span>
          </h2>
          <p class="pj-count mono"><span class="pj-count-n">${pad(data.length)}</span> stories filed<br><span class="pj-count-sub">${pad(featured.length)} front pages · ${pad(archive.length)} classifieds</span></p>
        </div>
      </header>
    </div>

    <div class="pj-featured">
      <h3 class="sr-only">Front-page stories</h3>
      <div class="pj-progress mono" aria-hidden="true">
        <span class="pj-progress-n"><span class="pj-progress-cur">01</span> / ${pad(featured.length)}</span>
        <span class="pj-progress-bar"><span class="pj-progress-fill"></span></span>
        <span class="pj-progress-hint">Scroll to turn the page →</span>
      </div>
      <ol class="pj-track" style="--pj-n:${featured.length}">${featured.map(panel).join('')}</ol>
    </div>

    <div class="wrap pj-archive">
      <div class="pj-archive-head">
        <h3 class="pj-archive-title display">Classifieds</h3>
        <p class="pj-archive-deck serif">Smaller stories, same ink. ${archive.length} more projects from the archive, small print included.</p>
      </div>
      <div class="pj-cols mono" aria-hidden="true">
        <span>No.</span><span>Name</span><span>Kicker</span><span>Tech</span><span>Year</span><span>Links</span>
      </div>
      <ol class="pj-rows">${archive.map(row).join('')}</ol>
    </div>

    <div class="pj-preview" aria-hidden="true">
      <canvas class="pj-preview-canvas"></canvas>
      <div class="pj-preview-body">
        <p class="pj-preview-name display"></p>
        <p class="pj-preview-blurb"></p>
      </div>
    </div>
  </section>`,

  enhance(root) {
    const section = root.querySelector<HTMLElement>('#work');
    if (!section) return;
    const featuredEl = section.querySelector<HTMLElement>('.pj-featured')!;
    const track = section.querySelector<HTMLElement>('.pj-track')!;
    const panels = gsap.utils.toArray<HTMLElement>(section.querySelectorAll('.pj-panel'));

    // Cover art: draw now, redraw on resize.
    section.querySelectorAll<HTMLCanvasElement>('.pj-canvas').forEach((c) => {
      const p = bySlug.get(c.dataset.slug ?? '');
      if (p) mountCover(c, p, { index: Number(c.dataset.index) });
    });

    // Odometer digits (static fallback stays if this throws).
    const rollers = panels.map((pn) => {
      const el = pn.querySelector<HTMLElement>('.pj-digits');
      return el ? buildRoller(el) : [];
    });

    setupArchive(section);

    const progCur = section.querySelector<HTMLElement>('.pj-progress-cur');
    const progFill = section.querySelector<HTMLElement>('.pj-progress-fill');

    const mm = gsap.matchMedia();
    mm.add(
      {
        desk: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
        mobile: '(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (ctx) => {
        const { desk, reduce } = ctx.conditions as Record<string, boolean>;
        if (reduce) return;

        // head reveal
        gsap.from(section.querySelectorAll('.pj-title-a, .pj-title-b, .pj-count'), {
          yPercent: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.1,
          scrollTrigger: { trigger: section, start: 'top 75%', once: true },
        });

        const intros = panels.map((pn, i) => introTimeline(pn, rollers[i]));

        if (!desk) {
          panels.forEach((pn, i) => {
            ScrollTrigger.create({ trigger: pn, start: 'top 78%', once: true, onEnter: () => intros[i].play() });
          });
          return;
        }

        section.classList.add('pj--pinned');
        const n = panels.length;
        const dist = () => Math.max(0, track.scrollWidth - featuredEl.clientWidth);
        let lastIdx = -1;
        const setProgress = (p: number) => {
          const idx = Math.min(n - 1, Math.round(p * (n - 1)));
          if (idx !== lastIdx && progCur) { progCur.textContent = pad(idx + 1); lastIdx = idx; }
          if (progFill) gsap.set(progFill, { scaleX: (idx + 1) / n });
        };
        setProgress(0);

        const slide = gsap.to(track, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: {
            trigger: featuredEl,
            pin: true,
            start: 'top top',
            end: () => '+=' + dist(),
            scrub: 0.7,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            // Transform pinning avoids the fixed<->static switch that browsers report as huge layout
            // shifts (CLS). Lenis drives the scroll in the same frame, so it stays jitter-free; touch
            // devices scroll natively on the compositor, so they keep the default fixed pin.
            pinType: isTouch ? 'fixed' : 'transform',
            onUpdate: (self) => setProgress(self.progress),
          },
        });

        // First page prints as the pin arrives; the rest as they slide in.
        ScrollTrigger.create({ trigger: featuredEl, start: 'top 65%', once: true, onEnter: () => intros[0].play() });
        panels.forEach((pn, i) => {
          const inner = pn.querySelector('.pj-art-inner');
          if (inner) {
            gsap.fromTo(inner, { xPercent: -7 }, {
              xPercent: 7, ease: 'none',
              scrollTrigger: { trigger: pn, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
            });
          }
          const big = pn.querySelector('.pj-digits');
          if (big && i > 0) {
            gsap.fromTo(big, { x: 120 }, {
              x: 0, ease: 'none',
              scrollTrigger: { trigger: pn, containerAnimation: slide, start: 'left right', end: 'left left', scrub: true },
            });
          }
          if (i > 0) {
            ScrollTrigger.create({
              trigger: pn, containerAnimation: slide, start: 'left 60%', once: true,
              onEnter: () => intros[i].play(),
            });
          }
        });

        // Keyboard: focusing a link inside an off-screen page scrolls the page into view.
        const onFocus = (e: FocusEvent) => {
          const pn = (e.target as Element).closest<HTMLElement>('.pj-panel');
          const st = slide.scrollTrigger;
          if (!pn || !st) return;
          featuredEl.scrollLeft = 0;
          const d = dist() || 1;
          const y = st.start + Math.min(1, pn.offsetLeft / d) * (st.end - st.start);
          intros[panels.indexOf(pn)]?.progress(1);
          const lenis = getLenis();
          if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
          else window.scrollTo(0, y);
        };
        featuredEl.addEventListener('focusin', onFocus);

        return () => {
          featuredEl.removeEventListener('focusin', onFocus);
          section.classList.remove('pj--pinned');
          gsap.set(track, { clearProps: 'transform' });
        };
      },
    );
  },
};

function setupArchive(section: HTMLElement) {
  const rows = Array.from(section.querySelectorAll<HTMLElement>('.pj-row'));
  const thumbsMounted = new WeakSet<HTMLCanvasElement>();
  // Rows below the pin change height: re-measure triggers further down the page (debounced).
  let rt = 0;
  const refresh = () => { clearTimeout(rt); rt = window.setTimeout(() => ScrollTrigger.refresh(), 60); };

  // Collapsible rows (content visible by default in HTML; JS collapses them).
  rows.forEach((rowEl) => {
    const btn = rowEl.querySelector<HTMLButtonElement>('.pj-row-btn');
    const detail = rowEl.querySelector<HTMLElement>('.pj-row-detail');
    if (!btn || !detail) return;
    btn.setAttribute('aria-expanded', 'false');
    detail.hidden = true;
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      rowEl.classList.toggle('is-open', open);
      gsap.killTweensOf(detail);
      if (open) {
        detail.hidden = false;
        const c = detail.querySelector<HTMLCanvasElement>('canvas');
        const p = bySlug.get(rowEl.dataset.slug ?? '');
        if (c && p && !thumbsMounted.has(c)) { thumbsMounted.add(c); mountCover(c, p, { index: Number(c.dataset.index), compact: true }); }
        if (!prefersReducedMotion) {
          gsap.fromTo(detail, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.55, ease: 'expo.out', clearProps: 'height,opacity,overflow', onStart: () => { detail.style.overflow = 'hidden'; }, onComplete: refresh });
        } else refresh();
      } else if (prefersReducedMotion) {
        detail.hidden = true;
        refresh();
      } else {
        detail.style.overflow = 'hidden';
        gsap.to(detail, { height: 0, opacity: 0, duration: 0.35, ease: 'power3.in', onComplete: () => { detail.hidden = true; gsap.set(detail, { clearProps: 'height,opacity,overflow' }); refresh(); } });
      }
    });
  });

  // Typeset reveal.
  if (!prefersReducedMotion) {
    rows.forEach((r) => {
      gsap.set(r.querySelector('.pj-row-rule'), { scaleX: 0, transformOrigin: 'left center' });
      gsap.set(r.querySelectorAll('.pj-row-main > *'), { yPercent: 80, opacity: 0 });
    });
    ScrollTrigger.batch(rows, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => {
        batch.forEach((r, i) => {
          const el = r as HTMLElement;
          gsap.to(el.querySelector('.pj-row-rule'), { scaleX: 1, duration: 0.9, ease: 'expo.inOut', delay: i * 0.09 });
          gsap.to(el.querySelectorAll('.pj-row-main > *'), { yPercent: 0, opacity: 1, duration: 0.7, ease: 'power4.out', stagger: 0.045, delay: 0.15 + i * 0.09 });
        });
      },
    });
    gsap.from(section.querySelectorAll('.pj-archive-title, .pj-archive-deck, .pj-cols'), {
      y: 30, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08,
      scrollTrigger: { trigger: section.querySelector('.pj-archive'), start: 'top 85%', once: true },
    });
  }

  // Floating preview card for fine pointers.
  const card = section.querySelector<HTMLElement>('.pj-preview');
  const canvas = section.querySelector<HTMLCanvasElement>('.pj-preview-canvas');
  const nameEl = section.querySelector<HTMLElement>('.pj-preview-name');
  const blurbEl = section.querySelector<HTMLElement>('.pj-preview-blurb');
  if (!card || !canvas || !nameEl || !blurbEl) return;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const xTo = gsap.quickTo(card, 'x', { duration: prefersReducedMotion ? 0 : 0.45, ease: 'power3.out' });
  const yTo = gsap.quickTo(card, 'y', { duration: prefersReducedMotion ? 0 : 0.45, ease: 'power3.out' });
  let current = '';
  let visible = false;

  const place = (e: PointerEvent, instant = false) => {
    const cw = card.offsetWidth, ch = card.offsetHeight;
    let x = e.clientX + 28, y = e.clientY - ch / 2;
    if (x + cw > window.innerWidth - 12) x = e.clientX - cw - 28;
    y = Math.max(12, Math.min(window.innerHeight - ch - 12, y));
    if (instant) { xTo(x, x); yTo(y, y); } else { xTo(x); yTo(y); }
  };
  const show = (rowEl: HTMLElement, e: PointerEvent) => {
    const p = bySlug.get(rowEl.dataset.slug ?? '');
    if (!p) return;
    if (current !== p.slug) {
      current = p.slug;
      nameEl.textContent = p.name;
      blurbEl.textContent = p.blurb;
      if (p.blurbLang) blurbEl.lang = p.blurbLang; else blurbEl.removeAttribute('lang');
      card.style.setProperty('--pj-hue', String(p.hue));
      drawCover(canvas, p, { index: data.indexOf(p), compact: true });
      if (visible && !prefersReducedMotion) gsap.fromTo(canvas, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.45, ease: 'expo.out' });
    }
    if (!visible) {
      visible = true;
      place(e, true);
      gsap.killTweensOf(card, 'opacity,scale,rotate');
      if (prefersReducedMotion) gsap.set(card, { autoAlpha: 1 });
      else gsap.fromTo(card, { autoAlpha: 0, scale: 0.7, rotate: -8 }, { autoAlpha: 1, scale: 1, rotate: -2, duration: 0.5, ease: 'stamp' });
    }
  };
  const hide = () => {
    if (!visible) return;
    visible = false;
    if (prefersReducedMotion) gsap.set(card, { autoAlpha: 0 });
    else gsap.to(card, { autoAlpha: 0, scale: 0.85, duration: 0.2, ease: 'power2.in' });
  };

  rows.forEach((rowEl) => {
    const main = rowEl.querySelector<HTMLElement>('.pj-row-main');
    if (!main) return;
    main.addEventListener('pointerenter', (e) => { if (fine.matches && e.pointerType === 'mouse') show(rowEl, e); });
    main.addEventListener('pointermove', (e) => {
      if (!fine.matches || e.pointerType !== 'mouse') return;
      if (visible) place(e); else show(rowEl, e);
    });
    main.addEventListener('pointerleave', hide);
  });
  window.addEventListener('scroll', () => { if (visible) hide(); }, { passive: true });
}
