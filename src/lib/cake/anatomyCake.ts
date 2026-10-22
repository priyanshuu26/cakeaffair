// The anatomy cake: the same procedural kit, built as a single cut tier (a wedge removed so the
// layers show), which explodes vertically into sponge, filling, frosting and finish as the
// visitor scrolls. Driven by setProgress(0..1); the active step is emphasised, others recede.
import { Group, Vector3, Color, Mesh, LatheGeometry, ShapeGeometry, Shape, Vector2, MeshPhysicalMaterial, MeshStandardMaterial, DoubleSide, Material } from 'three';
import { createStage } from './stage';
import {
  makeMaterials, makeStand, makeCutLayer, makeDrip, makeStrawberry, makeBlueberry, makeMacaron,
  makeCandle, shellBorder, crumbTexture, STAND_TOP, PALETTE,
} from './parts';

const R = 1.2;
const SPONGE = 0.42;
const FILL = 0.13;
const T = 0.06; // frosting thickness
const RR = 0.12;
const GAP = Math.PI / 2.6;
const BG = new Color('#F3E4D3');

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Camera keyframes: [progress, target y, frame height]. */
const CAM: [number, number, number][] = [
  [0.0, 1.75, 3.8],
  [0.2, 3.2, 6.8],
  [0.32, 2.1, 3.5],
  [0.52, 2.1, 3.3],
  [0.72, 4.3, 3.3],
  [0.9, 5.6, 3.1],
  [1.0, 3.25, 6.9],
];

export const STEP_EDGES = [0.22, 0.42, 0.62, 0.82];

export function initAnatomyCake(canvas: HTMLCanvasElement, { reduced, narrow }: { reduced: boolean; narrow: boolean }) {
  const stage = createStage(canvas, {
    fit: [3.4, 3.9], target: new Vector3(0, 1.85, 0), elevation: 0.3, fov: 26, margin: 1.06,
  }, !reduced);
  const mats = makeMaterials();
  const spin = new Group();
  stage.root.add(spin);
  spin.add(makeStand(mats, 1.55));

  const cake = new Group();
  cake.position.y = STAND_TOP;
  spin.add(cake);

  // --- Layers ---
  const spongeSide = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, map: crumbTexture('#E9C48C', '#C2904F', '#F7DDB0', 700) });
  const spongeFace = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, side: DoubleSide, map: crumbTexture('#EBC891', '#B98543', '#F8E2BA', 1400) });
  const fillSide = new MeshPhysicalMaterial({ color: '#F4CFCB', roughness: 0.5, sheen: 0.8, sheenColor: new Color('#ffffff') });
  const fillFace = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.6, side: DoubleSide, map: crumbTexture('#F7D7D2', '#B23A4C', '#FFF4F0', 520) });

  const sponge = new Group();
  const filling = new Group();
  const spongeLayers: Group[] = [];
  const fillLayers: Group[] = [];
  let y = 0;
  for (let i = 0; i < 3; i++) {
    const s = makeCutLayer(R, SPONGE, GAP, spongeSide, spongeFace);
    s.position.y = y; s.userData.base = y; s.userData.off = i * 0.4;
    sponge.add(s); spongeLayers.push(s);
    y += SPONGE;
    if (i < 2) {
      const f = makeCutLayer(R - 0.03, FILL, GAP, fillSide, fillFace);
      f.position.y = y; f.userData.base = y; f.userData.off = i * 0.4 + 0.2;
      filling.add(f); fillLayers.push(f);
      // Berries tucked into the filling at the cut face.
      for (let k = 0; k < 4; k++) {
        const b = makeBlueberry(mats);
        const side = k % 2 ? 1 : -1;
        const a = side * (GAP / 2 + 0.02);
        const rr = 0.25 + (k >> 1) * 0.45 + i * 0.12;
        b.position.set(Math.sin(a) * rr, 0.0, Math.cos(a) * rr);
        b.scale.setScalar(0.9);
        f.add(b);
      }
      y += FILL;
    }
  }
  const stackH = y; // 1.52

  // Frosting: a hollow buttercream shell, cut, with an L-shaped cut face.
  const frosting = new Group();
  const prof: Vector2[] = [new Vector2(R + 0.005, 0), new Vector2(R + T, 0), new Vector2(R + T, stackH + T - RR)];
  for (let i = 1; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    prof.push(new Vector2(R + T - RR + Math.cos(a) * RR, stackH + T - RR + Math.sin(a) * RR));
  }
  prof.push(new Vector2(0, stackH + T), new Vector2(0, stackH + 0.005), new Vector2(R + 0.005, stackH + 0.005));
  const frostMat = mats.buttercream.clone();
  const shell = new Mesh(new LatheGeometry(prof, 128, GAP / 2, Math.PI * 2 - GAP), frostMat);
  const faceShape = new Shape(prof);
  const faceGeo = new ShapeGeometry(faceShape, 4);
  for (const th of [GAP / 2, -GAP / 2]) {
    const face = new Mesh(faceGeo, frostMat);
    face.rotation.y = th - Math.PI / 2;
    frosting.add(face);
  }
  frosting.add(shell);
  const baseShell = shellBorder(R + T + 0.01, 0.06, mats.buttercreamDeep);
  baseShell.position.y = 0.045;
  frosting.add(baseShell);
  frosting.traverse((m) => { if ((m as Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; } });

  // Finish: glaze drip, piped border, berries, macarons, a candle.
  const finish = new Group();
  const H = stackH + T;
  const drip = makeDrip(mats, R + T, H, 20, GAP + 0.15, 11);
  finish.add(drip.group);
  const top = H + 0.03;
  const add = (o: Group, x: number, yy: number, z: number, rx = 0, ry = 0, rz = 0) => {
    o.position.set(x, yy, z); o.rotation.set(rx, ry, rz); finish.add(o);
  };
  add(makeMacaron(mats, mats.macPistachio), -0.45, top + 0.02, -0.3, 1.15, 0.4, 0);
  add(makeMacaron(mats, mats.macRose), 0.4, top - 0.05, -0.4, 0.2, -0.6, 0.12);
  add(makeStrawberry(mats), -0.1, top + 0.11, -0.05, 0.2, 1.4, 1.5);
  add(makeStrawberry(mats), 0.55, top - 0.02, 0.05, 0, 0.3, 0.3);
  add(makeStrawberry(mats), -0.68, top + 0.1, 0.18, 0, -0.7, 1.35);
  [[0.2, -0.62], [-0.2, -0.7], [0.72, -0.3], [-0.85, -0.2], [0.3, 0.25]].forEach(([x, z]) => add(makeBlueberry(mats), x, top - 0.01, z));
  const candle = makeCandle('#E9B7B1', 0.6);
  candle.group.position.set(0.05, top - 0.04, -0.62);
  finish.add(candle.group);

  cake.add(sponge, filling, frosting, finish);

  // Explode offsets (added to assembled heights).
  const spongeTop = stackH + 0.8; // top of the exploded sponge stack
  frosting.userData.off = spongeTop + 0.28;
  finish.userData.off = frosting.userData.off + 0.45;

  // Per-group materials so each step can recede independently.
  const groups = [sponge, filling, frosting, finish];
  const groupMats: { m: Material & { color: Color }; base: Color }[][] = groups.map((g) => {
    const seen = new Map<string, Material>();
    const list: { m: Material & { color: Color }; base: Color }[] = [];
    g.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const src = mesh.material as Material & { color?: Color };
      if (!src.color || (src as any).isMeshBasicMaterial) return;
      let m = seen.get(src.uuid);
      if (!m) {
        m = src.clone();
        seen.set(src.uuid, m);
        list.push({ m: m as Material & { color: Color }, base: (m as any).color.clone() });
      }
      mesh.material = m;
    });
    return list;
  });
  const emph = [1, 1, 1, 1];

  let target = 0;
  let p = 0;
  const camTarget = new Vector3();

  function apply(dt: number, t: number) {
    const k = dt ? 1 - Math.exp(-dt * 6) : 1;
    p += (target - p) * k;
    const e = smooth(0.0, 0.2, p);
    spongeLayers.forEach((s) => (s.position.y = s.userData.base + s.userData.off * e));
    fillLayers.forEach((f) => (f.position.y = f.userData.base + f.userData.off * e));
    frosting.position.y = frosting.userData.off * e;
    finish.position.y = finish.userData.off * e;

    // Active step emphasis.
    const step = p < STEP_EDGES[0] - 0.04 ? -1 : STEP_EDGES.filter((edge) => p >= edge - 0.04).length - 1;
    groups.forEach((g, i) => {
      const want = step === -1 || step === i ? 1 : 0;
      emph[i] += (want - emph[i]) * k;
      const s = 1 + (step === i ? 0.035 : 0) * emph[i];
      g.scale.set(s, 1, s);
      const mix = (1 - emph[i]) * 0.62;
      groupMats[i].forEach(({ m, base }) => m.color.copy(base).lerp(BG, mix));
    });

    // Camera follows the active layer.
    let i = 0;
    while (i < CAM.length - 2 && p > CAM[i + 1][0]) i++;
    const [p0, y0, h0] = CAM[i];
    const [p1, y1, h1] = CAM[i + 1];
    const u = smooth(p0, p1, p);
    camTarget.set(0, y0 + (y1 - y0) * u, 0);
    const fh = h0 + (h1 - h0) * u;
    stage.setFit([narrow ? 3.3 : 3.5, fh], camTarget);

    spin.rotation.y = Math.sin(p * Math.PI * 1.5) * 0.45 + (reduced ? 0 : Math.sin(t * 0.35) * 0.06) - 0.2;

    const f = Math.sin(t * 13) * 0.5 + Math.sin(t * 21.7) * 0.35;
    candle.flame.scale.set(1 - f * 0.04, 1 + f * 0.1, 1 - f * 0.04);
    candle.light.intensity = 0.5 + f * 0.12;
  }
  stage.onFrame(apply);

  return {
    stage,
    setProgress(v: number, instant = false) {
      target = v;
      if (instant) { p = v; emph.fill(1); }
      if (reduced) stage.renderOnce();
    },
  };
}
