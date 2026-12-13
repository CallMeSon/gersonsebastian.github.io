import type { Section } from './types';
import { person, projects, stack } from '../data';
import { gsap, ScrollTrigger, prefersReducedMotion, isTouch, scrollToTarget } from '../lib/motion';
import { Halftone } from './hero-halftone';
import './hero.css';

/* ---------------------------------------------------------------- content */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const dateID = (() => {
  try {
    return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  } catch {
    return new Date().toDateString();
  }
})();

const roles = person.roles as readonly string[];
const rolesSpoken = roles.length > 1 ? `${roles.slice(0, -1).join(', ')} and ${roles[roles.length - 1]}` : roles[0];

const liveCount = projects.filter((p) => p.live).length;
const headlines = [
  `Local developer ships ${projects.length} projects, still asks for a job`,
  'Coffee consumption at record high',
  `Status update: ${person.status.toLowerCase()}. Repeat: ${person.status.toLowerCase()}`,
  'Anime enthusiast, React enjoyer',
  `Weatherin forecasts six days ahead, still no forecast for a job offer`,
  `Man refuses to pick one stack: ${stack['Desktop & Mobile'].slice(0, 3).join(', ')} all spotted`,
  'Figma and React seen together again',
  `${liveCount} projects live on the internet, rest of the world informed`,
  'Early-stage project Ajarin under construction',
  'Certified jobless, extremely employable',
];

/** Render a string as individually-animatable letters (visual only; caller provides the accessible text). */
const letters = (text: string, cls: string) =>
  [...text].map((ch) => (ch === ' ' ? `<span class="${cls} hero-sp"> </span>` : `<span class="${cls}">${esc(ch)}</span>`)).join('');

const tickerItems = () => headlines.map((h) => `<li class="hero-tick-item">${esc(h)}</li>`).join('');

const eqBars = `<span class="hero-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;

/* ---------------------------------------------------------------- render */

function render(): string {
  return `
<section id="top" class="hero" aria-labelledby="hero-title">
  <div class="hero-page">
    <div class="hero-shade" aria-hidden="true"></div>
    <div class="wrap hero-wrap">

      <header class="hero-mast">
        <div class="hero-ears">
          <p class="hero-ear hero-ear--left serif">&ldquo;All the code <br>that&rsquo;s fit to ship.&rdquo;</p>
          <p class="hero-edition mono"><span lang="id">Edisi Spesial</span> &middot; Front Page</p>
          <p class="hero-ear hero-ear--right mono"><span class="hero-live-dot" aria-hidden="true"></span>Status:<br><strong>${esc(person.status)}</strong></p>
        </div>
        <div class="hero-rule hero-rule--double" aria-hidden="true"></div>
        <p class="hero-nameplate"><span class="sr-only">The Gerson Times</span>
          <span class="hero-np-inner" aria-hidden="true"><span class="hero-np-the">${letters('The', 'hero-np-ch')}</span><span class="hero-np-main">${letters('GERSON TIMES', 'hero-np-ch')}</span></span>
        </p>
        <div class="hero-rule hero-rule--double" aria-hidden="true"></div>
        <p class="hero-dateline mono">
          <span>Vol. 26</span><span class="hero-dot" aria-hidden="true">&middot;</span>
          <span>No. 001</span><span class="hero-dot" aria-hidden="true">&middot;</span>
          <span>Jakarta</span><span class="hero-dot" aria-hidden="true">&middot;</span>
          <span lang="id"><time datetime="${new Date().toISOString().slice(0, 10)}">${esc(dateID)}</time></span><span class="hero-dot" aria-hidden="true">&middot;</span>
          <span lang="id">Harga: Secangkir Kopi</span>
        </p>
        <div class="hero-rule hero-rule--single" aria-hidden="true"></div>
      </header>

      <div class="hero-body">
        <article class="hero-story">
          <p class="hero-kicker"><span class="stamp hero-stamp" lang="id">Eksklusif</span><span class="mono hero-section-label">Lead story &middot; Tech &amp; Design</span></p>
          <h1 class="hero-h1" id="hero-title">
            <span class="sr-only">${esc(person.name)}, ${esc(rolesSpoken)}</span>
            <span class="hero-name" aria-hidden="true"><span class="hero-name-line">${letters('Gerson', 'hero-hl-ch')}</span><span class="hero-name-line">${letters('Sebastian', 'hero-hl-ch')}</span></span>
            <span class="hero-deck" aria-hidden="true">
              <span class="hero-deck-lead">Jakarta&rsquo;s own</span>
              <span class="hero-role"><span class="hero-role-text">${esc(roles[0])}</span><span class="hero-caret"></span></span>
            </span>
          </h1>
          <figure class="hero-figure">
            <div class="hero-photo">
              <div class="hero-canvas-host">
                <img class="hero-img" src="img/hero.webp" width="1000" height="777" alt="Portrait of Gerson Sebastian" decoding="async" fetchpriority="high">
                <canvas class="hero-canvas" aria-hidden="true"></canvas>
              </div>
              <div class="hero-sticker hero-sticker--cert">
                <img class="hero-sticker-img" src="img/certified.webp" width="336" height="178" alt="" aria-hidden="true">
              </div>
              <div class="hero-sticker hero-sticker--coffee">
                <img class="hero-sticker-img" src="img/coffee.webp" width="360" height="360" alt="" aria-hidden="true">
              </div>
              <div class="hero-sticker hero-sticker--laptop">
                <img class="hero-sticker-img" src="img/laptop.webp" width="420" height="420" alt="" aria-hidden="true">
              </div>
            </div>
            <figcaption class="hero-caption mono">
              <span>Fig. 1 &mdash; ${esc(person.name)}, ${esc(person.location.split(',')[0])}.</span>
              <span class="hero-caption-hint" aria-hidden="true">${isTouch ? 'Drag across the ink' : 'Move your cursor over the ink'}</span>
            </figcaption>
          </figure>
          <p class="hero-byline mono">By <strong>The Gerson Times</strong> Staff &middot; ${esc(person.location)}</p>
          <div class="hero-lede">
            <p class="hero-lede-p"><span class="hero-lede-loc mono">${esc(person.location.split(',')[0])} &mdash;</span> ${esc(person.bio[0])} ${esc(person.bio[1])}</p>
            <p class="hero-lede-p hero-lede-quote">&ldquo;${esc(person.tagline)}&rdquo;</p>
          </div>
          <div class="hero-ctas">
            <a class="btn btn--red hero-cta-hire" href="#contact" data-cursor="HIRE">Hire Me <span aria-hidden="true">&rarr;</span></a>
            <button type="button" class="btn btn--ghost hero-motto" aria-pressed="false">
              ${eqBars}<span class="hero-motto-label">Play My Motto</span>
            </button>
          </div>
        </article>

      </div>
    </div>

    <div class="hero-ticker" role="region" aria-label="Breaking news">
      <span class="hero-tick-tag mono" aria-hidden="true">Breaking</span>
      <div class="hero-tick-viewport">
        <div class="hero-tick-track">
          <ul class="hero-tick-list" aria-label="Breaking news headlines">${tickerItems()}</ul>
          <ul class="hero-tick-list" aria-hidden="true">${tickerItems()}</ul>
        </div>
      </div>
      <button type="button" class="hero-tick-toggle mono">Pause<span class="sr-only"> the news ticker and headline animations</span></button>
    </div>
  </div>
</section>`;
}

/* ---------------------------------------------------------------- enhance */

function fitNameplate(root: HTMLElement) {
  const plate = root.querySelector<HTMLElement>('.hero-nameplate');
  const inner = root.querySelector<HTMLElement>('.hero-np-inner');
  if (!plate || !inner) return () => {};
  const fit = () => {
    const avail = plate.clientWidth * 0.985;
    if (!avail) return;
    let size = 100;
    plate.style.fontSize = `${size}px`;
    for (let k = 0; k < 2; k++) {
      const used = inner.offsetWidth;
      if (!used) return;
      size = size * (avail / used);
      plate.style.fontSize = `${size.toFixed(2)}px`;
    }
  };
  fit();
  const ro = new ResizeObserver(() => fit());
  ro.observe(plate);
  document.fonts?.ready.then(fit).catch(() => {});
  document.fonts?.addEventListener?.('loadingdone', fit);
  window.addEventListener('load', fit, { once: true });
  setTimeout(fit, 1200);
  return () => ro.disconnect();
}

/** Set by the ticker's Pause button: also halts the typewriter and halftone wander (WCAG 2.2.2). */
let heroPaused = false;

function typewriter(root: HTMLElement) {
  const el = root.querySelector<HTMLElement>('.hero-role-text');
  const hero = root.querySelector<HTMLElement>('#top');
  if (!el || !hero || prefersReducedMotion || roles.length < 2) return;
  let visible = true;
  const io = new IntersectionObserver((e) => { visible = e[0]?.isIntersecting ?? true; });
  io.observe(hero);
  let i = 0;
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const run = async () => {
    await wait(3200);
    for (;;) {
      while (!visible || document.hidden || heroPaused) await wait(500);
      const cur = roles[i];
      for (let k = cur.length; k >= 0; k--) { el.textContent = cur.slice(0, k); await wait(28); }
      i = (i + 1) % roles.length;
      const next = roles[i];
      await wait(180);
      for (let k = 1; k <= next.length; k++) { el.textContent = next.slice(0, k); await wait(55 + Math.random() * 45); }
      await wait(2300);
    }
  };
  run();
}

function motto(root: HTMLElement) {
  const btn = root.querySelector<HTMLButtonElement>('.hero-motto');
  const label = btn?.querySelector<HTMLElement>('.hero-motto-label');
  if (!btn || !label) return;
  let audio: HTMLAudioElement | null = null;
  const setState = (on: boolean) => {
    btn.setAttribute('aria-pressed', String(on));
    btn.classList.toggle('is-playing', on);
    label.textContent = on ? 'Stop the Motto' : 'Play My Motto';
  };
  btn.addEventListener('click', () => {
    if (!audio) {
      audio = new Audio('motto.ogg');
      audio.preload = 'auto';
      audio.addEventListener('ended', () => setState(false));
      audio.addEventListener('pause', () => setState(false));
      audio.addEventListener('error', () => setState(false));
    }
    if (!audio.paused) { audio.pause(); audio.currentTime = 0; setState(false); return; }
    setState(true);
    try {
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => setState(false));
    } catch { setState(false); }
  });
}

function ticker(root: HTMLElement, ht: Halftone | null) {
  const band = root.querySelector<HTMLElement>('.hero-ticker');
  const track = root.querySelector<HTMLElement>('.hero-tick-track');
  const toggle = root.querySelector<HTMLButtonElement>('.hero-tick-toggle');
  if (!band || !track || !toggle) return;
  if (prefersReducedMotion) {
    band.classList.add('is-static'); toggle.hidden = true;
    // static ticker scrolls horizontally: make it keyboard-scrollable
    const vp = band.querySelector<HTMLElement>('.hero-tick-viewport');
    if (vp) { vp.tabIndex = 0; vp.setAttribute('role', 'group'); vp.setAttribute('aria-label', 'Headlines, scroll horizontally'); }
    return;
  }

  const tween = gsap.to(track, { xPercent: -50, duration: 60, ease: 'none', repeat: -1 });
  let base = 1; // 1 = running, 0 = paused (hover / focus / button)
  let hover = false, focus = false, manual = false;
  let boost = 0;
  const refresh = () => {
    base = hover || focus || manual ? 0 : 1;
  };
  band.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; refresh(); } });
  band.addEventListener('pointerleave', () => { hover = false; refresh(); });
  // focus on the toggle itself must not pause, or "Play" would never resume while it keeps focus
  band.addEventListener('focusin', (e) => { focus = e.target !== toggle; refresh(); });
  band.addEventListener('focusout', () => { focus = false; refresh(); });
  toggle.addEventListener('click', () => {
    manual = !manual;
    if (!manual) hover = false; // an explicit "Play" wins over the hover pause until the pointer re-enters
    (toggle.firstChild as Text).textContent = manual ? 'Play' : 'Pause';
    heroPaused = manual;
    ht?.setIdlePaused(manual);
    refresh();
  });

  const st = ScrollTrigger.create({
    trigger: '#top',
    start: 'top top',
    end: 'bottom top',
    onUpdate: (self) => { boost = gsap.utils.clamp(-6, 6, self.getVelocity() / 350); },
  });
  let ts = 1;
  let onScreen = true;
  const io = new IntersectionObserver((e) => {
    onScreen = e[0]?.isIntersecting ?? true;
    if (onScreen) tween.resume(); else tween.pause();
  });
  io.observe(band);
  const tick = () => {
    if (!onScreen) return;
    boost *= 0.92;
    const target = base * (1 + Math.abs(boost)) * (boost < -0.4 ? -1 : 1);
    ts += (target - ts) * 0.08;
    if (Math.abs(ts) < 0.002 && base === 0) { ts = 0; }
    tween.timeScale(ts);
  };
  gsap.ticker.add(tick);
  void st;
}

function stickers(root: HTMLElement) {
  const photo = root.querySelector<HTMLElement>('.hero-photo');
  const items = [...root.querySelectorAll<HTMLElement>('.hero-sticker')];
  if (!photo || !items.length || prefersReducedMotion) return;
  const depth = [0.6, 1.4, -1.1];
  // pointer parallax on the inner image, scroll parallax on the wrapper -> no transform conflicts
  const movers = items.map((it, i) => {
    const img = it.querySelector<HTMLElement>('.hero-sticker-img')!;
    return {
      x: gsap.quickTo(img, 'x', { duration: 0.9, ease: 'power3.out' }),
      y: gsap.quickTo(img, 'y', { duration: 0.9, ease: 'power3.out' }),
      d: depth[i] ?? 1,
    };
  });
  if (!isTouch) {
    const hero = root.querySelector<HTMLElement>('#top')!;
    hero.addEventListener('pointermove', (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      movers.forEach((m) => { m.x(nx * 28 * m.d); m.y(ny * 22 * m.d); });
    });
    hero.addEventListener('pointerleave', () => movers.forEach((m) => { m.x(0); m.y(0); }));
  }
  items.forEach((it, i) => {
    gsap.to(it, {
      y: () => -(60 + i * 40) * (depth[i] ?? 1),
      ease: 'none',
      scrollTrigger: { trigger: photo, start: 'top 60%', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
  });
}

function pageTurn(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('.hero-page');
  const shade = root.querySelector<HTMLElement>('.hero-shade');
  if (!page || !shade || prefersReducedMotion) return;
  gsap.timeline({
    scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom top', scrub: true },
  })
    .to(page, { scale: 0.93, rotateX: 6, transformOrigin: '50% 0%', ease: 'none' }, 0)
    .to(shade, { opacity: 0.55, ease: 'none' }, 0);
}

function intro(root: HTMLElement, ht: Halftone | null, htReady: Promise<boolean>) {
  const q = <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  const npChars = q('.hero-np-ch');
  const hlChars = q('.hero-hl-ch');
  const rules = q('.hero-rule');
  const stickerEls = q('.hero-sticker');
  const fadeUps = q('.hero-ears > *, .hero-dateline, .hero-kicker, .hero-deck, .hero-byline, .hero-lede, .hero-ctas, .hero-caption, .hero-ticker');
  const stamp = root.querySelector('.hero-stamp');

  if (prefersReducedMotion) {
    htReady.then((ok) => { if (ok) ht?.finishPrint(); });
    return;
  }

  // initial hidden state, set from JS so content stays visible if scripts fail
  gsap.set(npChars, { yPercent: -130, rotate: () => gsap.utils.random(-14, 14), opacity: 0 });
  gsap.set(hlChars, { yPercent: 110, opacity: 0 });
  gsap.set(rules, { scaleX: 0, transformOrigin: '0% 50%' });
  gsap.set(fadeUps, { y: 24, opacity: 0 });
  gsap.set(stickerEls, { scale: 2.6, opacity: 0, rotate: (i) => [-28, 22, -18][i] ?? 0 });
  if (stamp) gsap.set(stamp, { scale: 3, opacity: 0, rotate: -18 });

  let played = false;
  const play = () => {
    if (played) return;
    played = true;
    window.removeEventListener('gerson:ready', play);
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to(rules, { scaleX: 1, duration: 1.1, ease: 'expo.inOut', stagger: 0.08 }, 0)
      .to(npChars, { yPercent: 0, rotate: 0, opacity: 1, duration: 0.9, ease: 'stamp', stagger: { each: 0.045, from: 'random' } }, 0.15)
      .to(fadeUps.slice(0, 4), { y: 0, opacity: 1, duration: 0.7, stagger: 0.06 }, 0.6)
      .add(() => { htReady.then((ok) => { if (ok) ht?.print(1900); }); }, 0.55)
      .to(hlChars, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.03, ease: 'expo.out' }, 0.75)
      .to(stamp ?? [], { scale: 1, opacity: 1, rotate: -6, duration: 0.55, ease: 'stamp' }, 1.05)
      .to(fadeUps.slice(4), { y: 0, opacity: 1, duration: 0.8, stagger: 0.07 }, 1.1)
      .to(stickerEls, { scale: 1, opacity: 1, rotate: (i) => [-7, 9, -6][i] ?? 0, duration: 0.6, ease: 'stamp', stagger: 0.22 }, 1.7)
      .add(() => {
        // the camera shake of a rubber stamp hitting the desk
        gsap.fromTo('.hero-photo', { x: -3 }, { x: 0, duration: 0.35, ease: 'elastic.out(1.2, 0.3)' });
      }, 1.95);
  };
  window.addEventListener('gerson:ready', play);
  setTimeout(play, 3000);
}

export const hero: Section = {
  render,
  enhance(root) {
    const host = root.querySelector<HTMLElement>('.hero-canvas-host');
    const canvas = root.querySelector<HTMLCanvasElement>('.hero-canvas');
    const img = root.querySelector<HTMLImageElement>('.hero-img');

    let ht: Halftone | null = null;
    let htReady: Promise<boolean> = Promise.resolve(false);
    if (host && canvas && img) {
      try {
        ht = new Halftone(canvas, host, img, { reduced: prefersReducedMotion, touch: isTouch });
        htReady = ht.init().then((ok) => {
          if (ok) host.classList.add('is-live');
          return ok;
        }).catch(() => false);
      } catch {
        ht = null; // no canvas support: the real <img> stays visible
      }
    }

    fitNameplate(root);

    const hire = root.querySelector<HTMLAnchorElement>('.hero-cta-hire');
    hire?.addEventListener('click', (e) => {
      if (!document.querySelector('#contact')) return;
      e.preventDefault();
      scrollToTarget('#contact');
    });

    intro(root, ht, htReady);
    typewriter(root);
    motto(root);
    ticker(root, ht);
    stickers(root);
    pageTurn(root);
  },
};
