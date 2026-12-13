import type { Section } from './types';
import { person } from '../data';
import { gsap, ScrollTrigger, prefersReducedMotion, isTouch, scrollToTarget, splitChars } from '../lib/motion';
import { initEaster } from './easter';
import './contact.css';

const ROLES = ['Front-End Engineer', 'UI/UX Designer', 'Fullstack Dev', 'Surprise me'] as const;
const EXT = 'target="_blank" rel="noopener noreferrer"';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const arrow = `<svg class="ct-arr" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M4 12 12 4M5 4h7v7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg>`;

function renderForm(): string {
  const chips = ROLES.map(
    (r) => `
        <label class="ct-chip">
          <input type="radio" name="role" value="${esc(r)}" required />
          <span class="ct-box" aria-hidden="true"></span>
          <span class="ct-chip-t">${esc(r)}</span>
        </label>`,
  ).join('');

  return `
  <div class="ct-paper">
    <form class="ct-form" id="ct-form" novalidate aria-labelledby="ct-form-title">
      <header class="ct-form-head">
        <div class="ct-form-meta mono">
          <span>FORM GS-001</span>
          <span>Rev. ${new Date().getFullYear()}</span>
          <span>Office use: hire</span>
        </div>
        <h3 class="ct-form-title" id="ct-form-title">Job Application <span class="serif">for one (1) Gerson</span></h3>
        <p class="ct-form-note mono">Fields marked <span aria-hidden="true">*</span><span class="sr-only">with an asterisk</span> are required. Print clearly.</p>
      </header>

      <div class="ct-grid">
        <div class="ct-field">
          <label class="ct-label mono" for="ct-name"><span class="ct-num">01</span> Your name <span aria-hidden="true">*</span></label>
          <input class="ct-input" id="ct-name" name="name" type="text" autocomplete="name" required aria-describedby="ct-name-err" />
          <p class="ct-err mono" id="ct-name-err"></p>
        </div>
        <div class="ct-field">
          <label class="ct-label mono" for="ct-email"><span class="ct-num">02</span> Your email <span aria-hidden="true">*</span></label>
          <input class="ct-input" id="ct-email" name="email" type="email" inputmode="email" autocomplete="email" required aria-describedby="ct-email-err" />
          <p class="ct-err mono" id="ct-email-err"></p>
        </div>
        <div class="ct-field ct-field--wide">
          <label class="ct-label mono" for="ct-company"><span class="ct-num">03</span> Company <span class="ct-opt">(optional)</span></label>
          <input class="ct-input" id="ct-company" name="company" type="text" autocomplete="organization" />
        </div>

        <fieldset class="ct-field ct-field--wide ct-roles" aria-describedby="ct-role-err">
          <legend class="ct-label mono"><span class="ct-num">04</span> Role offered <span aria-hidden="true">*</span> <span class="ct-opt">(tick one)</span></legend>
          <div class="ct-chips">${chips}
          </div>
          <p class="ct-err mono" id="ct-role-err"></p>
        </fieldset>

        <div class="ct-field ct-field--wide">
          <label class="ct-label mono" for="ct-msg"><span class="ct-num">05</span> Message <span aria-hidden="true">*</span></label>
          <textarea class="ct-input ct-textarea" id="ct-msg" name="message" rows="5" required aria-describedby="ct-msg-err"></textarea>
          <p class="ct-err mono" id="ct-msg-err"></p>
        </div>
      </div>

      <div class="ct-form-foot">
        <button class="btn btn--red ct-submit" type="submit">Send via email app ${arrow}</button>
        <p class="ct-sign mono" aria-hidden="true"><span class="ct-sign-line"></span>Signature of employer</p>
      </div>

      <p class="ct-live mono" id="ct-live" role="status" aria-live="polite"></p>

      <div class="ct-stamp" id="ct-stamp" aria-hidden="true" hidden>
        <span class="ct-stamp-in">Approved</span>
      </div>
    </form>
  </div>`;
}

function renderFooter(): string {
  const year = new Date().getFullYear();
  const letters = 'GERSON'.split('').map((l) => `<span class="ft-l" data-l="${l}">${l}</span>`).join('');
  return `
<footer class="ft" id="colophon">
  <div class="ft-mark-wrap">
    <p class="ft-mark" aria-label="Gerson">${letters}</p>
  </div>
  <div class="wrap">
    <hr class="rule--double ft-rule" />
    <div class="ft-row">
      <ul class="ft-links mono" aria-label="Elsewhere">
        <li><a href="${person.links.github}" ${EXT} data-cursor="OPEN">GitHub ${arrow}</a></li>
        <li><a href="${person.links.linkedin}" ${EXT} data-cursor="OPEN">LinkedIn ${arrow}</a></li>
        <li><a href="mailto:${person.email}" data-cursor="OPEN">Email ${arrow}</a></li>
        <li><a href="${person.links.site}" ${EXT} data-cursor="OPEN">gersons.my.id <span class="ft-ed">Platform edition</span> ${arrow}</a></li>
      </ul>
      <button class="btn btn--paper ft-top" type="button">Back to top <span aria-hidden="true">↑</span></button>
    </div>
    <p class="ft-colophon mono">
      Set in Bricolage Grotesque, Instrument Serif &amp; JetBrains Mono. Printed in Jakarta. © ${year} Gerson Sebastian.
      <button class="ee-hint" type="button"><span lang="id">psst: ketik 'kopi'</span><span class="sr-only"> (easter egg: type the word kopi, or press this button)</span></button>
    </p>
  </div>
</footer>`;
}

function render(): string {
  return `
<section id="contact" class="section ct" aria-labelledby="ct-title">
  <div class="wrap">
    <header class="section-head ct-head">
      <p class="kicker mono">§ 05 · <span lang="id">Lowongan</span></p>
      <h2 class="section-title ct-title" id="ct-title">Why You Should Hire Me</h2>
      <p class="ct-dateline mono"><span>Classifieds</span><span>${esc(person.location)}</span><span class="ct-status">${esc(person.status)}</span></p>
    </header>

    <div class="ct-layout">
      <div class="ct-cat-col">
        <figure class="ct-cat">
          <div class="ct-cat-tilt">
            <img src="img/cat.webp" width="800" height="859" loading="lazy" decoding="async"
              alt="An orange kitten in a red hard hat holding up a paper that reads JOB APPLICATION." />
          </div>
          <figcaption class="ct-bubble">
            <span class="ct-bubble-t">${esc(person.joke)}</span>
          </figcaption>
        </figure>
        <div class="ct-pro">
          <p class="ct-pro-k mono">The serious answer</p>
          <blockquote class="ct-pro-q serif" lang="id"><p>${esc(person.jokePro)}</p></blockquote>
        </div>

        <div class="ct-direct">
          <p class="ct-direct-k mono">Or skip the paperwork</p>
          <div class="ct-copy-row">
            <span class="ct-email serif">${esc(person.email)}</span>
            <button class="btn btn--ghost ct-copy" type="button" aria-describedby="ct-toast">Copy email</button>
          </div>
          <input class="ct-hidden-input" type="text" value="${esc(person.email)}" readonly tabindex="-1" aria-hidden="true" />
          <ul class="ct-links">
            <li><a class="ct-link" href="mailto:${person.email}" data-cursor="OPEN"><span class="mono">Email</span> ${arrow}</a></li>
            <li><a class="ct-link" href="${person.links.github}" ${EXT} data-cursor="OPEN"><span class="mono">GitHub</span> ${arrow}</a></li>
            <li><a class="ct-link" href="${person.links.linkedin}" ${EXT} data-cursor="OPEN"><span class="mono">LinkedIn</span> ${arrow}</a></li>
          </ul>
        </div>
      </div>

      <div class="ct-form-col">${renderForm()}</div>
    </div>
  </div>
  <div class="ct-toast mono" id="ct-toast" role="status" aria-live="polite" aria-atomic="true"></div>
</section>
${renderFooter()}`;
}

/* ------------------------------------------------------------------ */

let toastTimer = 0;
function makeToast(el: HTMLElement) {
  return (msg: string) => {
    window.clearTimeout(toastTimer);
    el.textContent = '';
    // re-set on next frame so screen readers re-announce identical messages
    requestAnimationFrame(() => {
      el.textContent = msg;
      el.classList.add('is-on');
    });
    toastTimer = window.setTimeout(() => {
      el.classList.remove('is-on');
    }, 2800);
  };
}

async function copyText(text: string, fallbackInput: HTMLInputElement): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  try {
    const active = document.activeElement as HTMLElement | null;
    fallbackInput.removeAttribute('aria-hidden');
    fallbackInput.focus({ preventScroll: true });
    fallbackInput.select();
    fallbackInput.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    fallbackInput.setAttribute('aria-hidden', 'true');
    active?.focus({ preventScroll: true });
    return ok;
  } catch {
    return false;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function wireForm(form: HTMLFormElement) {
  const live = form.querySelector<HTMLElement>('#ct-live')!;
  const stamp = form.querySelector<HTMLElement>('#ct-stamp')!;
  const name = form.querySelector<HTMLInputElement>('#ct-name')!;
  const email = form.querySelector<HTMLInputElement>('#ct-email')!;
  const company = form.querySelector<HTMLInputElement>('#ct-company')!;
  const msg = form.querySelector<HTMLTextAreaElement>('#ct-msg')!;
  const radios = Array.from(form.querySelectorAll<HTMLInputElement>('input[name="role"]'));
  const roleSet = form.querySelector<HTMLFieldSetElement>('.ct-roles')!;
  let attempted = false;

  const setErr = (field: HTMLElement | HTMLInputElement[], errId: string, text: string) => {
    const err = form.querySelector<HTMLElement>('#' + errId)!;
    err.textContent = text;
    const targets = Array.isArray(field) ? field : [field];
    targets.forEach((t) => (text ? t.setAttribute('aria-invalid', 'true') : t.removeAttribute('aria-invalid')));
    if (Array.isArray(field)) roleSet.classList.toggle('is-invalid', !!text);
    else field.closest('.ct-field')?.classList.toggle('is-invalid', !!text);
  };

  const validate = () => {
    const errors: { el: HTMLElement; text: string }[] = [];
    const n = name.value.trim();
    const e = email.value.trim();
    const m = msg.value.trim();
    const role = radios.find((r) => r.checked);

    const nErr = n ? '' : 'Please write your name.';
    const eErr = !e ? 'Please write your email.' : EMAIL_RE.test(e) ? '' : 'That email looks off. Try name@company.com.';
    const rErr = role ? '' : 'Pick a role (or "Surprise me").';
    const mErr = m ? '' : 'A short message, please. Even "hi" works.';

    setErr(name, 'ct-name-err', nErr); if (nErr) errors.push({ el: name, text: nErr });
    setErr(email, 'ct-email-err', eErr); if (eErr) errors.push({ el: email, text: eErr });
    setErr(radios, 'ct-role-err', rErr); if (rErr) errors.push({ el: radios[0], text: rErr });
    setErr(msg, 'ct-msg-err', mErr); if (mErr) errors.push({ el: msg, text: mErr });
    return { errors, n, e, m, role: role?.value ?? '', c: company.value.trim() };
  };

  form.addEventListener('input', () => { if (attempted) validate(); });
  form.addEventListener('change', () => { if (attempted) validate(); });

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    attempted = true;
    const { errors, n, e, m, role, c } = validate();
    if (errors.length) {
      live.textContent = `${errors.length} ${errors.length === 1 ? 'field needs' : 'fields need'} attention.`;
      errors[0].el.focus();
      if (!prefersReducedMotion) gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.3)' });
      return;
    }

    const subject = `Job offer: ${role}, from ${n}${c ? ` (${c})` : ''}`;
    const body = [
      `Hi Gerson,`,
      ``,
      m,
      ``,
      `---`,
      `Name: ${n}`,
      `Email: ${e}`,
      ...(c ? [`Company: ${c}`] : []),
      `Role offered: ${role}`,
      ``,
      `(sent from FORM GS-001 on your portfolio)`,
    ].join('\n');

    const href = `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    stamp.hidden = false;
    live.textContent = `Approved. Your email app should open. If it didn't, email ${person.email}`;
    if (!prefersReducedMotion) {
      gsap.timeline()
        .fromTo(stamp, { scale: 2.6, rotation: -22, opacity: 0 }, { scale: 1, rotation: -12, opacity: 1, duration: 0.55, ease: 'stamp' })
        .fromTo(form, { y: 0 }, { y: 6, duration: 0.06, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 0.28);
    } else {
      gsap.set(stamp, { scale: 1, rotation: -12, opacity: 1 });
    }
    // open the user's mail client after the stamp lands
    window.setTimeout(() => { window.location.href = href; }, prefersReducedMotion ? 0 : 450);
  });
}

function enhance(root: HTMLElement) {
  const section = root.querySelector<HTMLElement>('#contact');
  const footer = root.querySelector<HTMLElement>('.ft');
  if (!section || !footer) return;

  const toast = makeToast(section.querySelector<HTMLElement>('#ct-toast')!);

  /* copy email */
  const copyBtn = section.querySelector<HTMLButtonElement>('.ct-copy')!;
  const hiddenInput = section.querySelector<HTMLInputElement>('.ct-hidden-input')!;
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(person.email, hiddenInput);
    toast(ok ? `Copied: ${person.email}` : `Couldn't copy. The address is ${person.email}`);
    if (ok) {
      copyBtn.textContent = 'Copied ✓';
      window.setTimeout(() => (copyBtn.textContent = 'Copy email'), 2000);
    }
  });

  /* form */
  wireForm(section.querySelector<HTMLFormElement>('#ct-form')!);

  /* easter egg */
  const fireKopi = initEaster(toast);
  footer.querySelector<HTMLButtonElement>('.ee-hint')?.addEventListener('click', fireKopi);

  /* back to top */
  footer.querySelector<HTMLButtonElement>('.ft-top')!.addEventListener('click', () => {
    const top = document.querySelector<HTMLElement>('#top') ? '#top' : '#main';
    scrollToTarget(top);
    document.querySelector<HTMLElement>('#main')?.focus({ preventScroll: true });
  });

  if (prefersReducedMotion) return;

  /* ---------- motion ---------- */
  const title = section.querySelector<HTMLElement>('.ct-title')!;
  const chars = splitChars(title);
  gsap.from(chars, {
    yPercent: 110, rotation: () => gsap.utils.random(-14, 14), opacity: 0,
    duration: 0.9, ease: 'power4.out', stagger: 0.025,
    scrollTrigger: { trigger: title, start: 'top 85%', once: true },
  });

  const catTilt = section.querySelector<HTMLElement>('.ct-cat-tilt')!;
  const bubble = section.querySelector<HTMLElement>('.ct-bubble')!;
  const pro = section.querySelector<HTMLElement>('.ct-pro')!;
  const paper = section.querySelector<HTMLElement>('.ct-paper')!;

  gsap.set(bubble, { scale: 0, rotation: -20, transformOrigin: '85% 100%' });
  gsap.set(pro, { clipPath: 'inset(0 0 100% 0)', y: 24 });
  gsap.set(catTilt, { y: 120, rotation: 14, opacity: 0 });
  const intro = gsap.timeline({ scrollTrigger: { trigger: section.querySelector('.ct-cat'), start: 'top 80%', once: true } });
  intro
    .to(catTilt, { y: 0, rotation: -5, opacity: 1, duration: 0.9, ease: 'stamp' })
    .to(bubble, { scale: 1, rotation: 0, duration: 0.6, ease: 'stamp' }, '-=0.25')
    .to(pro, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 0.9, ease: 'expo.out' }, '+=0.35');

  gsap.from(paper, {
    y: 80, rotation: 3, duration: 1.1, ease: 'expo.out',
    scrollTrigger: { trigger: paper, start: 'top 85%', once: true },
  });

  // cat wobble toward the pointer
  const inner = catTilt.querySelector('img')!;
  if (!isTouch) {
    const rx = gsap.quickTo(inner, 'rotation', { duration: 0.6, ease: 'power3.out' });
    const tx = gsap.quickTo(inner, 'x', { duration: 0.6, ease: 'power3.out' });
    const ty = gsap.quickTo(inner, 'y', { duration: 0.6, ease: 'power3.out' });
    let active = false;
    ScrollTrigger.create({ trigger: section, start: 'top bottom', end: 'bottom top', onToggle: (s) => (active = s.isActive) });
    const onMove = (e: PointerEvent) => {
      if (!active) return;
      const r = catTilt.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      rx(gsap.utils.clamp(-10, 10, dx * 22));
      tx(gsap.utils.clamp(-24, 24, dx * 60));
      ty(gsap.utils.clamp(-18, 18, dy * 40));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
  } else {
    gsap.fromTo(inner, { rotation: -4 }, {
      rotation: 5, ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
    });
  }

  /* footer wordmark: letters wipe up one by one with scroll */
  const letters = footer.querySelectorAll<HTMLElement>('.ft-l');
  gsap.fromTo(letters,
    { clipPath: 'inset(120% -20% -20% -20%)', yPercent: 30 },
    {
      clipPath: 'inset(-20% -20% -20% -20%)', yPercent: 0, ease: 'none', stagger: 0.18,
      scrollTrigger: { trigger: footer, start: 'top 95%',
        // finish well before the page bottom; guard for very short viewports where the footer is tall
        end: () => `top ${Math.max(55, 105 - (footer.offsetHeight / window.innerHeight) * 100)}%`,
        scrub: 0.5, invalidateOnRefresh: true },
    },
  );
}

export const contact: Section = { render, enhance };
