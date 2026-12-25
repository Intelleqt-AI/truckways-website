/** The quote, invoice, proof of delivery and budget templates, from what was typed. No runtime imports. */
import type { Cell, Doc } from './files';

export type Line = { desc: string; qty: number | null; price: number | null };
export type Vat = 'standard' | 'zero' | 'none';

const c2 = (x: number) => Math.floor(x * 100 + 0.5) / 100;
export const rands = (v: number) => {
  const [i, d] = Math.abs(v).toFixed(2).split('.');
  return `${v < 0 ? '-' : ''}R\u00a0${i.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')},${d}`;
};
const count = (v: number) => String(v).replace('.', ',');
export const longDate = (iso: string) =>
  iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';

export const amount = (l: Line) => (l.qty === null || l.price === null ? null : c2(l.qty * l.price));

export function totalsOf(lines: Line[], vat: Vat) {
  const filled = lines.map(amount).filter((a): a is number => a !== null);
  if (!filled.length) return null;
  const sub = c2(filled.reduce((a, b) => a + b, 0));
  const tax = vat === 'standard' ? c2(sub * 0.15) : 0;
  return { sub, tax, total: c2(sub + tax) };
}

export type Sheet = { rows: Cell[][]; widths: number[] };
export type Paper = { doc: Doc; sheet: Sheet };

export type Charge = {
  title: string;
  meta: [string, string][];
  parties: { heading: string; lines: string[] }[];
  lines: Line[];
  vat: Vat;
  totalLabel: string;
  notes: { heading: string; text: string }[];
  /** Something typed needs fixing: keep every line and show no total. */
  hold?: boolean;
};

/** Filled into the terms box. The advice to have it checked stays on the page, not in the file. */
export const QUOTE_TERMS = [
  'Payment: within 30 days of invoice.',
  'Waiting: 2 hours free for loading and offloading together, then charged for each hour or part of an hour.',
  'Fuel: if the official diesel price moves more than 5% before the trip, the fuel part of this quote changes by the same amount.',
  'Tolls, border and permit charges are at the rates in force on the trip date.',
].join('\n');

/** Splits text to fit a column: one row per piece, so nothing is hidden. */
const chunk = (text: string, n: number) =>
  text.split('\n').flatMap((line) => (line.match(new RegExp(`.{1,${n}}(\\s|$)|\\S{1,${n}}`, 'g')) ?? ['']).map((x) => x.trim()));

const BLANK = '';
/** A party block keeps its labelled blank lines when nothing has been typed. */
export const party = (heading: string, fields: [string, string][]) => {
  const typed = fields.filter(([, v]) => v.trim());
  return {
    heading,
    lines: typed.length ? typed.map(([k, v]) => (k === 'VAT number' ? `VAT number ${v.trim()}` : v.trim())).flatMap((v) => v.split('\n')) : fields.map(([k]) => `${k}: ______________`),
  };
};

/** A quote or invoice. Empty lines stay on a blank template and drop off a filled one. */
export function chargePaper(c: Charge): Paper {
  const filled = c.lines.filter((l) => l.price !== null);
  const lines = !c.hold && filled.length ? filled : c.lines;
  const t = c.hold ? null : totalsOf(lines, c.vat);
  const money = (v: number | null | undefined) => (v === null || v === undefined ? BLANK : rands(v));
  const vatLabel = c.vat === 'zero' ? 'VAT at 0%' : 'VAT at 15%';
  const totals: [string, string][] = c.vat === 'none' ? [[c.totalLabel, money(t?.total)]] : [['Total excl. VAT', money(t?.sub)], [vatLabel, money(t?.tax)], [c.totalLabel, money(t?.total)]];

  const doc: Doc = {
    title: c.title,
    meta: c.meta.map(([k, v]) => [k, v || '______________']),
    parties: c.parties,
    table: {
      head: ['Description', 'Qty', 'Unit price', 'Amount'],
      widths: [52, 10, 19, 19],
      right: [1, 2, 3],
      rows: lines.map((l) => [l.desc, l.price === null || l.qty === null ? BLANK : count(l.qty), money(l.price), money(amount(l))]),
    },
    totals,
    notes: c.notes.filter((n) => n.text.trim()),
  };

  const rows: Cell[][] = [[{ v: c.title, s: 'title' }], []];
  for (const [k, v] of c.meta) chunk(v, 28).forEach((part, i) => rows.push([{ v: i ? '' : k, s: 'muted' }, null, { v: part }]));
  rows.push([]);
  rows.push([{ v: c.parties[0].heading, s: 'bold' }, null, { v: c.parties[1].heading, s: 'bold' }]);
  const [from, to] = [c.parties[0].lines.flatMap((l) => chunk(l, 46)), c.parties[1].lines.flatMap((l) => chunk(l, 28))];
  for (let i = 0; i < Math.max(from.length, to.length); i++) rows.push([{ v: from[i] ?? '' }, null, { v: to[i] ?? '' }]);
  rows.push([]);
  rows.push(['Description', 'Qty', 'Unit price', 'Amount'].map((v) => ({ v, s: 'head' as const })));
  const first = rows.length + 1;
  for (const l of lines) {
    const n = rows.length + 1;
    rows.push([
      { v: l.desc, s: 'wrap' },
      { v: l.price === null || l.qty === null ? '' : l.qty, s: 'number' },
      { v: l.price ?? '', s: 'money' },
      { f: `IF(OR(B${n}="",C${n}=""),"",ROUND(B${n}*C${n},2))`, v: amount(l) ?? '', s: 'money' },
    ]);
  }
  const range = `D${first}:D${rows.length}`;
  const sub = rows.length + 1;
  // A blank template shows empty totals, not R 0,00.
  const blankOr = (f: string) => `IF(COUNT(${range})=0,"",${f})`;
  const sum = (label: string, f: string, v: number | undefined, s: 'money' | 'total') => rows.push([null, null, { v: label, s: s === 'total' ? 'bold' : 'muted' }, { f, v: v ?? '', s }]);
  if (c.vat === 'none') sum(c.totalLabel, blankOr(`SUM(${range})`), t?.total, 'total');
  else {
    sum('Total excl. VAT', blankOr(`SUM(${range})`), t?.sub, 'money');
    sum(vatLabel, blankOr(c.vat === 'zero' ? '0' : `ROUND(D${sub}*0.15,2)`), t?.tax, 'money');
    sum(c.totalLabel, blankOr(`D${sub}+D${sub + 1}`), t?.total, 'total');
  }
  for (const n of doc.notes) {
    rows.push([], [{ v: n.heading, s: 'bold' }]);
    // One row per line, so nothing is hidden in a short cell.
    for (const part of chunk(n.text, 95)) rows.push([{ v: part, s: 'muted' }]);
  }
  return { doc, sheet: { rows, widths: [46, 7, 15, 17] } };
}

export type Pod = { number: string; reference: string; date: string; truck: string; driver: string; from: string; to: string };

export function podDoc(p: Pod): Doc {
  const line = '______________';
  return {
    title: 'Proof of delivery',
    meta: [
      ['POD number', p.number || line],
      ['Order or load', p.reference || line],
      ['Date', longDate(p.date) || line],
      ['Truck and trailer', p.truck || line],
      ['Driver', p.driver || line],
    ],
    parties: [party('Collected from', [['Name and address', p.from]]), party('Delivered to', [['Name and address', p.to]])],
    table: { head: ['Goods', 'Quantity sent', 'Quantity received', 'Condition'], widths: [40, 18, 18, 24], right: [], rows: Array.from({ length: 6 }, () => [' ', ' ', ' ', ' ']) },
    totals: [],
    notes: [
      { heading: 'Times (needed for any waiting time)', text: 'Loading point: arrived ________  loading started ________  left ________\nDelivery point: arrived ________  offloading started ________  left ________' },
      { heading: 'Seal', text: 'Seal number ______________   Seal unbroken on arrival: yes / no' },
      { heading: 'Short, over or damaged (write it here before signing)', text: '______________________________________________________________________________\n______________________________________________________________________________' },
      { heading: 'Declaration', text: 'The goods above were received in the quantity and condition written on this form.' },
    ],
    signatures: ['Driver', 'Received by (print name)', 'Signature', 'Date and time', 'Company stamp'],
  };
}

export type Budget = { finance: number; wage: number; insurance: number; admin: number; licences: number; tracking: number; km: number; litres: number; diesel: number; tyres: number; maintenance: number };

/** A budget sheet with working formulas: change the figures in column B. */
export function budgetSheet(b: Budget): Sheet {
  const rows: Cell[][] = [[{ v: 'Cost of running one truck', s: 'title' }], [{ v: 'Example figures. Change column B to yours.', s: 'muted' }], []];
  const head = (labels: string[]) => rows.push(labels.map((v) => ({ v, s: 'head' as const })));
  const at = () => rows.length + 1;
  head(['Your truck', 'Figure', '']);
  const input = (label: string, v: number, s: 'number' | 'money') => {
    const n = at();
    rows.push([{ v: label }, { v, s }]);
    return `B${n}`;
  };
  const km = input('Kilometres a month', b.km, 'number');
  const litres = input('Litres per 100 km', b.litres, 'number');
  const price = input('Diesel, rand a litre', b.diesel, 'money');
  const tyres = input('Tyres, rand a km', b.tyres, 'money');
  const maint = input('Maintenance, rand a km', b.maintenance, 'money');
  rows.push([]);
  head(['Cost line', 'A month', 'A year']);
  const first = at();
  const line = (label: string, v: number, f?: string) => {
    const n = at();
    rows.push([{ v: label }, { v, f, s: 'money' }, { f: `B${n}*12`, v: c2(v * 12), s: 'money' }]);
  };
  line('Finance instalment', b.finance);
  line('Driver wage and benefits', b.wage);
  line('Insurance', b.insurance);
  line('Office and admin share', b.admin);
  line('Licences and permits', b.licences);
  line('Tracking', b.tracking);
  line('Diesel', Math.round((b.km * b.litres * b.diesel) / 100), `ROUND(${km}*${litres}/100*${price},0)`);
  line('Tyres', Math.round(b.km * b.tyres), `ROUND(${km}*${tyres},0)`);
  line('Maintenance and repairs', Math.round(b.km * b.maintenance), `ROUND(${km}*${maint},0)`);
  const last = at() - 1;
  const total = c2(b.finance + b.wage + b.insurance + b.admin + b.licences + b.tracking + Math.round((b.km * b.litres * b.diesel) / 100) + Math.round(b.km * b.tyres) + Math.round(b.km * b.maintenance));
  const n = at();
  rows.push([{ v: 'Total before tolls', s: 'bold' }, { f: `SUM(B${first}:B${last})`, v: total, s: 'total' }, { f: `SUM(C${first}:C${last})`, v: c2(total * 12), s: 'total' }]);
  rows.push([{ v: 'Cost per km before tolls', s: 'bold' }, { f: `IF(${km}>0,B${n}/${km},0)`, v: b.km ? c2(total / b.km) : 0, s: 'total' }]);
  return { rows, widths: [34, 18, 18] };
}
