/**
 * Reading what people type into the tools. Pure functions, no imports, so the tests run them directly.
 * In rand and kilometre fields exactly three digits after a comma or point mean thousands ("1,250" is 1 250).
 * Litres, percentages, tonnes, hours and per-litre prices stay decimal.
 */
export type Rule = {
  /** How the answer asks for it: "your fuel use". */
  name: string;
  /** Rand or km: a comma or point before three digits is a thousands mark. */
  grouped?: 'R' | 'km';
  /** Zero is a real answer (no surcharge limit, no tolls). */
  zero?: boolean;
  max?: number;
  /** May be left empty. */
  optional?: boolean;
};

export type Read = { value: number | null; guessed: boolean; problem: 'empty' | 'unreadable' | null };

export function parseNumber(raw: string, grouped = false): Read {
  const unreadable: Read = { value: null, guessed: false, problem: 'unreadable' };
  let s = raw.replace(/[\u00a0\u202f]/g, ' ').trim();
  if (!s) return { value: null, guessed: false, problem: 'empty' };
  // A leading "R" and a minus sign, in either order.
  const lead = /^([-−])?\s*(?:[Rr]\s*)?([-−])?\s*/.exec(s)!;
  if (lead[1] && lead[2]) return unreadable;
  const neg = Boolean(lead[1] || lead[2]);
  s = s.slice(lead[0].length);
  if (!/^(\d[\d ]*([.,][\d ]*)*|[.,]\d+)$/.test(s)) return unreadable;

  const marks = s.match(/[.,]/g) ?? [];
  let whole = s;
  let decimals = '';
  let guessed = false;
  if (marks.length) {
    const last = Math.max(s.lastIndexOf(','), s.lastIndexOf('.'));
    const tail = s.slice(last + 1);
    const repeated = marks.length > 1 && new Set(marks).size === 1;
    const thousands = repeated || (grouped && marks.length === 1 && /^[1-9]\d{0,2}$/.test(s.slice(0, last)) && /^\d{3}$/.test(tail));
    if (thousands) guessed = true;
    else {
      whole = s.slice(0, last);
      decimals = tail;
      if (/ /.test(decimals)) return unreadable;
    }
  }
  // Any marks left in the whole part are thousands marks, and must sit between groups of three.
  if (/[ .,]/.test(whole) && !/^\d{1,3}([ .,]\d{3})+$/.test(whole)) return unreadable;
  const value = Number(`${whole.replace(/[ .,]/g, '') || '0'}.${decimals || '0'}`);
  if (!Number.isFinite(value)) return unreadable;
  return { value: neg ? -value : value, guessed, problem: null };
}

/** "30000.5" as "30 000,50": how a rand or km field reads once the visitor leaves it. */
export function formatGrouped(raw: string): string {
  const r = parseNumber(raw, true);
  if (r.value === null) return raw;
  const abs = Math.abs(r.value);
  const [i, d] = (Number.isInteger(abs) ? String(abs) : abs.toFixed(2)).split('.');
  return `${r.value < 0 ? '-' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}${d ? `,${d}` : ''}`;
}

/** The value to calculate with, or what to tell the visitor. An empty optional field is null with no message. */
export function check(raw: string, rule: Rule): { value: number | null; message: string | null } {
  const r = parseNumber(raw, Boolean(rule.grouped));
  const enter = `Enter ${rule.name}`;
  if (r.problem === 'empty') return { value: null, message: rule.optional ? null : enter };
  if (r.value === null) return { value: null, message: `We can't read ${rule.name}. Type a number.` };
  if (r.value < 0 || (r.value === 0 && !rule.zero)) return { value: null, message: `${enter}, ${rule.zero ? 'zero or more' : 'above zero'}` };
  if (rule.max !== undefined && r.value > rule.max) return { value: null, message: `Check ${rule.name}: ${rule.max} is the most` };
  return { value: r.value, message: null };
}

/** Reads a whole form. `problem` is the first thing to ask for; no answer is shown while there is one. */
export function readForm<K extends string>(fields: Record<K, { raw: string; rule: Rule }>) {
  const values = {} as Record<K, number | null>;
  let problem: string | null = null;
  for (const k of Object.keys(fields) as K[]) {
    const r = check(fields[k].raw, fields[k].rule);
    values[k] = r.value;
    problem = problem ?? r.message;
  }
  return { values, problem };
}

export type ChargeRaw = { transport: string; fuel: string; otherName: string; other: string; tolls?: string; hours?: string; rate?: string; days?: string };

/**
 * The amounts on a quote or invoice. `fix` names everything that would otherwise drop off the document:
 * while it holds anything there is no total and no filled-in download. Nothing is assumed for waiting time.
 */
export function readCharges(raw: ChargeRaw, money: Rule, qty: Rule, days: Rule) {
  const fix: string[] = [];
  const read = (text: string | undefined, rule: Rule, name: string) => {
    const r = check(text ?? '', rule);
    if (r.message) fix.push(name);
    return r.value;
  };
  const transport = read(raw.transport, money, 'the transport charge');
  const tolls = read(raw.tolls, money, 'the tolls');
  const typedHours = read(raw.hours, qty, 'the waiting hours');
  const rate = read(raw.rate, money, 'the waiting rate');
  if (raw.hours?.trim() && !raw.rate?.trim()) fix.push('the waiting rate');
  if (raw.rate?.trim() && !raw.hours?.trim()) fix.push('the waiting hours');
  const fuel = read(raw.fuel, money, 'the fuel surcharge');
  const otherLabel = raw.otherName.trim() ? `the amount for "${raw.otherName.trim()}"` : 'the other charge';
  const other = read(raw.other, money, otherLabel);
  if (raw.otherName.trim() && !raw.other.trim()) fix.push(otherLabel);
  const valid = read(raw.days, days, 'the days the quote is valid');
  if (valid !== null && !Number.isInteger(valid)) fix.push('the days the quote is valid');
  // A part hour counts as a full one, the same rule as the standing time calculator.
  const hours = typedHours === null ? null : Math.ceil(typedHours - 1e-9);
  return { transport, tolls, hours, rate, fuel, other, fix };
}
