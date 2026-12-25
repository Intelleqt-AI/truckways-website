'use client';

import { useEffect, useId, useState, type ReactNode } from 'react';

const NBSP = '\u00a0';
const group = (i: string) => i.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);

/** "R 20 505,65", with a minus sign for a loss. */
export function money(v: number) {
  const [i, d] = Math.abs(v).toFixed(2).split('.');
  return `${v < 0 ? '−' : ''}R${NBSP}${group(i)},${d}`;
}
export const dec = (v: number, dp = 1) => v.toFixed(dp).replace('.', ',');
/** Accepts "1 234,56" or "1234.56". */
export const parse = (s: string) => Number(s.replace(/\s/g, '').replace(',', '.')) || 0;
export const show = (v: number) => String(v).replace('.', ',');

/** Today in South Africa, YYYY-MM-DD. */
export const todaySA = () => new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);

/**
 * A warning once a data file is past its "valid until" date. The server's answer is
 * in the page; the browser checks again, so a page built before the date still warns.
 */
export function OldFigures({ validUntil, what, stale: fromServer }: { validUntil: string; what: string; stale: boolean }) {
  const [stale, setStale] = useState(fromServer);
  useEffect(() => setStale(todaySA() > validUntil), [validUntil]);
  if (!stale) return null;
  const d = new Date(`${validUntil}T00:00:00Z`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (
    <p className="tool__old" role="alert">
      <b>Old figures.</b> The {what} below were valid until {d}. Check the current figures before you use them.
    </p>
  );
}

export function NumberField({ label, value, onChange, unit, hint }: { label: string; value: string; onChange: (v: string) => void; unit?: string; hint?: ReactNode }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {unit ? <span className="opt"> ({unit})</span> : null}
      </label>
      <input id={id} className="input num" inputMode="decimal" autoComplete="off" value={value} aria-describedby={hint ? `${id}h` : undefined} onChange={(e) => onChange(e.target.value)} />
      {hint ? (
        <span id={`${id}h`} className="tool__hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: readonly (readonly [string, string])[] }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </div>
  );
}

/** The answer: first thing in the tool, read out when it changes. */
export function Answer({ label, figure, note, bad }: { label: string; figure: string; note?: ReactNode; bad?: boolean }) {
  return (
    <div className="tool__answer" aria-live="polite" aria-atomic="true">
      <span className="tool__label">{label}</span>
      <span className={`tool__fig num${bad ? ' tool__fig--bad' : ''}`}>{figure}</span>
      {note ? <span className="tool__note">{note}</span> : null}
    </div>
  );
}

export function Lines({ rows, total }: { rows: [string, string][]; total?: [string, string] }) {
  return (
    <div className="calc__out num">
      {rows.map(([a, b]) => (
        <div key={a}>
          <span>{a}</span>
          <span>{b}</span>
        </div>
      ))}
      {total ? (
        <div className="calc__total">
          <span>{total[0]}</span>
          <span>{total[1]}</span>
        </div>
      ) : null}
    </div>
  );
}

/** Copies on the visitor's device. Nothing is sent anywhere. */
export function CopyBox({ title, text }: { title: string; text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="tool__copy">
      <h3>{title}</h3>
      <p>{text}</p>
      <button
        type="button"
        className="tool__btn"
        onClick={() => navigator.clipboard.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 2000); })}
      >
        {done ? 'Copied' : 'Copy'}
      </button>
      <span className="sr-only" aria-live="polite">{done ? `${title} copied` : ''}</span>
    </div>
  );
}
