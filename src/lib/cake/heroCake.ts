// The hero cake: two blush tiers on a gold stand, raspberry drip, berries, macarons, candles.
// Plays the one orchestrated load moment, leans toward the pointer and wobbles when poked.
import { Group, Vector2, Vector3, Raycaster, Object3D } from 'three';
import { gsap } from '../motion';
import { createStage } from './stage';
import {
  makeMaterials, makeStand, makeTier, makeDrip, makeStrawberry, makeBlueberry, makeMacaron,
  makeCandle, STAND_TOP,
} from './parts';

interface Options { reduced: boolean; finePointer: boolean; host: HTMLElement }

const T1 = { r: 1.3, h: 0.95 };
const T2 = { r: 0.88, h: 0.8 };

export function initHeroCake(canvas: HTMLCanvasElement, { reduced, finePointer, host }: Options) {
  const stage = createStage(canvas, {
    fit: [3.9, 3.75],
    target: new Vector3(0, 1.72, 0),
    elevation: 0.2,
    fov: 26,
    margin: 1.04,
  }, !reduced);
  const mats = makeMaterials();

  // Hierarchy: root > tilt (pointer lean) > spin (idle turn) > stand + body (wobble)
  const tilt = new Group();
  const spin = new Group();
  stage.root.add(tilt);
  tilt.add(spin);

  const stand = makeStand(mats);
  spin.add(stand);

  const body = new Group();
  body.position.y = STAND_TOP;
  spin.add(body);

  const tier1 = makeTier(mats, T1.r, T1.h, { topBorder: true });
  const tier2 = makeTier(mats, T2.r, T2.h, { topBorder: false });
  const t1 = new Group(); t1.add(tier1.group);
  const t2 = new Group(); t2.add(tier2.group); t2.position.y = T1.h - 0.01;
  body.add(t1, t2);

  // Drip lives on the top tier.
  const drip = makeDrip(mats, T2.r, T2.h, 30);
  t2.add(drip.group);

  // Toppings on the top tier.
  const top = T2.h + 0.025;
  const toppings: Object3D[] = [];
  const place = (o: Object3D, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, parent: Group = t2) => {
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    parent.add(o);
    toppings.push(o);
    return o;
  };
  place(makeMacaron(mats, mats.macPistachio), -0.32, top + 0.02, -0.18, 1.15, 0.4, 0);
  place(makeMacaron(mats, mats.macRose), 0.22, top - 0.06, -0.3, 0.25, -0.6, 0.15);
  place(makeMacaron(mats, mats.macKesar), 0.42, top + 0.05, 0.12, 1.0, -1.1, 0);
  place(makeStrawberry(mats), -0.08, top - 0.02, 0.32, 0, 0.3, 0.35);
  place(makeStrawberry(mats), -0.46, top + 0.1, 0.22, 0, -0.7, 1.35);
  place(makeStrawberry(mats), 0.05, top + 0.12, -0.02, 0.2, 1.4, 1.5);
  [[0.24, 0.42], [0.32, 0.3], [-0.24, 0.48], [0.5, -0.24], [-0.56, -0.12], [0.14, 0.52]].forEach(([x, z]) =>
    place(makeBlueberry(mats), x, top - 0.01, z));

  // A small cluster on the lower tier ledge, front left (clear of the "Bake" overlap).
  const ledge = T1.h + 0.02;
  place(makeStrawberry(mats), -1.0, ledge + 0.1, 0.55, 0, -2.1, 1.4, t1);
  place(makeMacaron(mats, mats.macPistachio), -0.62, ledge + 0.02, 0.92, 1.25, 0.6, 0, t1);
  [[-1.06, 0.3], [-0.86, 0.72], [-0.96, 0.46]].forEach(([x, z]) => place(makeBlueberry(mats), x, ledge, z, 0, 0, 0, t1));

  // Two candles.
  const candles = [makeCandle('#E9B7B1', 0.62), makeCandle('#C9A062', 0.5)];
  candles[0].group.position.set(-0.08, top - 0.04, -0.42);
  candles[1].group.position.set(0.12, top - 0.04, -0.52);
  candles.forEach((c) => t2.add(c.group));

  /* ---------- pointer + idle motion ---------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let idle = -0.35;
  if (finePointer && !reduced) {
    host.addEventListener('pointermove', (e) => {
      const r = host.getBoundingClientRect();
      pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    }, { passive: true });
    host.addEventListener('pointerleave', () => { pointer.tx = 0; pointer.ty = 0; });
  }

  stage.onFrame((dt, t) => {
    const k = 1 - Math.exp(-dt * 4);
    pointer.x += (pointer.tx - pointer.x) * k;
    pointer.y += (pointer.ty - pointer.y) * k;
    idle += dt * 0.16;
    if (finePointer) {
      spin.rotation.y = idle + pointer.x * 0.25;
      tilt.rotation.x = pointer.y * 0.12;
      tilt.rotation.z = -pointer.x * 0.06;
    } else {
      spin.rotation.y = idle + Math.sin(t * 0.5) * 0.2;
      tilt.rotation.z = Math.sin(t * 0.7) * 0.025;
    }
    // Candle flicker.
    candles.forEach((c, i) => {
      const f = Math.sin(t * 13 + i * 2) * 0.5 + Math.sin(t * 21.7 + i) * 0.35 + Math.sin(t * 5.3 + i * 4) * 0.4;
      const s = c.flame.userData.s ?? 1;
      c.flame.scale.set(s * (1 - f * 0.04), s * (1 + f * 0.1), s * (1 - f * 0.04));
      c.flame.rotation.z = f * 0.06;
      c.light.intensity = (0.5 + f * 0.12) * s;
    });
  });

  /* ---------- poke to wobble ---------- */
  const ray = new Raycaster();
  const ndc = new Vector2();
  let wobbling = false;
  canvas.addEventListener('pointerdown', (e) => {
    if (reduced || wobbling) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, stage.camera);
    if (!ray.intersectObject(spin, true).length) return;
    wobbling = true;
    gsap.timeline({ onComplete: () => { wobbling = false; } })
      .to(body.scale, { x: 1.08, y: 0.86, z: 1.08, duration: 0.12, ease: 'power2.out' })
      .to(body.scale, { x: 1, y: 1, z: 1, duration: 1.3, ease: 'elastic.out(1.2, 0.28)' })
      .fromTo(body.rotation, { z: 0.06 }, { z: 0, duration: 1.2, ease: 'elastic.out(1, 0.25)' }, '<');
  });

  /* ---------- intro ---------- */
  function hideAll() {
    t1.position.y = 6; t2.position.y = 7;
    stand.scale.setScalar(0.001);
    drip.cap.scale.set(0.001, 1, 0.001);
    drip.drips.forEach((d) => d.scale.set(1, 0.001, 1));
    toppings.forEach((o) => { o.userData.y = o.userData.y ?? o.position.y; o.position.y += 3; o.scale.setScalar(0.001); });
    candles.forEach((c) => { c.group.scale.set(1, 0.001, 1); c.flame.userData.s = 0.001; });
  }

  // Compile every shader before the intro starts: the first-render stall would otherwise
  // make GSAP skip ahead (motion.ts disables lag smoothing for Lenis).
  const warm: Promise<void> = (async () => {
    try { await stage.renderer.compileAsync(stage.scene, stage.camera); } catch { /* fall back to lazy compile */ }
    stage.renderer.render(stage.scene, stage.camera);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  })();

  async function playIntro() {
    await warm;
    const tl = gsap.timeline({ defaults: { overwrite: 'auto' } });
    tl.fromTo(stand.scale, { x: 0.8, y: 0.001, z: 0.8 }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'expo.out' }, 0);
    const drop = (g: Group, to: number, at: number) => {
      tl.fromTo(g.position, { y: to + 4.5 }, { y: to, duration: 0.55, ease: 'power3.in' }, at)
        .to(g.scale, { x: 1.1, y: 0.8, z: 1.1, duration: 0.09, ease: 'power1.out' })
        .to(g.scale, { x: 1, y: 1, z: 1, duration: 1.2, ease: 'elastic.out(1.1, 0.3)' });
    };
    drop(t1, 0, 0.2);
    drop(t2, T1.h - 0.01, 0.62);
    // The drip pours from the centre and runs down the sides.
    tl.to(drip.cap.scale, { x: 1, z: 1, duration: 0.7, ease: 'power2.out' }, 1.25);
    drip.drips.forEach((d, i) => tl.to(d.scale, { y: 1, duration: 0.9 + (i % 5) * 0.12, ease: 'power2.out' }, 1.55 + (i % 7) * 0.05));
    // Toppings tumble on, then the candles rise and light.
    toppings.forEach((o, i) => {
      const at = 1.7 + i * 0.07;
      tl.set(o.scale, { x: 1, y: 1, z: 1 }, at);
      tl.fromTo(o.position, { y: o.userData.y + 2.4 }, { y: o.userData.y, duration: 0.75, ease: 'bounce.out' }, at);
      tl.from(o.rotation, { y: o.rotation.y + 1.8, duration: 0.9, ease: 'power3.out' }, at);
    });
    candles.forEach((c, i) => {
      tl.to(c.group.scale, { y: 1, duration: 0.7, ease: 'back.out(2)' }, 2.6 + i * 0.12);
      tl.to(c.flame.userData, { s: 1, duration: 0.5, ease: 'back.out(3)' }, 3.05 + i * 0.15);
    });
    return tl;
  }

  function showFinal() {
    candles.forEach((c) => { c.flame.userData.s = 1; });
    stage.renderOnce();
  }

  if (reduced) showFinal();
  else hideAll();

  return { stage, playIntro, showFinal };
}
