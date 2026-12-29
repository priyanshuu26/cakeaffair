// Shared motion setup. Every component imports gsap/ScrollTrigger/lenis from here
// so plugins are registered once and smooth scroll stays in sync with ScrollTrigger.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export const reduced =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const finePointer =
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

let lenisInstance: Lenis | null = null;

function initLenis() {
  if (reduced || lenisInstance) return lenisInstance;
  lenisInstance = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
  lenisInstance.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenisInstance?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenisInstance;
}

export const lenis = typeof window !== 'undefined' ? initLenis() : null;

/** Smooth-scroll to a selector or element; falls back to native scrolling. */
export function scrollToTarget(target: string | HTMLElement, offset = 0) {
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: reduced ? 'auto' : 'smooth' });
}

/** Pause/resume page scrolling (e.g. during the preloader). */
export function lockScroll(locked: boolean) {
  if (lenis) locked ? lenis.stop() : lenis.start();
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

/** Fired once the preloader has finished (or immediately if it was skipped). */
export const INTRO_DONE = 'rb:intro-done';
export function onIntroDone(cb: () => void) {
  if ((window as any).__rbIntroDone) cb();
  else window.addEventListener(INTRO_DONE, cb, { once: true });
}
export function markIntroDone() {
  (window as any).__rbIntroDone = true;
  window.dispatchEvent(new Event(INTRO_DONE));
  ScrollTrigger.refresh();
}

export { gsap, ScrollTrigger };
