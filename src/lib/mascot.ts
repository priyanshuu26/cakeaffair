// "Mac" the macaron: eyes follow the pointer, random blinks, squish on click, speech-bubble hints.
import { gsap, reduced } from './motion';

const ORIGIN = '110 226'; // svgOrigin at Mac's feet, so leaning/squishing pivots from the ground
const PUPIL_MAX = { x: 6, y: 7 };

let root: HTMLElement | null = null;
let happyTimer: gsap.core.Tween | null = null;

// Resolve lazily so setMascotHint() works even if Order's script runs before Mascot's.
const getRoot = () => (root ??= document.querySelector<HTMLElement>('[data-mascot]'));
const q = <T extends Element = SVGElement>(sel: string) => getRoot()?.querySelector<T>(sel) ?? null;
const qa = <T extends Element = SVGElement>(sel: string) => Array.from(getRoot()?.querySelectorAll<T>(sel) ?? []);

/** Show the ^ ^ face for a moment. */
function happy(ms = 1300) {
  const root = getRoot();
  if (!root) return;
  root.classList.add('is-happy');
  happyTimer?.kill();
  happyTimer = gsap.delayedCall(ms / 1000, () => root.classList.remove('is-happy'));
}

function squish() {
  const body = q('[data-mac-squish]');
  if (!body || reduced) return;
  gsap.killTweensOf(body);
  gsap.timeline()
    .to(body, { scaleX: 1.16, scaleY: 0.8, svgOrigin: ORIGIN, duration: 0.12, ease: 'power2.out' })
    .to(body, { scaleX: 0.94, scaleY: 1.1, y: -14, svgOrigin: ORIGIN, duration: 0.18, ease: 'power2.out' })
    .to(body, { scaleX: 1, scaleY: 1, y: 0, svgOrigin: ORIGIN, duration: 0.9, ease: 'elastic.out(1, 0.32)' });
}

function burstFromMac(count = 22) {
  const btn = q<HTMLElement>('[data-mascot-btn]');
  const burst = (window as any).rbBurst as ((x: number, y: number, n?: number) => void) | undefined;
  if (!btn || !burst) return;
  const r = btn.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height * 0.3, count);
}

/** Celebrate (used when the form reaches Review). */
export function mascotCheer() {
  happy(1800);
  squish();
  burstFromMac(40);
}

/** Small "hmm" wiggle, e.g. when a step has errors. */
export function mascotNudge() {
  const lean = q('[data-mac-squish]');
  if (!lean || reduced) return;
  gsap.fromTo(lean, { rotation: -5 }, { rotation: 0, svgOrigin: ORIGIN, duration: 0.8, ease: 'elastic.out(1.2, 0.3)' });
}

/** Change the speech-bubble text (aria-live polite). */
export function setMascotHint(text: string) {
  const bubble = q<HTMLElement>('[data-mascot-bubble]');
  const span = bubble?.querySelector<HTMLElement>('[data-mascot-text]');
  if (!bubble || !span || span.textContent === text) return;
  span.textContent = text;
  if (!reduced) {
    gsap.fromTo(bubble, { scale: 0.94, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)', overwrite: true });
  }
}

export function initMascot(el: HTMLElement) {
  root = el;
  const btn = q<HTMLButtonElement>('[data-mascot-btn]');
  btn?.addEventListener('click', () => {
    happy();
    squish();
    burstFromMac();
  });

  if (reduced) return; // static, friendly face. No tracking, no blinking.

  const lean = q('[data-mac-lean]')!;
  const breathe = q('[data-mac-breathe]')!;
  const eyes = qa('[data-mac-eye]');
  const pupils = qa('[data-mac-pupil]');
  const lids = qa('[data-mac-lid]');

  gsap.set(lean, { svgOrigin: ORIGIN });
  gsap.set(lids, { scaleY: 0, transformOrigin: '50% 0%' });
  gsap.to(breathe, { scaleY: 1.025, scaleX: 0.99, svgOrigin: ORIGIN, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  const px = pupils.map((p) => gsap.quickTo(p, 'x', { duration: 0.35, ease: 'power3' }));
  const py = pupils.map((p) => gsap.quickTo(p, 'y', { duration: 0.35, ease: 'power3' }));
  const rot = gsap.quickTo(lean, 'rotation', { duration: 0.9, ease: 'power3' });
  const lx = gsap.quickTo(lean, 'x', { duration: 0.9, ease: 'power3' });

  let visible = false;
  let lastActive = 0;

  function lookAt(x: number, y: number) {
    eyes.forEach((eye, i) => {
      const r = eye.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2);
      const dy = y - (r.top + r.height / 2);
      const a = Math.atan2(dy, dx);
      const t = Math.min(1, Math.hypot(dx, dy) / 220);
      px[i](Math.cos(a) * PUPIL_MAX.x * t);
      py[i](Math.sin(a) * PUPIL_MAX.y * t);
    });
    const b = btn!.getBoundingClientRect();
    const dx = x - (b.left + b.width / 2);
    const n = gsap.utils.clamp(-1, 1, dx / (window.innerWidth * 0.6));
    rot(n * 9);
    lx(n * 6);
  }

  window.addEventListener('pointermove', (e) => {
    if (!visible || e.pointerType !== 'mouse') return;
    lastActive = performance.now();
    lookAt(e.clientX, e.clientY);
  }, { passive: true });

  // Touch / pen: look at the last tap.
  window.addEventListener('pointerdown', (e) => {
    if (!visible || e.pointerType === 'mouse') return;
    lastActive = performance.now();
    lookAt(e.clientX, e.clientY);
  }, { passive: true });

  // Idle: glance around now and then when nobody is moving.
  (function idle() {
    gsap.delayedCall(gsap.utils.random(1.8, 3.6), () => {
      if (visible && performance.now() - lastActive > 3500) {
        const b = btn!.getBoundingClientRect();
        const center = Math.random() < 0.3;
        lookAt(
          b.left + b.width / 2 + (center ? 0 : gsap.utils.random(-320, 320)),
          b.top + b.height * 0.35 + (center ? 0 : gsap.utils.random(-200, 220)),
        );
      }
      idle();
    });
  })();

  // Random blinks (sometimes a double blink).
  (function blink() {
    gsap.delayedCall(gsap.utils.random(2.4, 5.8), () => {
      if (visible && !root!.classList.contains('is-happy')) {
        const tl = gsap.timeline();
        tl.to(lids, { scaleY: 1, duration: 0.07, ease: 'power2.in' })
          .to(lids, { scaleY: 0, duration: 0.12, ease: 'power2.out' });
        if (Math.random() < 0.25) tl.to(lids, { scaleY: 1, duration: 0.07, delay: 0.08 }).to(lids, { scaleY: 0, duration: 0.12 });
      }
      blink();
    });
  })();

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(el);
}
