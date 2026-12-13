import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, CustomEase);
CustomEase.create('stamp', 'M0,0 C0.2,0 0.3,1.35 0.55,1.12 0.75,0.95 0.85,1 1,1');

export const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

let lenis: Lenis | null = null;

export function initSmoothScroll(): Lenis | null {
  if (prefersReducedMotion) return null;
  lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function getLenis() { return lenis; }

/** Scroll to an in-page target, works with or without Lenis. */
export function scrollToTarget(target: string | HTMLElement) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  // Absolute target from the live layout: Lenis' own element math adds its internal scroll value,
  // which can lag behind a native jump (focus/scrollIntoView) and land the page short.
  if (lenis) lenis.scrollTo(Math.round(el.getBoundingClientRect().top + window.scrollY), { duration: 1.4 });
  else el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
}

/** Split an element's text into word + char spans for animation. Keeps a visually hidden copy of the original text for screen readers. */
export function splitChars(el: HTMLElement): HTMLElement[] {
  const text = el.textContent ?? '';
  el.textContent = '';
  // Screen-reader copy of the original text (aria-label is not allowed on generic spans).
  const sr = document.createElement('span');
  sr.className = 'sr-only'; sr.textContent = text.trim();
  el.appendChild(sr);
  const chars: HTMLElement[] = [];
  text.split(/(\s+)/).forEach((word) => {
    if (/^\s+$/.test(word)) { el.appendChild(document.createTextNode(' ')); return; }
    if (!word) return;
    const w = document.createElement('span');
    w.className = 'w'; w.setAttribute('aria-hidden', 'true');
    w.style.display = 'inline-block'; w.style.whiteSpace = 'nowrap';
    for (const ch of word) {
      const c = document.createElement('span');
      c.className = 'c'; c.textContent = ch; c.style.display = 'inline-block';
      w.appendChild(c); chars.push(c);
    }
    el.appendChild(w);
  });
  return chars;
}

export { gsap, ScrollTrigger };
