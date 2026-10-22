// Hand-drawn party-treat illustrations (flat, softly shaded, brand palette).
// Each treat also describes its physics outline (`parts`) in the same viewBox units,
// so the Matter.js body matches the drawing. Used by PartyTreats.astro and src/lib/treats.ts.

export type Part =
  | { type: 'circle'; x: number; y: number; r: number }
  | { type: 'rect'; x: number; y: number; w: number; h: number; chamfer?: number };

export interface TreatArt {
  id: string;
  name: string;
  w: number; // viewBox width
  h: number; // viewBox height
  svg: string;
  parts: Part[];
}

const C = {
  cream: '#FBF3EA',
  creamHi: '#FFFAF4',
  rose: '#E9B7B1',
  roseHi: '#F4CFCA',
  roseLo: '#D99C96',
  rasp: '#9C3D4E',
  raspLo: '#7E2C3B',
  berry: '#C9424F',
  pista: '#B5C4A5',
  pistaHi: '#CBD7BE',
  pistaLo: '#97A985',
  sage: '#56694C',
  leaf: '#6F8A5E',
  gilt: '#B88A4A',
  kesar: '#EFCF8F',
  choc: '#5A3324',
  chocLo: '#41231A',
  chocHi: '#7A4A35',
  dough: '#DDA463',
  doughLo: '#C2843F',
  doughHi: '#EDC085',
};

const f = (n: number) => +n.toFixed(2);

/** Circle as a path segment (for even-odd holes). */
function circ(cx: number, cy: number, r: number) {
  return `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
}

/** Closed wavy circle, like poured icing. */
function wavy(cx: number, cy: number, r: number, amp: number, n: number, phase = 0) {
  const steps = 96;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const rr = r + amp * Math.sin(n * t + phase) + amp * 0.4 * Math.sin(3 * n * t * 0.5 + 1);
    d += `${i ? 'L' : 'M'}${f(cx + rr * Math.cos(t))} ${f(cy + rr * Math.sin(t))}`;
  }
  return d + 'Z';
}

/** Little sprinkles (rounded rods) scattered at fixed spots. */
function sprinkles(list: [number, number, number, string][]) {
  return list
    .map(([x, y, a, c]) => `<rect x="${x - 3.2}" y="${y - 1.2}" width="6.4" height="2.4" rx="1.2" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`)
    .join('');
}

const shine = (cx: number, cy: number, rx: number, ry: number, rot = -30, o = 0.5) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}" transform="rotate(${rot} ${cx} ${cy})"/>`;

const svg = (w: number, h: number, body: string) =>
  `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${body}</svg>`;

/* ---------- Macaron ---------- */
const macaron: TreatArt = {
  id: 'macaron',
  name: 'Macaron',
  w: 100,
  h: 76,
  svg: svg(100, 76, `
    <path d="M10 49H90C90 63 74 70 50 70C26 70 10 63 10 49Z" fill="${C.roseLo}"/>
    <path d="M10 49H90C90 58 74 63 50 63C26 63 10 58 10 49Z" fill="${C.rose}"/>
    <path d="M9 45h82v5c-3 2-5-1-8 1s-5-1-8 1-5-1-8 1-5-1-8 1-5-1-8 1-5-1-8 1-5-1-8 1-5-1-8 1-5-1-8 1-5-1-8 1z" fill="${C.roseLo}"/>
    <rect x="11" y="35" width="78" height="12" rx="6" fill="${C.cream}"/>
    <rect x="15" y="36.5" width="40" height="3" rx="1.5" fill="#fff" opacity=".8"/>
    <path d="M9 31h82v5c-3 2-5-1-8 1s-5-1-8 1-5-1-8 1-5-1-8 1-5-1-8 1-5-1-8 1-5-1-8 1-5-1-8 1-5-1-8 1-5-1-8 1z" fill="${C.rose}"/>
    <path d="M10 32C10 13 28 6 50 6C72 6 90 13 90 32Z" fill="${C.rose}"/>
    <path d="M90 32C90 21 84 14 74 10C80 16 82 24 80 32Z" fill="${C.roseLo}" opacity=".7"/>
    ${shine(32, 15, 13, 4.5, -8, 0.55)}
  `),
  parts: [{ type: 'rect', x: 50, y: 38, w: 82, h: 64, chamfer: 26 }],
};

/* ---------- Donut ---------- */
const donutSprinkles = sprinkles([
  [50, 18, 10, C.cream], [70, 24, 60, C.kesar], [80, 42, -20, C.rasp], [78, 64, 40, C.pista],
  [62, 79, -10, C.cream], [40, 80, 70, C.kesar], [22, 68, 20, C.rasp], [17, 47, 80, C.cream],
  [27, 26, -40, C.pista], [36, 32, 30, C.rasp], [66, 34, -60, C.cream], [70, 56, 10, C.kesar],
  [52, 70, 50, C.pista], [30, 56, -30, C.kesar],
]);
const donut: TreatArt = {
  id: 'donut',
  name: 'Donut',
  w: 100,
  h: 100,
  svg: svg(100, 100, `
    <path fill-rule="evenodd" d="${circ(50, 50, 46)}${circ(50, 50, 13)}" fill="${C.doughLo}"/>
    <path fill-rule="evenodd" d="${circ(48.5, 48.5, 43.5)}${circ(50, 50, 14)}" fill="${C.dough}"/>
    <path fill-rule="evenodd" d="${wavy(50, 49, 38, 2.6, 9)}${circ(50, 50, 16.5)}" fill="${C.rose}"/>
    <path d="M24 36C30 22 46 16 60 19C46 20 33 26 27 40Z" fill="${C.roseHi}"/>
    <path d="M82 58C78 72 64 82 50 82C64 78 74 70 79 56Z" fill="${C.roseLo}" opacity=".8"/>
    ${donutSprinkles}
  `),
  parts: [{ type: 'circle', x: 50, y: 50, r: 46 }],
};

/* ---------- Cake pop ---------- */
const cakePop: TreatArt = {
  id: 'cakepop',
  name: 'Cake pop',
  w: 80,
  h: 124,
  svg: svg(80, 124, `
    <rect x="37" y="46" width="6" height="74" rx="3" fill="#F1E6D8"/>
    <rect x="37" y="46" width="2.4" height="74" rx="1.2" fill="#fff" opacity=".8"/>
    <circle cx="40" cy="32" r="27" fill="${C.raspLo}"/>
    <circle cx="37.5" cy="29.5" r="24.5" fill="${C.rasp}"/>
    <path d="M15 27C21 35 26 21 33 30S45 21 51 30 60 24 65 30" fill="none" stroke="${C.cream}" stroke-width="3.2" stroke-linecap="round"/>
    ${shine(28, 17, 7, 3.6, -35, 0.5)}
    ${sprinkles([[30, 44, 20, C.kesar], [44, 47, -30, C.cream], [54, 40, 60, C.pista], [22, 38, -50, C.cream], [48, 14, 10, C.kesar]])}
    <path d="M32 64c-6-5-9 3-3 5 3 1 8-2 11-5 3 3 8 6 11 5 6-2 3-10-3-5-3 2-5 4-8 5-3-1-5-3-8-5z" fill="${C.gilt}"/>
    <circle cx="40" cy="66" r="2.6" fill="#A0763A"/>
  `),
  parts: [
    { type: 'circle', x: 40, y: 32, r: 27 },
    { type: 'rect', x: 40, y: 86, w: 7, h: 70 },
  ],
};

/* ---------- Cakesicle ---------- */
const cakesicle: TreatArt = {
  id: 'cakesicle',
  name: 'Cakesicle',
  w: 72,
  h: 124,
  svg: svg(72, 124, `
    <rect x="28" y="80" width="16" height="40" rx="6" fill="#DDB98A"/>
    <rect x="31" y="84" width="3" height="30" rx="1.5" fill="#EFD3AD"/>
    <path d="M8 34A28 28 0 0 1 64 34V82Q64 90 56 90H16Q8 90 8 82Z" fill="${C.pista}"/>
    <path d="M64 34V82Q64 90 56 90H52Q58 88 58 80V34Q58 18 46 9Q64 16 64 34Z" fill="${C.pistaLo}"/>
    <path d="M8 54V34A28 28 0 0 1 64 34V54C58 60 52 48 46 56C40 62 34 50 28 57C22 62 15 51 8 58Z" fill="${C.choc}"/>
    <path d="M14 33C15 21 24 13 34 12C26 17 21 25 20 36Z" fill="${C.chocHi}"/>
    <path d="M12 66L60 74M12 74L60 82" stroke="${C.cream}" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>
    <path d="M42 22l4-3 1 5-4 2zM26 42l3-2 1 4-3 1zM50 40l4-1-1 4-3-1z" fill="${C.gilt}"/>
    <circle cx="36" cy="30" r="1.6" fill="${C.kesar}"/>
  `),
  parts: [
    { type: 'rect', x: 36, y: 48, w: 56, h: 84, chamfer: 18 },
    { type: 'rect', x: 36, y: 104, w: 16, h: 36 },
  ],
};

/* ---------- Cone cake ---------- */
function coneLines() {
  // Waffle crosshatch, kept inside the cone edges.
  const L = (t: number) => [10 + 30 * t, 58 + 64 * t];
  const R = (t: number) => [74 - 30 * t, 58 + 64 * t];
  let d = '';
  for (let i = 0; i < 4; i++) {
    const a = 0.08 + i * 0.22, b = Math.min(a + 0.32, 0.95);
    const [x1, y1] = L(a), [x2, y2] = R(b);
    const [x3, y3] = R(a), [x4, y4] = L(b);
    d += `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}M${f(x3)} ${f(y3)}L${f(x4)} ${f(y4)}`;
  }
  return d;
}
const coneCake: TreatArt = {
  id: 'cone',
  name: 'Cone cake',
  w: 84,
  h: 128,
  svg: svg(84, 128, `
    <path d="M10 56H74L45 123Q42 128 39 123Z" fill="${C.dough}"/>
    <path d="M74 56L45 123Q43 126 41 124L62 56Z" fill="${C.doughLo}" opacity=".55"/>
    <path d="${coneLines()}" stroke="${C.doughLo}" stroke-width="2" stroke-linecap="round"/>
    <rect x="6" y="50" width="72" height="11" rx="5.5" fill="${C.doughLo}"/>
    <path d="M7 54C7 36 22 30 42 30C62 30 77 36 77 54C70 50 64 56 57 51C50 56 44 50 37 55C30 50 24 56 17 51C13 55 9 53 7 54Z" fill="${C.cream}"/>
    <path d="M15 40C16 26 28 20 42 20C56 20 68 26 69 40C62 36 56 42 49 38C42 43 36 37 29 41C23 37 19 42 15 40Z" fill="${C.rose}"/>
    <path d="M24 26C26 16 34 11 42 11C51 11 58 16 60 26C54 23 48 28 42 24C36 28 30 23 24 26Z" fill="${C.roseHi}"/>
    <path d="M60 26C58 18 52 13 45 12C52 16 55 21 55 27Z" fill="${C.roseLo}" opacity=".6"/>
    <path d="M42 4c1 4 0 6-2 8" stroke="${C.sage}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="41" cy="13" r="6.5" fill="${C.rasp}"/>
    ${shine(39, 11, 2.2, 1.4, -30, 0.7)}
    ${sprinkles([[26, 46, 30, C.rasp], [56, 45, -40, C.pista], [40, 49, 70, C.kesar], [66, 48, 10, C.rasp], [18, 50, -60, C.kesar]])}
  `),
  parts: [
    { type: 'circle', x: 42, y: 36, r: 34 },
    { type: 'rect', x: 42, y: 88, w: 34, h: 60, chamfer: 8 },
  ],
};

/* ---------- Chocolate-covered strawberry ---------- */
const strawberry: TreatArt = {
  id: 'strawberry',
  name: 'Chocolate-covered strawberry',
  w: 80,
  h: 104,
  svg: svg(80, 104, `
    <path d="M40 100C18 92 6 64 8 44C10 28 24 22 40 24C56 22 70 28 72 44C74 64 62 92 40 100Z" fill="${C.berry}"/>
    <path d="M18 40c2-8 8-11 14-11-6 3-9 7-10 13z" fill="#fff" opacity=".35"/>
    <g fill="${C.kesar}"><ellipse cx="26" cy="38" rx="1.3" ry="2"/><ellipse cx="40" cy="34" rx="1.3" ry="2"/><ellipse cx="54" cy="38" rx="1.3" ry="2"/><ellipse cx="33" cy="46" rx="1.3" ry="2"/><ellipse cx="47" cy="46" rx="1.3" ry="2"/><ellipse cx="62" cy="47" rx="1.3" ry="2"/><ellipse cx="18" cy="48" rx="1.3" ry="2"/></g>
    <path d="M9 54C20 61 28 49 40 57C51 63 60 51 71 55C72 70 60 92 40 100C20 92 8 70 9 54Z" fill="${C.choc}"/>
    <path d="M54 62C64 60 68 62 70 60C69 74 60 90 44 98C58 86 62 72 54 62Z" fill="${C.chocLo}"/>
    <path d="M14 66L64 62M16 76L62 70M22 86L56 80" stroke="${C.cream}" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <path d="M40 26C34 16 22 18 18 22C26 22 30 26 32 30C30 24 22 28 20 32C28 30 36 32 40 30C44 32 52 30 60 32C58 28 50 24 48 30C50 26 54 22 62 22C58 18 46 16 40 26Z" fill="${C.leaf}"/>
    <path d="M40 26C40 18 42 12 46 8" stroke="${C.sage}" stroke-width="3" stroke-linecap="round" fill="none"/>
  `),
  parts: [{ type: 'rect', x: 40, y: 58, w: 64, h: 82, chamfer: 28 }],
};

/* ---------- Chocolate-covered pretzel ---------- */
const pretzelPath =
  'M50 82C18 82 6 58 14 38C22 18 46 18 50 42C54 18 78 18 86 38C94 58 82 82 50 82Z';
const pretzelArms = 'M50 42C47 58 38 68 24 72M50 42C53 58 62 68 76 72';
const pretzel: TreatArt = {
  id: 'pretzel',
  name: 'Chocolate-covered pretzel',
  w: 100,
  h: 92,
  svg: svg(100, 92, `
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${pretzelPath}" stroke="${C.chocLo}" stroke-width="14"/>
      <path d="${pretzelArms}" stroke="${C.chocLo}" stroke-width="13"/>
      <path d="${pretzelPath}" stroke="${C.choc}" stroke-width="10"/>
      <path d="${pretzelArms}" stroke="${C.choc}" stroke-width="9"/>
      <path d="M18 40C24 24 40 22 46 34" stroke="${C.chocHi}" stroke-width="3"/>
      <path d="M58 30C66 24 78 26 83 36" stroke="${C.chocHi}" stroke-width="3"/>
      <path d="M20 58l8-6 6 8 8-7 6 8 6-8 8 7 6-8 8 6" stroke="${C.cream}" stroke-width="2.2"/>
    </g>
    ${sprinkles([[30, 76, 20, C.rose], [70, 78, -30, C.kesar], [12, 50, 70, C.rose], [88, 48, -60, C.pista], [26, 22, 40, C.kesar], [74, 22, -20, C.rose]])}
  `),
  parts: [{ type: 'circle', x: 50, y: 50, r: 42 }],
};

/* ---------- Cookie ---------- */
const chip = (x: number, y: number, s = 1, rot = 0) =>
  `<path d="M${x} ${y}m-5 -2l4-4 6 2 1 5-4 4-6-1z" fill="${C.chocLo}" transform="rotate(${rot} ${x} ${y}) scale(1)" opacity="${s}"/>`;
const cookie: TreatArt = {
  id: 'cookie',
  name: 'Cookie',
  w: 100,
  h: 100,
  svg: svg(100, 100, `
    <path d="${wavy(50, 50, 45, 1.6, 7, 0.5)}" fill="${C.doughLo}"/>
    <path d="${wavy(48.5, 48.5, 41, 1.4, 7, 0.5)}" fill="${C.dough}"/>
    <path d="M22 36C28 22 42 16 56 18C44 21 32 28 26 40Z" fill="${C.doughHi}"/>
    ${chip(36, 34, 1, 10)}${chip(62, 30, 1, 70)}${chip(70, 56, 1, -20)}${chip(46, 58, 1, 40)}
    ${chip(28, 62, 1, -50)}${chip(54, 78, 1, 15)}${chip(76, 74, 0.9, 80)}${chip(50, 42, 0.85, -15)}
    <g fill="${C.doughHi}" opacity=".8"><circle cx="42" cy="72" r="1.2"/><circle cx="60" cy="46" r="1.2"/><circle cx="30" cy="48" r="1"/><circle cx="68" cy="40" r="1"/><circle cx="58" cy="66" r="1.1"/></g>
  `),
  parts: [{ type: 'circle', x: 50, y: 50, r: 45 }],
};

/* ---------- Cheesecake shooter cup ---------- */
function cupBand(y1: number, y2: number, inset = 3) {
  const lx = (y: number) => 8 + ((y - 14) * 6) / 86 + inset;
  const rx = (y: number) => 62 - ((y - 14) * 6) / 86 - inset;
  return `M${f(lx(y1))} ${y1}H${f(rx(y1))}L${f(rx(y2))} ${y2}H${f(lx(y2))}Z`;
}
const cup: TreatArt = {
  id: 'cup',
  name: 'Cheesecake cup',
  w: 70,
  h: 104,
  svg: svg(70, 104, `
    <path d="M8 14H62L56 98Q55 102 51 102H19Q15 102 14 98Z" fill="#FFFFFF" opacity=".55"/>
    <path d="${cupBand(80, 99)}" fill="${C.doughLo}"/>
    <g fill="${C.dough}"><circle cx="20" cy="88" r="2"/><circle cx="32" cy="92" r="2.4"/><circle cx="46" cy="87" r="2"/><circle cx="40" cy="95" r="1.6"/><circle cx="26" cy="96" r="1.6"/></g>
    <path d="${cupBand(58, 80)}" fill="${C.cream}"/>
    <path d="${cupBand(46, 58)}" fill="${C.rasp}"/>
    <path d="M12 58C18 54 22 62 28 57S38 61 44 56 54 60 58 57V59H12Z" fill="${C.rasp}"/>
    <path d="${cupBand(34, 46)}" fill="${C.creamHi}"/>
    <path d="M14 34C14 24 24 18 35 18C46 18 56 24 56 34C50 31 44 36 38 32C32 36 26 31 20 35C17 33 15 34 14 34Z" fill="${C.creamHi}"/>
    <path d="M24 22C26 12 32 8 36 8C42 8 47 13 47 21C42 19 38 23 34 20C30 23 27 20 24 22Z" fill="${C.cream}"/>
    <circle cx="44" cy="12" r="6.5" fill="${C.rasp}"/>
    <g fill="${C.raspLo}"><circle cx="42" cy="10" r="1.2"/><circle cx="46" cy="13" r="1.2"/><circle cx="43" cy="15" r="1.1"/></g>
    <path d="M30 10c-6-6-12-2-12 2 4 2 9 1 12-2z" fill="${C.leaf}"/>
    <path d="M8 14H62L56 98Q55 102 51 102H19Q15 102 14 98Z" fill="none" stroke="#E2CFBC" stroke-width="2"/>
    <rect x="13" y="20" width="4" height="74" rx="2" fill="#fff" opacity=".65" transform="rotate(-4 15 57)"/>
    <rect x="6" y="11" width="58" height="6" rx="3" fill="#EADBCB"/>
  `),
  parts: [{ type: 'rect', x: 35, y: 56, w: 58, h: 92, chamfer: 8 }],
};

/* ---------- Bombolone ---------- */
const bombolone: TreatArt = {
  id: 'bombolone',
  name: 'Bombolone',
  w: 100,
  h: 92,
  svg: svg(100, 92, `
    <ellipse cx="52" cy="48" rx="42" ry="38" fill="${C.doughLo}"/>
    <ellipse cx="50" cy="46" rx="40" ry="36" fill="${C.dough}"/>
    <path d="M10 50C22 58 78 58 92 50C90 56 88 60 86 62C70 68 32 68 16 62C13 58 11 54 10 50Z" fill="${C.doughHi}"/>
    <path d="M24 26C32 14 48 10 60 13C48 15 36 20 28 30Z" fill="${C.doughHi}"/>
    <g fill="#FFFDF9"><circle cx="40" cy="22" r="1.4"/><circle cx="56" cy="26" r="1.2"/><circle cx="70" cy="22" r="1.4"/><circle cx="32" cy="36" r="1.2"/><circle cx="62" cy="38" r="1.4"/><circle cx="78" cy="34" r="1.2"/><circle cx="48" cy="34" r="1.1"/><circle cx="28" cy="72" r="1.2"/><circle cx="56" cy="76" r="1.4"/><circle cx="72" cy="70" r="1.2"/><circle cx="42" cy="80" r="1.1"/></g>
    <path d="M12 42C2 36 -1 46 4 50C0 56 6 62 12 58C10 54 10 48 12 42Z" fill="${C.pista}"/>
    <path d="M12 44C6 40 4 46 7 49C5 52 8 56 12 55Z" fill="${C.pistaHi}"/>
    <path d="M6 52l3-1" stroke="${C.sage}" stroke-width="1.6" stroke-linecap="round"/>
  `),
  parts: [{ type: 'circle', x: 51, y: 47, r: 41 }],
};

export const treats: TreatArt[] = [
  macaron, donut, cakePop, cakesicle, coneCake, strawberry, pretzel, cookie, cup, bombolone,
];
