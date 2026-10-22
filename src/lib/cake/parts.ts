// Procedural cake parts built from Three.js primitives (lathes, capsules, instanced beads).
// Every builder returns a Group whose origin sits at the part's base so it can squash
// onto whatever it rests on.
import {
  Group, Mesh, InstancedMesh, Object3D, LatheGeometry, SphereGeometry, CylinderGeometry,
  CapsuleGeometry, ConeGeometry, PlaneGeometry, TorusGeometry, Vector2, MeshPhysicalMaterial,
  MeshStandardMaterial, MeshBasicMaterial, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace,
  RepeatWrapping, DoubleSide, AdditiveBlending, Color, PointLight, MathUtils, BufferGeometry,
} from 'three';

/* ---------- palette ---------- */
export const PALETTE = {
  rose: '#E9B7B1',
  roseDeep: '#DE9F9A',
  cream: '#FFF3E6',
  gilt: '#B88A4A',
  raspberry: '#8E2B40',
  strawberry: '#C42A3A',
  blueberry: '#3A3D66',
  leaf: '#5E7F4A',
  pistachio: '#B5C4A5',
  kesar: '#EFCF8F',
  macRose: '#F2C3C9',
  sponge: '#EAC58C',
  spongeDark: '#C99657',
  jam: '#B23A4C',
};

/* ---------- materials ---------- */
export function makeMaterials() {
  const buttercream = new MeshPhysicalMaterial({
    color: PALETTE.rose, roughness: 0.62, sheen: 1, sheenColor: new Color('#FFE9E4'),
    sheenRoughness: 0.45, side: DoubleSide,
  });
  const buttercreamDeep = buttercream.clone();
  buttercreamDeep.color = new Color(PALETTE.roseDeep);
  const cream = new MeshPhysicalMaterial({
    color: PALETTE.cream, roughness: 0.55, sheen: 0.8, sheenColor: new Color('#ffffff'), sheenRoughness: 0.5,
    side: DoubleSide,
  });
  const gold = new MeshPhysicalMaterial({
    color: '#C9A062', metalness: 1, roughness: 0.24, clearcoat: 0.4, clearcoatRoughness: 0.2, side: DoubleSide,
  });
  const glaze = new MeshPhysicalMaterial({
    color: PALETTE.raspberry, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.04,
    sheen: 0.3, sheenColor: new Color('#ff9fb0'), side: DoubleSide,
  });
  const strawberry = new MeshPhysicalMaterial({
    color: PALETTE.strawberry, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15,
    bumpMap: seedTexture(), bumpScale: 1.2,
  });
  const leaf = new MeshStandardMaterial({ color: PALETTE.leaf, roughness: 0.6, side: DoubleSide });
  const blueberry = new MeshPhysicalMaterial({
    color: PALETTE.blueberry, roughness: 0.55, sheen: 1, sheenColor: new Color('#9aa6d6'), sheenRoughness: 0.3,
  });
  const macaron = (c: string) => new MeshPhysicalMaterial({
    color: c, roughness: 0.7, sheen: 0.6, sheenColor: new Color('#ffffff'), sheenRoughness: 0.6, side: DoubleSide,
  });
  return {
    buttercream, buttercreamDeep, cream, gold, glaze, strawberry, leaf, blueberry,
    macPistachio: macaron(PALETTE.pistachio),
    macKesar: macaron(PALETTE.kesar),
    macRose: macaron(PALETTE.macRose),
    ganache: new MeshPhysicalMaterial({ color: '#5A2E22', roughness: 0.35, clearcoat: 0.5 }),
  };
}
export type Materials = ReturnType<typeof makeMaterials>;

function seedTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const px = x * 16 + (y % 2) * 8 + 4;
      const py = y * 16 + 6;
      g.fillStyle = '#3a3a3a';
      g.beginPath(); g.ellipse(px, py, 2.2, 3, 0, 0, Math.PI * 2); g.fill();
    }
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(2, 1);
  return t;
}

/** Porous sponge crumb for the cut faces in the anatomy cake. */
export function crumbTexture(base: string, dark: string, light: string, speck = 900) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < speck; i++) {
    const r = Math.random() * 2.6 + 0.5;
    g.fillStyle = Math.random() < 0.6 ? dark : light;
    g.globalAlpha = 0.25 + Math.random() * 0.35;
    g.beginPath();
    g.ellipse(Math.random() * 256, Math.random() * 256, r * 1.3, r, Math.random() * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

const shadowy = <T extends Object3D>(o: T, cast = true, receive = true) => {
  o.traverse((m) => { if ((m as Mesh).isMesh) { m.castShadow = cast; m.receiveShadow = receive; } });
  return o;
};

/* ---------- gold cake stand ---------- */
export const STAND_TOP = 0.9;
export function makeStand(mats: Materials, radius = 1.78) {
  const k = radius / 1.78;
  const pts = [
    [0, 0], [0.8, 0], [0.82, 0.03], [0.8, 0.07], [0.64, 0.11], [0.44, 0.18], [0.3, 0.28],
    [0.2, 0.4], [0.15, 0.5], [0.14, 0.56], [0.2, 0.6], [0.22, 0.64], [0.16, 0.68], [0.14, 0.71],
    [0.24, 0.76], [0.6, 0.8], [1.2, 0.815], [1.66, 0.83], [1.76, 0.86], [1.78, 0.9], [1.74, 0.93],
    [1.62, 0.915], [1.0, 0.9], [0, 0.9],
  ].map(([x, y]) => new Vector2(x * (x > 0.9 ? k : 1), y));
  const geo = new LatheGeometry(pts, 112);
  const stand = new Mesh(geo, mats.gold);
  // Beaded gilt rim along the plate edge.
  const beads = beadRing(radius * 0.985, 0.028, mats.gold, 1.0);
  beads.position.y = 0.885;
  const g = new Group();
  g.add(stand, beads);
  return shadowy(g, true, true);
}

/* ---------- buttercream tier ---------- */
export function tierProfile(r: number, h: number, rr = 0.12) {
  const pts: Vector2[] = [new Vector2(0, 0), new Vector2(r - 0.01, 0), new Vector2(r, 0.02)];
  pts.push(new Vector2(r, h - rr));
  for (let i = 1; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    pts.push(new Vector2(r - rr + Math.cos(a) * rr, h - rr + Math.sin(a) * rr));
  }
  pts.push(new Vector2(0, h));
  return pts;
}

export function beadRing(R: number, b: number, mat: MeshPhysicalMaterial | MeshStandardMaterial, squash = 0.85) {
  const n = Math.max(12, Math.round((Math.PI * 2 * R) / (b * 1.7)));
  const geo = new SphereGeometry(1, 14, 10);
  const inst = new InstancedMesh(geo, mat, n);
  const d = new Object3D();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    d.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
    d.rotation.set(0, a, 0);
    d.scale.set(b * 1.15, b * squash, b);
    d.updateMatrix();
    inst.setMatrixAt(i, d.matrix);
  }
  inst.castShadow = true;
  inst.receiveShadow = true;
  return inst;
}

/** A shell-piped border: teardrop shells leaning in one direction. */
export function shellBorder(R: number, b: number, mat: MeshPhysicalMaterial) {
  const n = Math.max(14, Math.round((Math.PI * 2 * R) / (b * 1.45)));
  const geo = new SphereGeometry(1, 16, 12);
  // Turn the sphere into a teardrop shell: stretch one side along local x.
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    if (x > 0) pos.setX(i, x * (1 + 0.9 * x));
  }
  geo.computeVertexNormals();
  const inst = new InstancedMesh(geo, mat, n);
  const d = new Object3D();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    d.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
    d.rotation.set(0, a - Math.PI / 2, 0.25);
    d.scale.set(b * 1.05, b * 0.82, b * 0.9);
    d.updateMatrix();
    inst.setMatrixAt(i, d.matrix);
  }
  inst.castShadow = true;
  inst.receiveShadow = true;
  return inst;
}

export interface Tier { group: Group; body: Mesh; r: number; h: number }
export function makeTier(mats: Materials, r: number, h: number, opts: { topBorder?: boolean; baseBorder?: boolean } = {}): Tier {
  const group = new Group();
  const body = new Mesh(new LatheGeometry(tierProfile(r, h), 128), mats.buttercream);
  group.add(body);
  if (opts.baseBorder !== false) {
    const base = shellBorder(r + 0.015, 0.06, mats.buttercreamDeep);
    base.position.y = 0.045;
    group.add(base);
  }
  if (opts.topBorder) {
    const top = shellBorder(r - 0.07, 0.05, mats.cream);
    top.position.y = h + 0.03;
    group.add(top);
  }
  shadowy(group);
  return { group, body, r, h };
}

/* ---------- glossy drip ---------- */
export interface Drip { group: Group; cap: Mesh; drips: Mesh[] }
/**
 * Glaze cap over the top of a tier plus drips running down the side.
 * `gap` (radians) leaves an opening centred on +z (for cut cakes).
 */
export function makeDrip(mats: Materials, r: number, h: number, count = 26, gap = 0, seed = 7): Drip {
  const group = new Group();
  const rr = 0.12;
  const t = 0.028;
  const pts: Vector2[] = [new Vector2(r - 0.02, h - rr - 0.07), new Vector2(r + t, h - rr - 0.05)];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    pts.push(new Vector2(r - rr + Math.cos(a) * (rr + t), h - rr + Math.sin(a) * (rr + t)));
  }
  pts.push(new Vector2(0, h + t));
  const phiStart = gap / 2;
  const cap = new Mesh(new LatheGeometry(pts, 128, phiStart, Math.PI * 2 - gap), mats.glaze);
  group.add(cap);

  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const drips: Mesh[] = [];
  for (let i = 0; i < count; i++) {
    const a = phiStart + ((i + 0.5 + (rnd() - 0.5) * 0.5) / count) * (Math.PI * 2 - gap);
    // Mostly short drips with the odd long run, like a real pour.
    const u = rnd();
    const len = u > 0.82 ? h * (0.45 + rnd() * 0.2) : 0.05 + Math.pow(rnd(), 1.4) * h * 0.32;
    const rad = 0.034 + rnd() * 0.016;
    const geo = new CapsuleGeometry(rad, len, 6, 14);
    geo.translate(0, -len / 2, 0);
    // Fatter bulb at the bottom of each drip.
    const p = geo.attributes.position;
    for (let v = 0; v < p.count; v++) {
      const y = p.getY(v);
      const k = MathUtils.clamp((-y - len * 0.55) / (len * 0.45 + rad), 0, 1);
      const sw = 1 + k * 0.28;
      p.setX(v, p.getX(v) * sw);
      p.setZ(v, p.getZ(v) * sw * 0.8);
    }
    geo.computeVertexNormals();
    const m = new Mesh(geo, mats.glaze);
    m.position.set(Math.sin(a) * (r + 0.006), h - rr - 0.02, Math.cos(a) * (r + 0.006));
    m.rotation.y = a;
    group.add(m);
    drips.push(m);
  }
  shadowy(group);
  return { group, cap, drips };
}

/* ---------- toppings ---------- */
const strawberryGeo = (() => {
  let g: LatheGeometry | null = null;
  return () => g ??= new LatheGeometry([
    [0, 0], [0.035, 0.012], [0.075, 0.05], [0.108, 0.1], [0.125, 0.15], [0.124, 0.19],
    [0.108, 0.225], [0.07, 0.245], [0.025, 0.25], [0, 0.25],
  ].map(([x, y]) => new Vector2(x, y)), 32);
})();

export function makeStrawberry(mats: Materials) {
  const g = new Group();
  const body = new Mesh(strawberryGeo(), mats.strawberry);
  g.add(body);
  const leafGeo = new ConeGeometry(0.035, 0.13, 6, 1);
  leafGeo.translate(0, 0.065, 0);
  for (let i = 0; i < 6; i++) {
    const l = new Mesh(leafGeo, mats.leaf);
    const a = (i / 6) * Math.PI * 2;
    l.position.set(Math.sin(a) * 0.03, 0.245, Math.cos(a) * 0.03);
    l.rotation.set(Math.PI / 2 - 0.35, a, 0, 'YXZ');
    l.scale.set(1, 1, 0.25);
    g.add(l);
  }
  const stem = new Mesh(new CylinderGeometry(0.008, 0.012, 0.06, 6), mats.leaf);
  stem.position.y = 0.27;
  g.add(stem);
  return shadowy(g);
}

export function makeBlueberry(mats: Materials) {
  const m = new Mesh(new SphereGeometry(0.058, 20, 14), mats.blueberry);
  m.scale.set(1, 0.9, 1);
  m.position.y = 0.05;
  const g = new Group();
  g.add(m);
  return shadowy(g);
}

const shellGeo = (() => {
  let g: LatheGeometry | null = null;
  return () => g ??= new LatheGeometry([
    [0, 0], [0.15, 0], [0.165, 0.012], [0.162, 0.03], [0.148, 0.055], [0.11, 0.077], [0.05, 0.088], [0, 0.09],
  ].map(([x, y]) => new Vector2(x, y)), 40);
})();

export function makeMacaron(mats: Materials, shell: MeshPhysicalMaterial) {
  const g = new Group();
  const top = new Mesh(shellGeo(), shell);
  top.position.y = 0.13;
  const bottom = new Mesh(shellGeo(), shell);
  bottom.rotation.x = Math.PI;
  bottom.position.y = 0.09;
  const feet = new Mesh(new TorusGeometry(0.152, 0.012, 8, 40), shell);
  feet.rotation.x = Math.PI / 2;
  feet.position.y = 0.132;
  const feet2 = feet.clone();
  feet2.position.y = 0.088;
  const filling = new Mesh(new CylinderGeometry(0.138, 0.138, 0.045, 40), mats.cream);
  filling.position.y = 0.11;
  g.add(top, bottom, feet, feet2, filling);
  return shadowy(g);
}

/* ---------- candles ---------- */
function stripeTexture(a: string, b: string) {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = a;
  g.fillRect(0, 0, 64, 256);
  g.fillStyle = b;
  for (let y = -64; y < 320; y += 36) {
    g.beginPath();
    g.moveTo(0, y); g.lineTo(64, y + 40); g.lineTo(64, y + 52); g.lineTo(0, y + 12);
    g.closePath(); g.fill();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,214,150,0.9)');
  grd.addColorStop(0.35, 'rgba(255,170,90,0.35)');
  grd.addColorStop(1, 'rgba(255,150,80,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export interface Candle { group: Group; flame: Group; light: PointLight }
export function makeCandle(stripe: string, height = 0.62): Candle {
  const group = new Group();
  const wax = new Mesh(
    new CylinderGeometry(0.028, 0.03, height, 20),
    new MeshPhysicalMaterial({ map: stripeTexture('#FFF6EA', stripe), roughness: 0.45, sheen: 0.5, sheenColor: new Color('#ffffff') }),
  );
  wax.position.y = height / 2;
  wax.castShadow = true;
  const wick = new Mesh(new CylinderGeometry(0.004, 0.004, 0.05, 6), new MeshBasicMaterial({ color: '#2E1A16' }));
  wick.position.y = height + 0.025;
  const flame = new Group();
  flame.position.y = height + 0.04;
  const flameGeo = new LatheGeometry([
    [0, 0], [0.022, 0.018], [0.03, 0.045], [0.024, 0.08], [0.012, 0.11], [0, 0.135],
  ].map(([x, y]) => new Vector2(x, y)), 16);
  const outer = new Mesh(flameGeo, new MeshBasicMaterial({ color: '#FFB347', transparent: true, opacity: 0.9 }));
  const inner = new Mesh(flameGeo, new MeshBasicMaterial({ color: '#FFF4D6' }));
  inner.scale.setScalar(0.55);
  inner.position.y = 0.006;
  const glow = new Sprite(new SpriteMaterial({ map: glowTexture(), blending: AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.setScalar(0.32);
  glow.position.y = 0.06;
  flame.add(outer, inner, glow);
  const light = new PointLight('#FFB066', 0.6, 2.2, 2);
  light.position.y = height + 0.12;
  group.add(wax, wick, flame, light);
  return { group, flame, light };
}

/* ---------- cut (sliced) layer for the anatomy cake ---------- */
/**
 * A cylinder with a wedge removed (gap centred on +z) and textured cut faces.
 * Origin at the base.
 */
export function makeCutLayer(r: number, h: number, gap: number, sideMat: MeshPhysicalMaterial | MeshStandardMaterial, faceMat: MeshStandardMaterial | MeshPhysicalMaterial) {
  const g = new Group();
  const start = gap / 2;
  const len = Math.PI * 2 - gap;
  const body = new Mesh(new CylinderGeometry(r, r, h, 112, 1, false, start, len), sideMat);
  body.position.y = h / 2;
  g.add(body);
  for (const theta of [start, -start]) {
    const face = new Mesh(planeFrom(r, h), faceMat);
    face.rotation.y = theta - Math.PI / 2;
    g.add(face);
  }
  return shadowy(g);
}

function planeFrom(r: number, h: number): BufferGeometry {
  const p = new PlaneGeometry(r, h);
  p.translate(r / 2, h / 2, 0);
  return p;
}
