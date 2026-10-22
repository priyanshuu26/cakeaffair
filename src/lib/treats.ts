// Matter.js "treat box": SVG treats are DOM elements, physics bodies drive their transforms.
// - Mouse/pen: grab, drag and throw (our own pointer handling, so wheel/touch scrolling is untouched).
// - Touch: tap a treat to make it hop, tap empty space to drop one in. No touch capture.
// - The engine only runs while the box is on screen; sleeping bodies skip DOM writes.
// @ts-ignore matter-js ships without types
import Matter from 'matter-js';
import { treats, type TreatArt } from '../components/treats/art';

type MBody = any;

interface Live {
  body: MBody;
  el: HTMLElement;
  w: number;
  h: number;
  ox: number; // offset from centre of mass to drawing centre (local frame)
  oy: number;
  dying?: boolean;
}

interface Options {
  onCount?: (n: number) => void;
}

export function initTreatBox(box: HTMLElement, opts: Options = {}) {
  const { Engine, Bodies, Body, Composite, Constraint, Query, Sleeping } = Matter;
  const mobile = () => window.matchMedia('(max-width: 759px)').matches;
  const cap = () => (mobile() ? 18 : 40);
  const scale = () => (mobile() ? 0.7 : 1);

  const engine = Engine.create({ enableSleeping: true });
  engine.gravity.y = 1;
  engine.positionIterations = 8;
  engine.velocityIterations = 6;
  const world = engine.world;

  const live: Live[] = [];
  let W = box.clientWidth;
  let H = box.clientHeight;

  // Walls: floor, sides and a high ceiling so throws come back down.
  const T = 200;
  const wallOpts = { isStatic: true, friction: 0.6, restitution: 0.2 };
  const floor = Bodies.rectangle(W / 2, H + T / 2, W * 3, T, wallOpts);
  const left = Bodies.rectangle(-T / 2, H / 2 - 600, T, H * 2 + 1600, wallOpts);
  const right = Bodies.rectangle(W + T / 2, H / 2 - 600, T, H * 2 + 1600, wallOpts);
  const ceil = Bodies.rectangle(W / 2, -900, W * 3, T, wallOpts);
  Composite.add(world, [floor, left, right, ceil]);

  function layoutWalls() {
    W = box.clientWidth;
    H = box.clientHeight;
    Body.setPosition(floor, { x: W / 2, y: H + T / 2 });
    Body.setPosition(left, { x: -T / 2, y: H / 2 - 600 });
    Body.setPosition(right, { x: W + T / 2, y: H / 2 - 600 });
    Body.setPosition(ceil, { x: W / 2, y: -900 });
    for (const t of live) {
      const p = t.body.position;
      const x = Math.min(Math.max(p.x, t.w / 2), W - t.w / 2);
      const y = Math.min(p.y, H - t.h / 2);
      if (x !== p.x || y !== p.y) {
        Sleeping.set(t.body, false);
        Body.setPosition(t.body, { x, y });
      }
    }
  }

  function makeBody(art: TreatArt, x: number, y: number, s: number) {
    // Parts are given in viewBox units around the drawing's centre.
    const cx = art.w / 2, cy = art.h / 2;
    const phys = { restitution: 0.32, friction: 0.35, frictionAir: 0.012, density: 0.0016 };
    const parts = art.parts.map((p) => {
      const px = x + (p.x - cx) * s;
      const py = y + (p.y - cy) * s;
      if (p.type === 'circle') return Bodies.circle(px, py, p.r * s, phys);
      return Bodies.rectangle(px, py, p.w * s, p.h * s, {
        ...phys,
        chamfer: p.chamfer ? { radius: p.chamfer * s } : undefined,
      });
    });
    const body = parts.length === 1 ? parts[0] : Body.create({ parts, ...phys });
    return { body, ox: x - body.position.x, oy: y - body.position.y };
  }

  function spawn(art: TreatArt, x: number, y: number) {
    const s = scale();
    const w = art.w * s, h = art.h * s;
    const { body, ox, oy } = makeBody(art, x, y, s);
    Body.setAngle(body, (Math.random() - 0.5) * 1.2);
    Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.12);
    Body.setVelocity(body, { x: (Math.random() - 0.5) * 3, y: 2 + Math.random() * 2 });

    const el = document.createElement('div');
    el.className = 'treat';
    el.dataset.treat = art.id;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.innerHTML = art.svg;
    box.appendChild(el);

    const t: Live = { body, el, w, h, ox, oy };
    (body as any).__treat = t;
    live.push(t);
    Composite.add(world, body);
    render(t);

    // Keep within the cap by letting the oldest treats fade away.
    const alive = live.filter((l) => !l.dying);
    if (alive.length > cap()) retire(alive[0]);
    opts.onCount?.(live.filter((l) => !l.dying).length);
  }

  function retire(t: Live) {
    t.dying = true;
    t.el.classList.add('is-leaving');
    window.setTimeout(() => {
      Composite.remove(world, t.body);
      t.el.remove();
      const i = live.indexOf(t);
      if (i >= 0) live.splice(i, 1);
    }, 450);
  }

  let order: TreatArt[] = [];
  function nextArt() {
    if (!order.length) order = [...treats].sort(() => Math.random() - 0.5);
    return order.pop()!;
  }

  let pending = 0; // treats scheduled but not yet spawned
  function dropBatch(n?: number) {
    const count = n ?? (mobile() ? 7 : 12);
    for (let i = 0; i < count; i++) {
      pending++;
      window.setTimeout(() => {
        pending--;
        const art = nextArt();
        const s = scale();
        const pad = (art.w * s) / 2 + 6;
        const x = pad + Math.random() * Math.max(1, W - pad * 2);
        spawn(art, x, -art.h * s - Math.random() * 80);
        wake();
      }, i * 140);
    }
  }

  function render(t: Live) {
    const { position: p, angle } = t.body;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const x = p.x + t.ox * cos - t.oy * sin;
    const y = p.y + t.ox * sin + t.oy * cos;
    t.el.style.transform = `translate3d(${(x - t.w / 2).toFixed(1)}px, ${(y - t.h / 2).toFixed(1)}px, 0) rotate(${angle.toFixed(4)}rad)`;
  }

  // --- Loop (only while visible) ---
  let raf = 0;
  let visible = false;
  let last = 0;
  function frame(now: number) {
    raf = 0;
    if (!visible) return;
    const dt = Math.min(now - (last || now), 1000 / 60) || 1000 / 60;
    last = now;
    Engine.update(engine, dt);
    let awake = 0;
    for (const t of live) {
      if (!t.body.isSleeping) {
        awake++;
        render(t);
      }
    }
    // Stop ticking once everything has settled; any interaction wakes the loop.
    if (awake === 0 && !drag && pending === 0) return;
    raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (visible && !raf) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  // --- Pointer: mouse/pen drag-and-throw ---
  let drag: { c: MBody; id: number } | null = null;
  let lastPointerType = 'mouse';
  const local = (e: PointerEvent | MouseEvent) => {
    const r = box.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const bodiesAt = (pt: { x: number; y: number }) =>
    Query.point(live.filter((l) => !l.dying).map((l) => l.body), pt);

  box.addEventListener('pointerdown', (e) => {
    lastPointerType = e.pointerType;
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const pt = local(e);
    const hit = bodiesAt(pt)[0];
    if (!hit) return;
    const body = hit.parent || hit;
    e.preventDefault();
    Sleeping.set(body, false);
    const c = Constraint.create({
      pointA: pt,
      bodyB: body,
      pointB: { x: pt.x - body.position.x, y: pt.y - body.position.y },
      stiffness: 0.18,
      damping: 0.08,
      length: 0,
    });
    Composite.add(world, c);
    drag = { c, id: e.pointerId };
    box.setPointerCapture(e.pointerId);
    box.classList.add('is-grabbing');
    body.__treat?.el.classList.add('is-held');
    wake();
  });
  box.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const pt = local(e);
    drag.c.pointA = pt;
    Sleeping.set(drag.c.bodyB, false);
  });
  const release = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.c.bodyB.__treat?.el.classList.remove('is-held');
    Composite.remove(world, drag.c);
    drag = null;
    box.classList.remove('is-grabbing');
  };
  box.addEventListener('pointerup', release);
  box.addEventListener('pointercancel', release);

  // --- Touch: tap to hop or add ---
  box.addEventListener('click', (e) => {
    if (lastPointerType === 'mouse' || lastPointerType === 'pen') return;
    const pt = local(e);
    const hit = bodiesAt(pt)[0];
    if (hit) {
      const body = hit.parent || hit;
      Sleeping.set(body, false);
      Body.setVelocity(body, { x: (Math.random() - 0.5) * 6, y: -12 });
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.4);
    } else {
      const art = nextArt();
      spawn(art, Math.min(Math.max(pt.x, 30), W - 30), -art.h * scale());
    }
    wake();
  });

  // --- Visibility + resize ---
  let started = false;
  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !started && entry.intersectionRatio > 0.2) {
        started = true;
        dropBatch(mobile() ? 13 : 24);
      }
      if (visible) wake();
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    },
    { threshold: [0, 0.25] },
  );
  io.observe(box);

  const ro = new ResizeObserver(() => {
    layoutWalls();
    for (const t of live) render(t);
    wake();
  });
  ro.observe(box);

  return {
    drop: () => { dropBatch(); wake(); },
    count: () => live.filter((l) => !l.dying).length,
  };
}
