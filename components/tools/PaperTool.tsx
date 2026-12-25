'use client';

import { useState, type ReactNode } from 'react';
import { docx, pdf, xlsx } from '../../lib/tools/files';
import { PAPER_RULES } from '../../lib/tools/forms';
import { readCharges, type ChargeRaw } from '../../lib/tools/input';
import { QUOTE_TERMS, chargePaper, longDate, party, podDoc, totalsOf, rands, type Line, type Paper, type Vat } from '../../lib/tools/paper';
import { NumberField, SelectField } from './shared';

const TYPES = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

/** Saves a file made here, on the visitor's device. */
export function save(data: Uint8Array, name: string, type: keyof typeof TYPES) {
  const url = URL.createObjectURL(new Blob([data as BlobPart], { type: TYPES[type] }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name}.${type}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** `held` stops the filled-in files while something typed needs fixing. */
function Downloads({ name, make, excel = true, held = false, label = 'Download' }: { name: string; make: () => Paper; excel?: boolean; held?: boolean; label?: string }) {
  return (
    <div className="tool__downloads" role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" className="tool__btn" disabled={held} onClick={() => save(pdf(make().doc), name, 'pdf')}>PDF</button>
      <button type="button" className="tool__btn" disabled={held} onClick={() => save(docx(make().doc), name, 'docx')}>Word</button>
      {excel ? (
        <button type="button" className="tool__btn" disabled={held} onClick={() => save(xlsx(make().sheet.rows, make().sheet.widths), name, 'xlsx')}>Excel</button>
      ) : null}
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="fgroup">
      <legend>{title}</legend>
      <div className="calc__inputs">{children}</div>
    </fieldset>
  );
}

/** Fields, then the page as it will download, then a download bar that stays in reach. */
function PaperForm({ fields, paper, blank, name, total, fix, missing }: { fields: ReactNode; paper: Paper; blank: () => Paper; name: string; total: string; fix: string[]; missing?: string }) {
  return (
    <div className="calc__box tool paperform">
      <div className="paperform__fields">{fields}</div>
      <div className="paperform__page">
        {missing ? <p className="tool__hint">{missing}</p> : null}
        <Preview paper={paper} />
        {fix.length ? <Downloads name={`blank-${name}`} make={blank} label="Blank template" /> : null}
      </div>
      <div className="paperform__bar">
        <div className="paperform__status" aria-live="polite">
          {fix.length ? <span className="field__err">Still to fix: {fix.join(', ')}.</span> : <span className="tool__label">{total}</span>}
        </div>
        <Downloads name={name} make={() => paper} held={fix.length > 0} />
      </div>
    </div>
  );
}

function Text({ id, label, value, set, type = 'text', rows }: { id: string; label: string; value: string; set: (v: string) => void; type?: 'text' | 'date'; rows?: number }) {
  return (
    <div className={`field${rows ? ' tool__wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {rows ? (
        // Tabbing in shows only the first line of a textarea, so bring the whole box clear of the bar. Never on a click.
        <textarea id={id} className="input" rows={rows} value={value} onChange={(e) => set(e.target.value)} onKeyUp={(e) => { if (e.key === 'Tab') e.currentTarget.scrollIntoView({ block: 'nearest' }); }} />
      ) : (
        <input id={id} className="input" type={type} autoComplete="off" value={value} onChange={(e) => set(e.target.value)} />
      )}
    </div>
  );
}

/** The document as it will download. */
function Preview({ paper }: { paper: Paper }) {
  const d = paper.doc;
  return (
    <div className="paper" role="region" aria-label={`Preview: ${d.title}`} tabIndex={0}>
      <h2 className="paper__title">{d.title}</h2>
      <dl>
        {d.meta.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="paper__parties">
        {d.parties.map((p) => (
          <div key={p.heading}>
            <b>{p.heading}</b>
            {p.lines.map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </div>
        ))}
      </div>
      <table>
        <thead>
          <tr>
            {d.table.head.map((h, i) => (
              <th key={h} scope="col" className={d.table.right.includes(i) ? 'r' : undefined}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {d.table.rows.map((r, y) => (
            <tr key={y}>
              {r.map((c, i) => (
                <td key={i} className={d.table.right.includes(i) ? 'r num' : undefined}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {d.totals.map(([k, v]) => (
        <p key={k} className="paper__total">
          <span>{k}</span>
          <span className="num">{v}</span>
        </p>
      ))}
      {d.notes.map((n) => (
        <div key={n.heading} className="paper__note">
          <b>{n.heading}</b>
          <p>{n.text}</p>
        </div>
      ))}
      {d.signatures?.map((s) => (
        <p key={s} className="paper__sign">{s}:</p>
      ))}
    </div>
  );
}

function useFields<T extends Record<string, string>>(start: T) {
  const [v, setV] = useState(start);
  const set = (k: keyof T) => (x: string) => setV((old) => ({ ...old, [k]: x }));
  return [v, set] as const;
}

const reading = (v: ChargeRaw) => readCharges(v, PAPER_RULES.money, PAPER_RULES.qty, PAPER_RULES.days);
const line = (desc: string, price: number | null, qty: number | null = 1): Line => ({ desc, price, qty });
const VAT_OPTIONS = [['standard', 'Add 15% VAT'], ['zero', 'Cross-border, 0% VAT'], ['none', 'Not VAT registered']] as const;

const QUOTE_START = {
  name: '', address: '', vatNo: '', contact: '', cust: '', custAddress: '', number: '', date: '', valid: '7', load: '', from: '', to: '', truck: '',
  transport: '', tolls: '', fuel: '', otherName: '', other: '', vat: 'standard', terms: QUOTE_TERMS,
};

function quote(v: typeof QUOTE_START) {
  const vat = v.vat as Vat;
  const c = reading({ ...v, days: v.valid });
  const lines = [
    line(`Transport${v.from || v.to ? `, ${v.from || '…'} to ${v.to || '…'}` : ''}`, c.transport),
    line('Tolls', c.tolls),
    line('Fuel surcharge', c.fuel),
    ...(v.otherName || v.other ? [line(v.otherName || 'Other', c.other)] : []),
  ];
  const hold = c.fix.length > 0;
  const paper = chargePaper({
    title: 'Quotation',
    meta: [
      ['Quote number', v.number],
      ['Date', longDate(v.date)],
      ['Valid for', v.valid.trim() && !hold ? `${v.valid.trim()} days` : ''],
      ['Load', v.load],
      ['Truck', v.truck],
    ],
    parties: [
      party('From', [['Business name', v.name], ['Address', v.address], ...(vat === 'none' ? [] : ([['VAT number', v.vatNo]] as [string, string][])), ['Phone or email', v.contact]]),
      party('To', [['Customer', v.cust], ['Address', v.custAddress]]),
    ],
    lines,
    vat,
    hold,
    totalLabel: vat === 'none' ? 'Total' : 'Total incl. VAT',
    notes: [{ heading: 'Terms', text: v.terms }],
  });
  return { paper, fix: c.fix, total: hold ? null : totalsOf(lines, vat) };
}

export function QuoteTool() {
  const [v, set] = useFields(QUOTE_START);
  const now = quote(v);
  const f = (k: keyof typeof v, label: string, type?: 'date', rows?: number) => <Text id={`q-${k}`} label={label} value={v[k]} set={set(k)} type={type} rows={rows} />;
  const n = (k: keyof typeof v, label: string) => <NumberField rule={PAPER_RULES.money} label={label} unit="R, excl. VAT" value={v[k]} onChange={set(k)} />;
  return (
    <PaperForm
      name="transport-quote"
      paper={now.paper}
      blank={() => quote({ ...QUOTE_START, vat: v.vat }).paper}
      fix={now.fix}
      total={now.total ? `Quote total: ${rands(now.total.total)}` : 'Fill it in, or download it blank'}
      fields={
        <>
          <Group title="Your business">
            {f('name', 'Your business name')}
            {f('contact', 'Your phone or email')}
            {f('address', 'Your address')}
            <SelectField label="VAT" value={v.vat} onChange={set('vat')} options={VAT_OPTIONS} />
            {v.vat === 'none' ? null : f('vatNo', 'Your VAT number')}
          </Group>
          <Group title="Customer">
            {f('cust', 'Customer')}
            {f('custAddress', 'Customer address')}
          </Group>
          <Group title="Load">
            {f('number', 'Quote number')}
            {f('date', 'Date', 'date')}
            <NumberField rule={PAPER_RULES.days} label="Valid for" unit="days" value={v.valid} onChange={set('valid')} />
            {f('load', 'What you will carry')}
            {f('from', 'From')}
            {f('to', 'To')}
            {f('truck', 'Truck')}
          </Group>
          <Group title="Charges">
            {n('transport', 'Transport charge')}
            {n('tolls', 'Tolls')}
            {n('fuel', 'Fuel surcharge')}
            {f('otherName', 'Another charge')}
            {n('other', 'Its amount')}
          </Group>
          <Group title="Terms">
            {f('terms', 'Terms', undefined, 7)}
            <p className="tool__hint tool__wide">Sample wording. Have an attorney check it before you use it.</p>
          </Group>
        </>
      }
    />
  );
}

const INVOICE_START = {
  vat: 'standard', name: '', address: '', vatNo: '', cust: '', custAddress: '', custVat: '', number: '', date: '', due: '', order: '', pod: '', load: '',
  transport: '', hours: '', rate: '', fuel: '', otherName: '', other: '', bank: '', note: '',
};

function invoice(v: typeof INVOICE_START) {
  const vat = v.vat as Vat;
  const c = reading(v);
  const lines = [
    line(v.load ? `Transport: ${v.load}` : 'Transport', c.transport),
    line('Waiting time, per hour', c.rate, c.hours),
    line('Fuel surcharge', c.fuel),
    ...(v.otherName || v.other ? [line(v.otherName || 'Other', c.other)] : []),
  ];
  const hold = c.fix.length > 0;
  const note = vat === 'none' ? 'We are not registered for VAT, so no VAT is charged.' : vat === 'zero' ? 'International transport of goods: VAT charged at 0%.' : '';
  const paper = chargePaper({
    title: vat === 'none' ? 'Invoice' : 'Tax invoice',
    meta: [
      ['Invoice number', v.number],
      ['Date of issue', longDate(v.date)],
      ['Payment due', longDate(v.due)],
      ['Order or load', v.order],
      ['POD number', v.pod],
    ],
    parties: [
      party('From', [['Business name', v.name], ['Address', v.address], ...(vat === 'none' ? [] : ([['VAT number', v.vatNo]] as [string, string][]))]),
      party('Bill to', [['Customer', v.cust], ['Address', v.custAddress], ...(vat === 'none' ? [] : ([['VAT number', v.custVat]] as [string, string][]))]),
    ],
    lines,
    vat,
    hold,
    totalLabel: 'Amount due',
    notes: [
      { heading: 'Pay to', text: v.bank || 'Bank: ______________   Branch code: ______________\nAccount number: ______________' },
      { heading: 'Payment reference', text: v.number || 'Use the invoice number' },
      { heading: 'Note', text: [note, v.note].filter(Boolean).join('\n') },
    ],
  });
  return { paper, fix: c.fix, total: hold ? null : totalsOf(lines, vat) };
}

export function InvoiceTool() {
  const [v, set] = useFields(INVOICE_START);
  const now = invoice(v);
  const vat = v.vat as Vat;
  const missing = [
    !v.name && 'your business name',
    !v.address && 'your address',
    vat !== 'none' && !v.vatNo && 'your VAT number',
    !v.cust && 'the customer’s name',
    !v.custAddress && 'the customer’s address',
    !v.number && 'an invoice number',
    !v.date && 'the date',
    !now.total && !now.fix.length && 'an amount',
  ].filter(Boolean);
  const f = (k: keyof typeof v, label: string, type?: 'date', rows?: number) => <Text id={`i-${k}`} label={label} value={v[k]} set={set(k)} type={type} rows={rows} />;
  const n = (k: keyof typeof v, label: string, unit = 'R, excl. VAT') => <NumberField rule={PAPER_RULES.money} label={label} unit={unit} value={v[k]} onChange={set(k)} />;
  return (
    <PaperForm
      name="transport-invoice"
      paper={now.paper}
      blank={() => invoice({ ...INVOICE_START, vat: v.vat }).paper}
      fix={now.fix}
      total={now.total ? `Amount due: ${rands(now.total.total)}` : 'Fill it in, or download it blank'}
      missing={missing.length ? `Still to fill in: ${missing.join(', ')}.` : 'The main details are filled in. Check them before you send.'}
      fields={
        <>
          <Group title="Your business">
            <SelectField label="VAT" value={v.vat} onChange={set('vat')} options={VAT_OPTIONS} />
            {f('name', 'Your business name')}
            {f('address', 'Your address')}
            {vat === 'none' ? null : f('vatNo', 'Your VAT number')}
          </Group>
          <Group title="Customer">
            {f('cust', 'Customer')}
            {f('custAddress', 'Customer address')}
            {vat === 'none' ? null : f('custVat', 'Customer VAT number, if any')}
          </Group>
          <Group title="Invoice">
            {f('number', 'Invoice number')}
            {f('date', 'Date of issue', 'date')}
            {f('order', 'Customer order or load number')}
            {f('pod', 'POD number')}
            {f('load', 'Load and route')}
          </Group>
          <Group title="Charges">
            {n('transport', 'Transport charge')}
            <NumberField rule={PAPER_RULES.qty} label="Waiting hours charged" unit="hours" value={v.hours} onChange={set('hours')} hint="After free time. A part hour counts as a full one." />
            {n('rate', 'Waiting rate', 'R an hour')}
            {n('fuel', 'Fuel surcharge')}
            {f('otherName', 'Another charge')}
            {n('other', 'Its amount')}
          </Group>
          <Group title="Terms">
            {f('due', 'Payment due', 'date')}
            {f('bank', 'Bank details', undefined, 3)}
            {f('note', 'Note', undefined, 2)}
          </Group>
        </>
      }
    />
  );
}

/** The printable proof of delivery form: a few details to pre-fill, the rest is written by hand. */
export function PodTool() {
  const [v, set] = useFields({ number: '', reference: '', date: '', truck: '', driver: '', from: '', to: '' });
  const make = () => ({ doc: podDoc(v), sheet: { rows: [], widths: [] } });
  const f = (k: keyof typeof v, label: string, type?: 'date') => <Text id={`p-${k}`} label={label} value={v[k]} set={set(k)} type={type} />;
  return (
    <div className="calc__box tool">
      <div className="tool__answer">
        <span className="tool__label">Proof of delivery form: print it blank, or fill in the trip first</span>
        <Downloads name="proof-of-delivery" make={make} excel={false} />
      </div>
      <details className="tool__more">
        <summary>Fill in the trip details</summary>
        <div className="calc__inputs">
          {f('number', 'POD number')}
          {f('reference', 'Order or load number')}
          {f('date', 'Date', 'date')}
          {f('truck', 'Truck and trailer')}
          {f('driver', 'Driver')}
          {f('from', 'Collected from')}
          {f('to', 'Delivered to')}
        </div>
      </details>
    </div>
  );
}
