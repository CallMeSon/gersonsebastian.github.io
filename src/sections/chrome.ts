import type { Section } from './types';
import { person } from '../data';
import { gsap, ScrollTrigger, prefersReducedMotion, scrollToTarget, getLenis } from '../lib/motion';
import './chrome.css';

/* ------------------------------------------------------------------ *
 * Global chrome: printing-press loader, masthead nav, mobile menu,
 * ink cursor follower. Rendered before <main>.
 * ------------------------------------------------------------------ */

const LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'work', label: 'Work' },
  { id: 'contact', label: 'Contact' },
] as const;

const MENU_BP = '(max-width: 859.98px)';
const TZ = 'Asia/Jakarta';

const timeFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
});
const dateFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, weekday: 'short', day: '2-digit', month: 'short', year: 'numeric',
});
const jakartaTime = () => timeFmt.format(new Date());
const jakartaDate = () => dateFmt.format(new Date()).replace(/,/g, '').toUpperCase();

const LOADER_ENABLED = !prefersReducedMotion;
const SAFETY_MS = 4000;

/* ------------------------------ ready ------------------------------ */

let readyFired = false;
let enhanced = false;
let loaderDone = !LOADER_ENABLED;

function fireReady() {
  if (readyFired) return;
  readyFired = true;
  window.dispatchEvent(new Event('gerson:ready'));
}

/** Ready fires once the loader is gone AND every section's enhance() has attached its listeners. */
function maybeReady() {
  if (!enhanced || !loaderDone) return;
  // Sections are enhanced synchronously after chrome in main.ts: defer one tick so their listeners exist.
  setTimeout(fireReady, 0);
}

/* ------------------------------ render ----------------------------- */

const loaderHTML = () => `
  <div class="ch-loader" id="ch-loader" aria-hidden="true">
    <div class="ch-loader__under"></div>
    <div class="ch-loader__sheet">
      <div class="ch-loader__top">
        <span class="ch-loader__status"><i class="ch-loader__led"></i>Printing edisi no. 001</span>
        <span class="ch-loader__title">The Gerson Times</span>
        <span class="ch-loader__date">Jakarta · ${jakartaDate()}</span>
      </div>
      <div class="ch-loader__press">
        <div class="ch-loader__rollers">
          <span class="ch-loader__roller ch-loader__roller--red"></span>
          <span class="ch-loader__roller ch-loader__roller--blue"></span>
          <span class="ch-loader__roller ch-loader__roller--paper"></span>
        </div>
        <div class="ch-loader__count"><span class="ch-loader__num">000</span><span class="ch-loader__pct">%</span></div>
        <div class="ch-loader__mast"><span class="ch-loader__the">The</span> Gerson Times</div>
      </div>
      <div class="ch-loader__bottom">
        <span>Press run 001/001</span>
        <span class="ch-loader__track"><span class="ch-loader__bar"></span></span>
        <span>Ink: red + blue riso</span>
      </div>
    </div>
  </div>`;

const navHTML = () => `
  <header class="ch-nav" id="ch-nav">
    <div class="ch-nav__inner">
      <a class="ch-brand" href="#top" aria-label="The Gerson Times, back to top">
        <span class="ch-brand__the" aria-hidden="true">The</span><span class="ch-brand__name" aria-hidden="true">Gerson<span class="ch-brand__dot">.</span>Times</span>
      </a>
      <nav class="ch-links" aria-label="Primary">
        <ul class="ch-links__list">
          ${LINKS.map((l, i) => `
            <li><a class="ch-link" href="#${l.id}" data-ch-target="${l.id}">
              <span class="ch-link__num" aria-hidden="true">0${i + 1}</span><span class="ch-link__label">${l.label}</span>
            </a></li>`).join('')}
        </ul>
      </nav>
      <div class="ch-nav__right">
        <p class="ch-clock">
          <i class="ch-clock__led" aria-hidden="true"></i><span class="sr-only">Edition time in Jakarta:</span><span class="ch-clock__tz">WIB</span>
          <time class="ch-clock__time">${jakartaTime()}</time>
        </p>
        <a class="btn btn--red ch-hire" href="#contact" data-ch-target="contact" data-cursor="HIRE">Hire me</a>
        <button class="ch-burger" type="button" aria-expanded="false" aria-controls="ch-menu">
          <span class="ch-burger__lines" aria-hidden="true"><i></i><i></i></span><span class="ch-burger__text">Menu</span>
        </button>
      </div>
    </div>
    <div class="ch-nav__rule" aria-hidden="true"></div>
    <div class="ch-progress" aria-hidden="true"><span class="ch-progress__bar"></span></div>
  </header>`;

const menuHTML = () => `
  <div class="ch-menu" id="ch-menu" role="dialog" aria-modal="true" aria-label="Site menu" hidden>
    <div class="ch-menu__head">
      <span class="ch-menu__kicker"><span lang="id">Edisi no. 001</span> · Sections</span>
      <button class="ch-menu__close" type="button">Close <span aria-hidden="true">✕</span></button>
    </div>
    <nav class="ch-menu__nav" aria-label="Mobile">
      <ol class="ch-menu__list">
        ${LINKS.map((l, i) => `
          <li class="ch-menu__item"><a class="ch-menu__link" href="#${l.id}" data-ch-target="${l.id}">
            <span class="ch-menu__line"><span class="ch-menu__num" aria-hidden="true">0${i + 1}</span><span class="ch-menu__word">${l.label}</span></span>
          </a></li>`).join('')}
      </ol>
    </nav>
    <div class="ch-menu__foot">
      <a class="ch-menu__mail" href="mailto:${person.email}">${person.email}</a>
      <div class="ch-menu__social">
        <a href="${person.links.github}" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
        <a href="${person.links.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
      </div>
      <p class="ch-menu__note">${person.location} · ${person.status}</p>
    </div>
  </div>`;

const cursorHTML = () => `
  <div class="ch-cursor" aria-hidden="true">
    <div class="ch-cursor__ring"></div>
    <span class="ch-cursor__label"></span>
  </div>`;

/* ------------------------------ loader ----------------------------- */

function startLoader() {
  const loader = document.getElementById('ch-loader');
  if (!loader) { loaderDone = true; maybeReady(); return; }

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    gsap.killTweensOf(loader.querySelectorAll('*'));
    loader.remove();
    getLenis()?.start();
    document.documentElement.classList.remove('ch-loading');
    loaderDone = true;
    maybeReady();
  };
  const safety = window.setTimeout(() => { enhanced = true; finish(); }, SAFETY_MS);

  try {
    getLenis()?.stop();
    document.documentElement.classList.add('ch-loading');
    window.scrollTo(0, 0);

    const q = <T extends Element = HTMLElement>(s: string) => loader.querySelector<T & HTMLElement>(s)!;
    const sheet = q('.ch-loader__sheet');
    const under = q('.ch-loader__under');
    const num = q('.ch-loader__num');
    const bar = q('.ch-loader__bar');
    const rollers = loader.querySelectorAll<HTMLElement>('.ch-loader__roller');
    const mast = q('.ch-loader__mast');
    const count = { v: 0 };

    gsap.set(rollers, { scaleX: 0, transformOrigin: 'left center' });
    gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });
    gsap.set(mast, { autoAlpha: 0, scale: 1.25, rotate: -4 });

    const tl = gsap.timeline({
      defaults: { ease: 'power4.out' },
      onComplete: () => { window.clearTimeout(safety); finish(); },
    });
    tl.to(rollers, { scaleX: 1, duration: 0.45, stagger: 0.09, ease: 'expo.inOut' }, 0)
      .to(rollers, { xPercent: 100, duration: 0.4, stagger: 0.07, ease: 'expo.in' }, 0.5)
      .to(count, {
        v: 100, duration: 0.95, ease: 'power2.inOut',
        onUpdate: () => {
          const v = Math.round(count.v);
          num.textContent = String(v).padStart(3, '0');
          bar.style.transform = `scaleX(${count.v / 100})`;
        },
      }, 0.05)
      .to(mast, { autoAlpha: 1, scale: 1, rotate: -2, duration: 0.32, ease: 'stamp' }, 0.82)
      .to(sheet, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.42, ease: 'expo.inOut' }, 1.1)
      .to(under, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.42, ease: 'expo.inOut' }, 1.18);
  } catch (err) {
    console.error(err);
    window.clearTimeout(safety);
    finish();
  }
}

/* -------------------------------- nav ------------------------------ */

function focusSection(el: HTMLElement) {
  if (!el.hasAttribute('tabindex')) { el.setAttribute('tabindex', '-1'); el.setAttribute('data-ch-focus', ''); }
  el.focus({ preventScroll: true });
}

function goTo(id: string) {
  const el = document.getElementById(id);
  if (el) {
    scrollToTarget(el);
    focusSection(el);
  } else if (id === 'top') {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    const main = document.getElementById('main');
    if (main) main.focus({ preventScroll: true });
  }
}

function initNav(menu: { isOpen: () => boolean; close: (restore?: boolean) => void }) {
  const nav = document.getElementById('ch-nav');
  if (!nav) return;
  const bar = nav.querySelector<HTMLElement>('.ch-progress__bar')!;
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.ch-link, .ch-menu__link'));
  const clock = nav.querySelector<HTMLElement>('.ch-clock__time')!;

  // Clock: tick on the second boundary.
  const tick = () => {
    clock.textContent = jakartaTime();
    window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  };
  tick();

  // In-page links (nav, menu, brand, hire).
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || !(a.closest('.ch-nav') || a.closest('.ch-menu'))) return;
    const id = a.getAttribute('href')!.slice(1);
    if (!id) return;
    if (!document.getElementById(id) && id !== 'top') return; // let the browser handle it
    e.preventDefault();
    if (menu.isOpen()) menu.close(false);
    goTo(id);
  });

  // Active section indicator.
  const setActive = (id: string | null) => {
    for (const l of links) {
      if (l.dataset.chTarget === id) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    }
  };
  for (const { id } of LINKS) {
    const el = document.getElementById(id);
    if (!el) continue;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 45%',
      end: 'bottom 45%',
      onToggle: (self) => {
        if (self.isActive) setActive(id);
        else if (links.some((l) => l.dataset.chTarget === id && l.hasAttribute('aria-current'))) setActive(null);
      },
    });
  }

  // Hide on scroll down, reveal on scroll up; progress line.
  let hidden = false;
  const setHidden = (h: boolean) => {
    if (h && (menu.isOpen() || nav.contains(document.activeElement))) h = false;
    if (h === hidden) return;
    hidden = h;
    nav.classList.toggle('ch-nav--hidden', h);
  };
  let lastY = window.scrollY;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      bar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
      const y = self.scroll();
      nav.classList.toggle('ch-nav--scrolled', y > 8);
      if (y < 120) setHidden(false);
      else if (Math.abs(y - lastY) > 4) setHidden(y > lastY);
      lastY = y;
    },
  });
  nav.addEventListener('focusin', () => setHidden(false));
}

/* ---------------------------- mobile menu -------------------------- */

function initMenu() {
  const menu = document.getElementById('ch-menu');
  const btn = document.querySelector<HTMLButtonElement>('.ch-burger');
  const api = { isOpen: () => false, close: (_restore?: boolean) => {} };
  if (!menu || !btn) return api;

  const closeBtn = menu.querySelector<HTMLButtonElement>('.ch-menu__close')!;
  const words = menu.querySelectorAll<HTMLElement>('.ch-menu__line');
  const foot = menu.querySelectorAll<HTMLElement>('.ch-menu__head > *, .ch-menu__foot > *');
  let open = false;
  let tl: gsap.core.Timeline | null = null;

  const focusables = () => Array.from(menu.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));

  const lock = (on: boolean) => {
    const lenis = getLenis();
    if (lenis) { if (on) lenis.stop(); else lenis.start(); }
    document.documentElement.classList.toggle('ch-locked', on);
  };

  const onKey = (e: KeyboardEvent) => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = focusables();
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !menu.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !menu.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  };

  function show() {
    if (open) return;
    open = true;
    tl?.kill();
    menu!.hidden = false;
    btn!.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('ch-menu-open');
    lock(true);
    document.addEventListener('keydown', onKey);
    if (!prefersReducedMotion) {
      tl = gsap.timeline()
        .fromTo(menu, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55, ease: 'expo.inOut' })
        .fromTo(words, { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 0.7, stagger: 0.07, ease: 'expo.out' }, 0.25)
        .fromTo(foot, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.04, ease: 'power3.out' }, 0.4);
    }
    closeBtn.focus();
  }

  function close(restore = true) {
    if (!open) return;
    open = false;
    tl?.kill();
    btn!.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('ch-menu-open');
    document.removeEventListener('keydown', onKey);
    lock(false);
    const done = () => {
      menu!.hidden = true;
      gsap.set([menu, ...words, ...foot], { clearProps: 'all' });
    };
    if (prefersReducedMotion) done();
    else tl = gsap.timeline({ onComplete: done })
      .to(menu, { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.45, ease: 'expo.inOut' });
    if (restore) btn!.focus();
  }

  btn.addEventListener('click', () => (open ? close() : show()));
  closeBtn.addEventListener('click', () => close());
  window.matchMedia(MENU_BP).addEventListener('change', (e) => { if (!e.matches) close(false); });

  api.isOpen = () => open;
  api.close = close;
  return api;
}

/* ------------------------------ cursor ----------------------------- */

function initCursor() {
  const root = document.querySelector<HTMLElement>('.ch-cursor');
  if (!root) return;
  if (prefersReducedMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) { root.remove(); return; }
  const ring = root.querySelector<HTMLElement>('.ch-cursor__ring')!;
  const label = root.querySelector<HTMLElement>('.ch-cursor__label')!;
  document.documentElement.classList.add('ch-has-cursor');

  const xTo = gsap.quickTo(root, 'x', { duration: 0.35, ease: 'power3.out' });
  const yTo = gsap.quickTo(root, 'y', { duration: 0.35, ease: 'power3.out' });
  let visible = false;
  let mode: 'idle' | 'link' | 'label' = 'idle';
  let down = false;

  const apply = () => {
    const base = mode === 'label' ? 3.4 : mode === 'link' ? 1.7 : 1;
    gsap.to(ring, {
      scaleX: base * (down ? 1.25 : 1), scaleY: base * (down ? 0.72 : 1),
      backgroundColor: mode === 'label' ? 'rgba(239,231,214,1)' : 'rgba(239,231,214,0)',
      duration: down ? 0.12 : 0.45, ease: down ? 'power3.out' : 'stamp', overwrite: 'auto',
    });
    root.classList.toggle('ch-cursor--label', mode === 'label');
  };

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!visible) {
      visible = true;
      gsap.set(root, { x: e.clientX, y: e.clientY });
      gsap.to(root, { autoAlpha: 1, duration: 0.2, overwrite: 'auto' });
    }
    xTo(e.clientX); yTo(e.clientY);
  }, { passive: true });

  document.addEventListener('pointerover', (e) => {
    const t = e.target as Element | null;
    const tagged = t?.closest<HTMLElement>('[data-cursor]');
    let next: typeof mode = 'idle';
    if (tagged && tagged.dataset.cursor) {
      next = 'label';
      label.textContent = tagged.dataset.cursor;
    } else if (t?.closest('a, button, [role="button"], label, summary, input, textarea, select')) next = 'link';
    if (next !== mode) { mode = next; apply(); }
  });
  document.documentElement.addEventListener('pointerleave', () => {
    visible = false;
    gsap.to(root, { autoAlpha: 0, duration: 0.2, overwrite: 'auto' });
  });
  window.addEventListener('pointerdown', () => { down = true; apply(); });
  window.addEventListener('pointerup', () => { down = false; apply(); });
  window.addEventListener('blur', () => { down = false; apply(); });
}

/* ------------------------------ section ---------------------------- */

export const chrome: Section = {
  render: () => {
    // Kick off the loader right after main.ts injects the markup (and Lenis exists).
    if (LOADER_ENABLED) queueMicrotask(startLoader);
    return `${LOADER_ENABLED ? loaderHTML() : ''}${navHTML()}${menuHTML()}${cursorHTML()}`;
  },
  enhance: () => {
    const menu = initMenu();
    initNav(menu);
    initCursor();
    enhanced = true;
    maybeReady();
  },
};
