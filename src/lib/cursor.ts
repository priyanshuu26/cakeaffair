// Custom cursor (dot + lagging ring) and magnetic elements. Fine pointers only.
import { gsap, finePointer, reduced } from './motion';

export function initCursor() {
  if (!finePointer) return;
  document.documentElement.classList.add('has-cursor');

  const dot = document.createElement('div');
  const ring = document.createElement('div');
  const label = document.createElement('span');
  dot.className = 'cursor-dot';
  ring.className = 'cursor-ring';
  label.className = 'cursor-label';
  ring.appendChild(label);
  document.body.append(ring, dot);

  gsap.set([dot, ring], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
  const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3' });
  const ringX = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });

  let light = false;
  window.addEventListener('pointermove', (e) => {
    dotX(e.clientX); dotY(e.clientY);
    ringX(e.clientX); ringY(e.clientY);
    // Switch to a light cursor over dark regions (e.g. the cocoa footer).
    const onDark = !!(e.target as HTMLElement | null)?.closest?.('[data-cursor-light]');
    if (onDark !== light) {
      light = onDark;
      dot.classList.toggle('is-light', light);
      ring.classList.toggle('is-light', light);
    }
  }, { passive: true });

  document.addEventListener('pointerleave', () => gsap.to([dot, ring], { opacity: 0, duration: 0.2 }));
  document.addEventListener('pointerenter', () => gsap.to([dot, ring], { opacity: 1, duration: 0.2 }));
  window.addEventListener('pointerdown', () => ring.classList.add('is-down'));
  window.addEventListener('pointerup', () => ring.classList.remove('is-down'));

  // Hover states: interactive elements grow the ring; [data-cursor] adds a label.
  const interactive = 'a, button, [role="button"], input, select, textarea, label, [data-cursor]';
  document.addEventListener('pointerover', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>(interactive);
    if (!t) return;
    const text = t.dataset.cursor ?? '';
    label.textContent = text;
    // "Drag" is shown as a small ring with arrows instead of a word.
    const drag = text === 'Drag';
    ring.classList.toggle('is-drag', drag);
    ring.classList.toggle('has-label', !!text && !drag);
    ring.classList.add('is-hover');
    if (t.matches('input, textarea, select')) ring.classList.add('is-text');
  });
  document.addEventListener('pointerout', (e) => {
    const t = (e.target as HTMLElement).closest(interactive);
    const to = (e.relatedTarget as HTMLElement | null)?.closest?.(interactive);
    if (t && t !== to) ring.classList.remove('is-hover', 'has-label', 'is-drag', 'is-text');
  });

  if (!reduced) initMagnetic();
}

/** Elements with [data-magnetic] lean toward the pointer and spring back. */
export function initMagnetic(root: ParentNode = document) {
  if (!finePointer || reduced) return;
  root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    if (el.dataset.magneticBound) return;
    el.dataset.magneticBound = '1';
    const strength = parseFloat(el.dataset.magnetic || '') || 0.35;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)' });
    });
  });
}
