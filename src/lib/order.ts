// Custom-cake order form: state shape, steps, validation, message builder and draft persistence.
// Pure logic (no GSAP / no DOM side effects beyond reading/writing a given <form>), so it is safe
// to import from Astro frontmatter. The DOM controller lives in Order.astro's <script>.
import { partyTreats } from '../data/menu';
import { site } from '../data/site';

export interface OrderState {
  name: string; phone: string; email: string; contact: string;
  eventDate: string; pickupDate: string; pickupTime: string; occasion: string; servings: string; cakeName: string;
  cakeType: string; cakeTypeOther: string; sizeDetails: string;
  flavours: string[]; surprise: boolean; filling: string; frosting: string; frostingOther: string;
  dietary: string[]; allergies: string;
  theme: string; description: string; topper: string; refPhoto: boolean;
  addOns: Record<string, number>; addOnOther: string;
}

export interface StepDef { id: string; title: string; short: string; hint: string }

export const STEPS: StepDef[] = [
  { id: 'you', title: 'About you', short: 'You', hint: "Hi, I'm Mac. Tell me who's ordering." },
  { id: 'event', title: 'Event & pickup', short: 'Event', hint: "When's the big day? Pickup only, so pick a time that suits you." },
  { id: 'style', title: 'Size & style', short: 'Style', hint: 'Round, heart, tiered… what shape are we baking?' },
  { id: 'flavour', title: 'Flavour & filling', short: 'Flavour', hint: 'Pick up to three flavours, or ask for a surprise.' },
  { id: 'dietary', title: 'Dietary needs', short: 'Dietary', hint: 'Eggless, gluten-free, sugar-free? Just let us know.' },
  { id: 'design', title: 'Design', short: 'Design', hint: 'Colours, a theme, a message on top. Dream a little.' },
  { id: 'addons', title: 'Add-ons', short: 'Add-ons', hint: 'Party treats for the table? Totally optional.' },
  { id: 'review', title: 'Review & send', short: 'Review', hint: "Looks delicious. Send it over and we'll reply with a quote." },
];

export const MAX_FLAVOURS = 3;
export const ADD_ONS: string[] = ['Cupcakes', ...partyTreats];
export const DEFAULT_QTY = 12;

const ARRAY_FIELDS = ['flavours', 'dietary', 'addon'] as const;
const BOOL_FIELDS = ['surprise', 'refPhoto'] as const;

export const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function emptyState(): OrderState {
  return {
    name: '', phone: '', email: '', contact: '',
    eventDate: '', pickupDate: '', pickupTime: '', occasion: '', servings: '', cakeName: '',
    cakeType: '', cakeTypeOther: '', sizeDetails: '',
    flavours: [], surprise: false, filling: '', frosting: '', frostingOther: '',
    dietary: [], allergies: '',
    theme: '', description: '', topper: '', refPhoto: false,
    addOns: {}, addOnOther: '',
  };
}

/** Read the whole form into an OrderState. */
export function collect(form: HTMLFormElement): OrderState {
  const fd = new FormData(form);
  const s = (k: string) => String(fd.get(k) ?? '').trim();
  const state = emptyState();
  for (const key of Object.keys(state) as (keyof OrderState)[]) {
    const v = state[key];
    if (typeof v === 'string') (state as any)[key] = s(key);
  }
  state.flavours = fd.getAll('flavours').map(String);
  state.dietary = fd.getAll('dietary').map(String);
  state.surprise = fd.has('surprise');
  state.refPhoto = fd.has('refPhoto');
  for (const item of fd.getAll('addon').map(String)) {
    const q = parseInt(String(fd.get(`qty-${slug(item)}`) ?? ''), 10);
    state.addOns[item] = Number.isFinite(q) && q > 0 ? Math.min(q, 999) : DEFAULT_QTY;
  }
  return state;
}

/** Write an OrderState back into the form (used to restore a draft). */
export function apply(form: HTMLFormElement, state: OrderState) {
  for (const el of Array.from(form.elements) as HTMLInputElement[]) {
    const name = el.name;
    if (!name) continue;
    if (el.type === 'checkbox') {
      if ((ARRAY_FIELDS as readonly string[]).includes(name)) {
        const list = name === 'addon' ? Object.keys(state.addOns ?? {}) : ((state as any)[name] as string[]) ?? [];
        el.checked = list.includes(el.value);
      } else if ((BOOL_FIELDS as readonly string[]).includes(name)) {
        el.checked = !!(state as any)[name];
      }
    } else if (el.type === 'radio') {
      el.checked = (state as any)[name] === el.value;
    } else if (name.startsWith('qty-')) {
      const item = ADD_ONS.find((a) => `qty-${slug(a)}` === name);
      el.value = String((item && state.addOns?.[item]) || DEFAULT_QTY);
    } else if (typeof (state as any)[name] === 'string') {
      el.value = (state as any)[name];
    }
  }
}

// ---------- validation ----------

export type Errors = Record<string, string>;

export function todayISO(d = new Date()) {
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 10);
}

/** Errors for one step, keyed by field name. Messages say what to do, not sorry. */
export function validateStep(step: number, s: OrderState, today = todayISO()): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (!s.name) e.name = 'Add your name so we know who the cake is for.';
    if (!s.phone) e.phone = 'Add a phone number we can reach you on.';
    else if (s.phone.replace(/\D/g, '').length < 7) e.phone = 'That number looks short. Include the area code.';
    if (s.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.email)) e.email = 'Check the email address, for example name@example.com.';
    else if (!s.email && s.contact === 'Email') e.email = 'Add an email, since that is how you would like us to reach you.';
  }
  if (step === 1) {
    if (!s.pickupDate) e.pickupDate = 'Choose a pickup date.';
    else if (s.pickupDate < today) e.pickupDate = 'Choose a pickup date from today onwards.';
    if (s.eventDate && s.eventDate < today) e.eventDate = 'Choose an event date from today onwards.';
    else if (s.eventDate && s.pickupDate && s.pickupDate > s.eventDate && !e.pickupDate)
      e.pickupDate = 'Pickup needs to be on or before the event date.';
  }
  if (step === 2) {
    if (s.cakeType === 'Other' && !s.cakeTypeOther) e.cakeTypeOther = 'Describe the shape you have in mind.';
  }
  if (step === 3) {
    if (s.flavours.length > MAX_FLAVOURS) e.flavours = `Choose up to ${MAX_FLAVOURS} flavours.`;
    if (s.frosting === 'Other' && !s.frostingOther) e.frostingOther = 'Tell us which frosting you would like.';
  }
  return e;
}

// ---------- summary + message ----------

export function formatDate(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatTime(t: string) {
  const m = /^(\d{1,2}):(\d{2})/.exec(t);
  if (!m) return t;
  const h = +m[1];
  return `${((h + 11) % 12) + 1}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
}

export interface SummarySection { step: number; title: string; rows: [string, string][] }

/** Sections with only the fields the customer filled in. */
export function summarize(s: OrderState): SummarySection[] {
  const sec = (step: number, title: string, rows: [string, string | undefined | false][]) => ({
    step, title, rows: rows.filter((r): r is [string, string] => !!r[1]),
  });
  const flavours = [...s.flavours, ...(s.surprise ? ["Baker's surprise"] : [])].join(', ');
  const frosting = s.frosting === 'Other' ? s.frostingOther || 'Other' : s.frosting;
  const cakeType = s.cakeType === 'Other' ? (s.cakeTypeOther ? `Other: ${s.cakeTypeOther}` : 'Other') : s.cakeType;
  const addOns = Object.entries(s.addOns).map(([k, q]) => [k, `× ${q}`] as [string, string]);
  const sections: SummarySection[] = [
    sec(0, 'About you', [
      ['Name', s.name], ['Phone', s.phone], ['Email', s.email], ['Preferred contact', s.contact],
    ]),
    sec(1, 'Event & pickup', [
      ['Event date', s.eventDate && formatDate(s.eventDate)],
      ['Pickup date', s.pickupDate && formatDate(s.pickupDate)],
      ['Pickup time', s.pickupTime && formatTime(s.pickupTime)],
      ['Occasion', s.occasion], ['Servings', s.servings], ['Name / age on cake', s.cakeName],
    ]),
    sec(2, 'Size & style', [['Cake type', cakeType], ['Tiers & size', s.sizeDetails]]),
    sec(3, 'Flavour & filling', [['Flavours', flavours], ['Filling', s.filling], ['Frosting', frosting]]),
    sec(4, 'Dietary needs', [['Requests', s.dietary.join(', ')], ['Allergies & notes', s.allergies]]),
    sec(5, 'Design', [
      ['Theme & colours', s.theme], ['Description', s.description], ['Topper / message', s.topper],
      ['Reference photo', s.refPhoto && "Yes, I'll email it to you"],
    ]),
    sec(6, 'Add-ons', [...addOns, ['Other', s.addOnOther]]),
  ];
  return sections.filter((x) => x.rows.length);
}

/** Plain-text order, used for the Netlify submission, the email link and Copy message. */
export function buildMessage(s: OrderState) {
  const lines = [`Hello ${site.shortName}! I'd like to request a custom cake.`, ''];
  for (const sec of summarize(s)) {
    lines.push(sec.title.toUpperCase());
    for (const [k, v] of sec.rows) lines.push(sec.step === 6 && k !== 'Other' ? `${k} ${v}` : `${k}: ${v}`);
    lines.push('');
  }
  lines.push('I understand pickup only, cash payment. Please send me a quote. Thank you!');
  return lines.join('\n');
}

function orderSubject(s: OrderState) {
  return `Custom cake request${s.name ? ` from ${s.name}` : ''}${s.pickupDate ? `, pickup ${formatDate(s.pickupDate)}` : ''}`;
}

export function mailtoHref(s: OrderState) {
  return `mailto:${site.email}?subject=${encodeURIComponent(orderSubject(s))}&body=${encodeURIComponent(buildMessage(s))}`;
}

// ---------- sending (Netlify Forms) ----------

/** Fields must match the hidden "cake-order" form in Order.astro. Netlify uses `email` as reply-to. */
export function orderPayload(s: OrderState, trap = '') {
  return new URLSearchParams({
    'form-name': 'cake-order', subject: orderSubject(s),
    name: s.name, phone: s.phone, email: s.email, order: buildMessage(s), 'bot-field': trap,
  });
}

/** Resolves once Netlify has accepted the order; throws otherwise. */
export async function sendOrder(s: OrderState, trap = '') {
  // Only Netlify handles the form. A local server may answer 200 without delivering anything.
  if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    throw new Error('Orders can only be sent from the published Netlify site.');
  }
  const res = await fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: orderPayload(s, trap).toString(),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Netlify Forms answered ${res.status}`);
}

// ---------- persistence ----------

const KEY = 'rb-order-draft-v1';
export interface Draft { state: OrderState; step: number; visited: number[] }

export function loadDraft(): Draft | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Draft;
    if (!d || typeof d !== 'object' || !d.state) return null;
    return { state: { ...emptyState(), ...d.state }, step: Math.max(0, Math.min(STEPS.length - 1, d.step | 0)), visited: d.visited ?? [0] };
  } catch { return null; }
}
export function saveDraft(d: Draft) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage unavailable: fine */ }
}
export function clearDraft() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
