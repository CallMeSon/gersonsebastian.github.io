import type { Section } from './types';
import { person, affiliations } from '../data';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/motion';
import './about.css';

/* ---------- tiny hand-inked icons (decorative) ---------- */
const icons: Record<string, string> = {
  coffee: `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M9 19h24v10c0 7-5 12-12 12S9 36 9 29z"/><path d="M33 22h3.5a4.5 4.5 0 0 1 0 9H32"/><path d="M15 6c-2 3 2 5 0 8M22 5c-2 3 2 5 0 9M29 6c-2 3 2 5 0 8"/><path d="M6 44h30"/></svg>`,
  plane: `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M4 22L44 6 32 42 22 28z"/><path d="M22 28L44 6M22 28v12l5-6"/><path d="M4 34c4 0 6-2 8-4M2 42c5 0 8-2 11-5" stroke-dasharray="2 3"/></svg>`,
  anime: `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M7 26c2-6 7-9 12-6M41 26c-2-6-7-9-12-6"/><ellipse cx="14" cy="30" rx="5" ry="7"/><ellipse cx="34" cy="30" rx="5" ry="7"/><circle class="ab-ico-fill" cx="15.5" cy="27.5" r="1.8"/><circle class="ab-ico-fill" cx="35.5" cy="27.5" r="1.8"/><path d="M40 4v8M36 8h8M8 6v5M5.5 8.5h5"/></svg>`,
  build: `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M8 42l17-17"/><path d="M19 17l10-10 12 12-4 4-6-6-6 6z"/><path d="M6 10l4 3M12 4l1 5M4 18l5 0"/></svg>`,
};

const adMeta: Record<string, { label: string; ref: string }> = {
  coffee: { label: 'Dicari:', ref: 'No. 01 / Kuliner' },
  plane: { label: 'Info:', ref: 'No. 02 / Wisata' },
  anime: { label: 'Pengumuman:', ref: 'No. 03 / Hiburan' },
  build: { label: 'Dijual:', ref: 'No. 04 / Jasa' },
};

/* ---------- manifesto words ---------- */
const ITALIC = new Set(['explore', 'design', 'software.', 'solution.']);
const HL_START = 'create';

function manifestoHTML(): string {
  const words = person.tagline.split(/\s+/);
  const hlIndex = words.indexOf(HL_START);
  return words
    .map((w, i) => {
      const it = ITALIC.has(w) ? ' ab-w--it' : '';
      const hl = hlIndex >= 0 && i >= hlIndex;
      const bar = hl ? `<span class="ab-hl" aria-hidden="true"></span>` : '';
      return `<span class="ab-w${it}${hl ? ' ab-w--hl' : ''}">${bar}${w}</span>`;
    })
    .join(' ');
}

/** Logos drawn in white: they sit on an ink plate so they stay visible on newsprint. */
const LIGHT_LOGOS = new Set<string>(['img/veterantech.webp']);

const [bioLead, ...bioRest] = person.bio;

export const about: Section = {
  render: () => `
<section id="about" class="section ab" aria-labelledby="ab-title">
  <div class="wrap">
    <header class="section-head ab-head">
      <p class="kicker mono">§ 02 · <span lang="id">Profil</span></p>
      <div class="ab-head__row">
        <h2 id="ab-title" class="section-title display ab-title" lang="id">Siapa sih <span class="ab-title__name misreg">Gerson?</span></h2>
        <p class="ab-head__deck serif">Meet the suspect. <span class="mono" lang="id">Laporan lengkap halaman ini.</span></p>
      </div>
    </header>

    <div class="ab-manifesto-row">
      <p class="ab-manifesto__label mono" aria-hidden="true">Pernyataan&nbsp;sikap<br>— hal. 2</p>
      <p class="ab-manifesto serif">${manifestoHTML()}</p>
    </div>

    <hr class="rule--double ab-sep" />

    <div class="ab-spread">
      <article class="ab-article" aria-labelledby="ab-article-title">
        <div class="ab-article__meta">
          <p class="mono ab-byline" lang="id">Oleh Redaksi · ${person.location.split(',')[0]}</p>
          <p class="mono ab-status"><span class="ab-status__dot" aria-hidden="true">●</span> On air / ${person.status}</p>
        </div>
        <h3 id="ab-article-title" class="display ab-article__title" lang="id">Engineer front-end, desainer UI/UX, dan <em class="serif">masih</em> available.</h3>
        <div class="ab-article__body">
          <p class="ab-dropcap">${bioLead}</p>
          ${bioRest.map((p) => `<p>${p}</p>`).join('')}
          <p class="ab-article__end mono">— ${person.name} (@${person.handle}) ■</p>
        </div>
      </article>

      <aside class="ab-quote" aria-label="Quote of the week">
        <span class="stamp ab-quote__stamp" aria-hidden="true">Terverifikasi</span>
        <p class="mono ab-quote__kicker" lang="id">Kutipan minggu ini</p>
        <blockquote class="ab-quote__body">
          <p class="serif">“${person.joke.replace(/(\S+ :\()$/, '<span class="ab-nowrap">$1</span>')}”</p>
        </blockquote>
        <p class="mono ab-quote__cite" lang="id">— ${person.short}, ditanya kenapa available</p>
        <hr class="rule ab-quote__rule" />
        <p class="ab-quote__fine serif" lang="id"><span class="mono">Ralat:</span> ${person.jokePro}</p>
      </aside>
    </div>

    <section class="ab-ads" aria-labelledby="ab-ads-title">
      <div class="ab-ads__head">
        <h3 id="ab-ads-title" class="display ab-ads__title" lang="id">Iklan <br>Baris</h3>
        <p class="mono ab-ads__sub" lang="id">Fakta ringan · tarif: gratis · hub. redaksi</p>
      </div>
      <ul class="ab-ads__grid">
        ${person.funFacts
          .map(
            (f, i) => `
        <li class="ab-ad-slot ab-ad-slot--${i + 1}">
          <article class="ab-ad">
            <header class="ab-ad__head">
              <span class="ab-ad__label display" lang="id">${adMeta[f.icon]?.label ?? 'Info:'}</span>
              <span class="ab-ad__icon">${icons[f.icon] ?? ''}</span>
            </header>
            <p class="ab-ad__text serif">${f.text}</p>
            <p class="ab-ad__ref mono" lang="id">${adMeta[f.icon]?.ref ?? ''}</p>
          </article>
        </li>`,
          )
          .join('')}
      </ul>
    </section>

    <section class="ab-seen" aria-labelledby="ab-seen-title">
      <h3 id="ab-seen-title" class="ab-seen__title"><span class="mono" lang="id">Terlihat di</span> <span class="display">As seen at</span></h3>
      <ul class="ab-seen__list">
        ${affiliations
          .map(
            (a) => `
        <li class="ab-seen__cell">
          <figure class="ab-seen__fig${LIGHT_LOGOS.has(a.img) ? ' ab-seen__fig--plate' : ''}">
            <img src="${a.img}" alt="Logo ${a.name}" width="240" height="240" loading="lazy" decoding="async" />
            <figcaption class="mono">${a.name}</figcaption>
          </figure>
        </li>`,
          )
          .join('')}
        <li class="ab-seen__cell ab-seen__cell--cta">
          <a class="ab-seen__cta" href="#contact" data-cursor="HIRE">
            <span class="ab-seen__slot" aria-hidden="true">Logo<br>anda<br>di sini</span>
            <span class="mono">Your company here? →</span>
          </a>
        </li>
      </ul>
    </section>
  </div>
</section>`,

  enhance(root) {
    const sec = root.querySelector<HTMLElement>('#about');
    if (!sec || prefersReducedMotion) return;

    /* 0. the 'on air' dot blinks a few times only once it is actually on screen */
    const status = sec.querySelector<HTMLElement>('.ab-status');
    if (status) {
      sec.classList.add('has-blink-gate');
      ScrollTrigger.create({ trigger: status, start: 'top 92%', once: true, onEnter: () => status.classList.add('is-on') });
    }

    /* 1. scroll-scrubbed manifesto: ink fills word by word */
    const manifesto = sec.querySelector<HTMLElement>('.ab-manifesto');
    const words = gsap.utils.toArray<HTMLElement>('.ab-w', sec);
    const bars = gsap.utils.toArray<HTMLElement>('.ab-hl', sec);
    if (manifesto && words.length) {
      gsap.set(words, { opacity: 0.12 });
      gsap.set(bars, { scaleX: 0 });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: manifesto, start: 'top 82%', end: 'bottom 42%', scrub: 0.6 },
      });
      tl.to(words, { opacity: 1, ease: 'none', stagger: 0.12, duration: 0.3 });
      tl.to(bars, { scaleX: 1, ease: 'power2.inOut', stagger: 0.12, duration: 0.35 }, '-=0.25');
    }

    /* 2. title slams in */
    const title = sec.querySelector<HTMLElement>('.ab-title');
    if (title) {
      gsap.from(title, {
        yPercent: 30, opacity: 0, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: title, start: 'top 88%', once: true },
      });
    }

    /* 3. pull-quote stamp thunks down */
    const stamp = sec.querySelector<HTMLElement>('.ab-quote__stamp');
    if (stamp) {
      gsap.from(stamp, {
        scale: 2.6, opacity: 0, rotation: -24, duration: 0.6, ease: 'stamp',
        scrollTrigger: { trigger: sec.querySelector('.ab-quote'), start: 'top 75%', once: true },
      });
    }

    /* 4. classified ads get pasted onto the page */
    const slots = gsap.utils.toArray<HTMLElement>('.ab-ad-slot', sec);
    if (slots.length) {
      gsap.from(slots, {
        y: -60, scale: 1.12, opacity: 0,
        rotation: (i: number) => [-7, 5, -4, 6][i % 4],
        duration: 0.75, ease: 'stamp', stagger: 0.14,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: sec.querySelector('.ab-ads__grid'), start: 'top 82%', once: true },
      });
    }

    /* 5. as-seen-at cells roll in like a press strip */
    const cells = gsap.utils.toArray<HTMLElement>('.ab-seen__cell', sec);
    if (cells.length) {
      gsap.from(cells, {
        clipPath: 'inset(0 100% 0 0)', duration: 0.9, ease: 'power4.out', stagger: 0.1,
        clearProps: 'clipPath',
        scrollTrigger: { trigger: sec.querySelector('.ab-seen'), start: 'top 85%', once: true },
      });
    }
  },
};
