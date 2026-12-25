'use client';

import { useEffect, useId, useState, type ReactNode } from 'react';
import { check, formatGrouped, parseNumber, type Rule } from '../../lib/tools/input';

const NBSP = '\u00a0';
const group = (i: string) => i.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);

/** "R 20 505,65", with a minus sign for a loss. */
export function money(v: number) {
  const [i, d] = Math.abs(v).toFixed(2).split('.');
  return `${v < 0 ? '−' : ''}R${NBSP}${group(i)},${d}`;
}
export const dec = (v: number, dp = 1) => v.toFixed(dp).replace('.', ',').replace(/^-/, '−');
export const show = (v: number) => String(v).replace('.', ',');

/** Today in South Africa, YYYY-MM-DD. */
export const todaySA = () => new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);

/** Past a data file's "valid until"? The server's answer is in the page; the browser checks again. */
export function useStale(validUntil: string, fromServer: boolean) {
  const [stale, setStale] = useState(fromServer);
  useEffect(() => setStale(todaySA() > validUntil), [validUntil]);
  return stale;
}

export function OldFigures({ validUntil, what, stale: fromServer }: { validUntil: string; what: string; stale: boolean }) {
  if (!useStale(validUntil, fromServer)) return null;
  const d = new Date(`${validUntil}T00:00:00Z`).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (
    <p className="tool__old" role="alert">
      <b>Old figures.</b> The {what} here were valid until {d}. Check the current figures before you use them.
    </p>
  );
}

export function NumberField({ label, value, onChange, unit, hint, rule }: { label: string; value: string; onChange: (v: string) => void; unit?: string; hint?: ReactNode; rule: Rule }) {
  const id = useId();
  // What was last typed, so "Read as ..." stays after the field tidies itself.
  const [typed, setTyped] = useState('');
  const grouped = Boolean(rule.grouped);
  const error = check(value, rule).message;
  const read = parseNumber(typed, grouped);
  const guessed = !error && read.guessed && (typed === value || formatGrouped(typed) === value);
  const readAs = guessed ? `Read as ${rule.grouped === 'R' ? 'R ' : ''}${formatGrouped(typed)}${rule.grouped === 'km' ? ' km' : ''}` : '';
  const described = [error ? `${id}e` : '', guessed ? `${id}r` : '', hint ? `${id}h` : ''].join(' ').trim();
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {unit ? <span className="opt"> ({unit})</span> : null}
      </label>
      <input
        id={id}
        className="input num"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={described || undefined}
        onChange={(e) => {
          setTyped(e.target.value);
          onChange(e.target.value);
        }}
        onBlur={() => {
          if (grouped && !error && value.trim()) onChange(formatGrouped(value));
        }}
      />
      {error ? (
        <span id={`${id}e`} className="field__err">
          {error}
        </span>
      ) : null}
      {guessed ? (
        <span id={`${id}r`} className="tool__hint">
          {readAs}
        </span>
      ) : null}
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

/** The answer: first thing in the tool, read out when it changes. With no figure it asks for what is missing. */
export function Answer({ label, figure, note, bad, old }: { label: string; figure?: string; note?: ReactNode; bad?: boolean; old?: boolean }) {
  return (
    <div className="tool__answer" aria-live="polite" aria-atomic="true">
      <span className={figure ? 'tool__label' : 'tool__ask'}>
        {label}
        {old && figure ? ' (old figures)' : ''}
      </span>
      {figure ? <span className={`tool__fig num${bad ? ' tool__fig--bad' : ''}`}>{figure}</span> : null}
      {note ? <span className="tool__note">{note}</span> : null}
    </div>
  );
}

/**
 * One card. Phones: answer, inputs, breakdown. From 1024px up: inputs on the left, the answer and its
 * breakdown on the right, staying in view. `wide` is false where the column is narrow (inside a post).
 */
export function ToolCard({ warnings, answer, inputs, lines, after, wide = true }: { warnings?: ReactNode; answer: ReactNode; inputs: ReactNode; lines?: ReactNode; after?: ReactNode; wide?: boolean }) {
  return (
    <div className={`calc__box tool${wide ? ' tool--split' : ''}`}>
      {warnings ? <div className="tool__warn">{warnings}</div> : null}
      <div className="tool__result">
        <div className="tool__stick">
          <div className="tool__top">{answer}</div>
          {lines ? <div className="tool__lines">{lines}</div> : null}
        </div>
      </div>
      <div className="tool__inputs">{inputs}</div>
      {after ? <div className="tool__after">{after}</div> : null}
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
