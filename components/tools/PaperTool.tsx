'use client';

import { useState } from 'react';
import { docx, pdf, xlsx } from '../../lib/tools/files';
import { PAPER_RULES } from '../../lib/tools/forms';
import { check } from '../../lib/tools/input';
import { chargePaper, longDate, party, podDoc, totalsOf, amount, rands, type Line, type Paper, type Vat } from '../../lib/tools/paper';
import { NumberField, SelectField, ToolCard } from './shared';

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

function Downloads({ name, make, excel = true }: { name: string; make: () => Paper; excel?: boolean }) {
  return (
    <div className="tool__downloads">
      <button type="button" className="tool__btn" onClick={() => save(pdf(make().doc), name, 'pdf')}>Download PDF</button>
      <button type="button" className="tool__btn" onClick={() => save(docx(make().doc), name, 'docx')}>Download Word</button>
      {excel ? (
        <button type="button" className="tool__btn" onClick={() => save(xlsx(make().sheet.rows, make().sheet.widths), name, 'xlsx')}>Download Excel</button>
      ) : null}
    </div>
  );
}

function Text({ id, label, value, set, type = 'text', rows }: { id: string; label: string; value: string; set: (v: string) => void; type?: 'text' | 'date'; rows?: number }) {
  return (
    <div className={`field${rows ? ' tool__wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {rows ? (
        <textarea id={id} className="input" rows={rows} value={value} onChange={(e) => set(e.target.value)} />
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

const money = (raw: string) => check(raw, PAPER_RULES.money).value;
const qtyOf = (raw: string) => (raw.trim() ? check(raw, PAPER_RULES.qty).value : 1);
const line = (desc: string, price: string, qty = '1'): Line => ({ desc, price: money(price), qty: qtyOf(qty) });

const QUOTE_TERMS = [
  'Sample wording. Have an attorney check it before you use it.',
  'Payment: within 30 days of invoice.',
  'Waiting: 2 hours free at loading and 2 hours free at offloading, then charged by the hour.',
  'Fuel: if the official diesel price moves more than 5% before the trip, the fuel part of this quote changes by the same amount.',
  'Tolls, border and permit charges are at the rates in force on the trip date.',
].join('\n');

export function QuoteTool() {
  const [v, set] = useFields({
    name: '', address: '', vatNo: '', contact: '', cust: '', custAddress: '', number: '', date: '', valid: '7', load: '', from: '', to: '', truck: '',
    transport: '', tolls: '', fuel: '', otherName: '', other: '', vat: 'standard', terms: QUOTE_TERMS,
  });
  const vat = v.vat as Vat;
  const lines = [
    line(`Transport${v.from || v.to ? `, ${v.from || '…'} to ${v.to || '…'}` : ''}`, v.transport),
    line('Tolls', v.tolls),
    line('Fuel surcharge', v.fuel),
    ...(v.otherName || v.other ? [line(v.otherName || 'Other', v.other)] : []),
  ];
  const make = () =>
    chargePaper({
      title: 'Quotation',
      meta: [
        ['Quote number', v.number],
        ['Date', longDate(v.date)],
        ['Valid for', v.valid ? `${v.valid} days` : ''],
        ['Load', v.load],
        ['Truck', v.truck],
      ],
      parties: [
        party('From', [['Business name', v.name], ['Address', v.address], ...(vat === 'none' ? [] : ([['VAT number', v.vatNo]] as [string, string][])), ['Phone or email', v.contact]]),
        party('To', [['Customer', v.cust], ['Address', v.custAddress]]),
      ],
      lines,
      vat,
      totalLabel: vat === 'none' ? 'Total' : 'Total incl. VAT',
      notes: [{ heading: 'Terms', text: v.terms }],
    });
  const t = totalsOf(lines, vat);
  const f = (k: keyof typeof v, label: string, type?: 'date', rows?: number) => <Text id={`q-${k}`} label={label} value={v[k]} set={set(k)} type={type} rows={rows} />;
  const n = (k: keyof typeof v, label: string) => <NumberField rule={PAPER_RULES.money} label={label} unit="R, excl. VAT" value={v[k]} onChange={set(k)} />;
  return (
    <ToolCard
      answer={
        <div className="tool__answer">
          <span className="tool__label" aria-live="polite">{t ? `Quote total: ${rands(t.total)}` : 'Fill it in, or download it blank'}</span>
          <Downloads name="transport-quote" make={make} />
        </div>
      }
      inputs={
        <div className="calc__inputs">
          {f('name', 'Your business name')}
          {f('contact', 'Your phone or email')}
          {f('address', 'Your address')}
          <SelectField label="VAT" value={v.vat} onChange={set('vat')} options={[['standard', 'Add 15% VAT'], ['zero', 'Cross-border, 0% VAT'], ['none', 'Not VAT registered']]} />
          {vat === 'none' ? null : f('vatNo', 'Your VAT number')}
          {f('cust', 'Customer')}
          {f('custAddress', 'Customer address')}
          {f('number', 'Quote number')}
          {f('date', 'Date', 'date')}
          {f('valid', 'Valid for (days)')}
          {f('load', 'What you will carry')}
          {f('from', 'From')}
          {f('to', 'To')}
          {f('truck', 'Truck')}
          {n('transport', 'Transport charge')}
          {n('tolls', 'Tolls')}
          {n('fuel', 'Fuel surcharge')}
          {f('otherName', 'Another charge')}
          {n('other', 'Its amount')}
          {f('terms', 'Terms', undefined, 7)}
        </div>
      }
      lines={<Preview paper={make()} />}
    />
  );
}

export function InvoiceTool() {
  const [v, set] = useFields({
    vat: 'standard', name: '', address: '', vatNo: '', cust: '', custAddress: '', custVat: '', number: '', date: '', due: '', order: '', pod: '', load: '',
    transport: '', hours: '', rate: '', fuel: '', otherName: '', other: '', bank: '', note: '',
  });
  const vat = v.vat as Vat;
  const lines = [
    line(v.load ? `Transport: ${v.load}` : 'Transport', v.transport),
    line('Waiting time, per hour', v.rate, v.hours),
    line('Fuel surcharge', v.fuel),
    ...(v.otherName || v.other ? [line(v.otherName || 'Other', v.other)] : []),
  ];
  const note =
    vat === 'none' ? 'We are not registered for VAT, so no VAT is charged.' : vat === 'zero' ? 'International transport of goods: VAT charged at 0%.' : '';
  const make = () =>
    chargePaper({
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
      totalLabel: 'Amount due',
      notes: [
        { heading: 'Pay to', text: v.bank || 'Bank: ______________   Branch code: ______________\nAccount number: ______________' },
        { heading: 'Payment reference', text: v.number || 'Use the invoice number' },
        { heading: 'Note', text: [note, v.note].filter(Boolean).join('\n') },
      ],
    });
  const t = totalsOf(lines, vat);
  const missing = [
    !v.name && 'your business name',
    !v.address && 'your address',
    vat !== 'none' && !v.vatNo && 'your VAT number',
    !v.cust && 'the customer’s name',
    !v.custAddress && 'the customer’s address',
    !v.number && 'an invoice number',
    !v.date && 'the date',
    !t && 'an amount',
  ].filter(Boolean);
  const f = (k: keyof typeof v, label: string, type?: 'date', rows?: number) => <Text id={`i-${k}`} label={label} value={v[k]} set={set(k)} type={type} rows={rows} />;
  const n = (k: keyof typeof v, label: string, unit = 'R, excl. VAT') => <NumberField rule={PAPER_RULES.money} label={label} unit={unit} value={v[k]} onChange={set(k)} />;
  return (
    <ToolCard
      answer={
        <div className="tool__answer">
          <span className="tool__label" aria-live="polite">{t ? `Amount due: ${rands(t.total)}` : 'Fill it in, or download it blank'}</span>
          <Downloads name="transport-invoice" make={make} />
          <span className="tool__note">{missing.length ? `Still to fill in: ${missing.join(', ')}.` : 'The main details are filled in. Check them before you send.'}</span>
        </div>
      }
      inputs={
        <div className="calc__inputs">
          <SelectField label="VAT" value={v.vat} onChange={set('vat')} options={[['standard', 'Add 15% VAT'], ['zero', 'Cross-border, 0% VAT'], ['none', 'Not VAT registered']]} />
          {f('name', 'Your business name')}
          {f('address', 'Your address')}
          {vat === 'none' ? null : f('vatNo', 'Your VAT number')}
          {f('cust', 'Customer')}
          {f('custAddress', 'Customer address')}
          {vat === 'none' ? null : f('custVat', 'Customer VAT number, if any')}
          {f('number', 'Invoice number')}
          {f('date', 'Date of issue', 'date')}
          {f('due', 'Payment due', 'date')}
          {f('order', 'Customer order or load number')}
          {f('pod', 'POD number')}
          {f('load', 'Load and route')}
          {n('transport', 'Transport charge')}
          <NumberField rule={PAPER_RULES.qty} label="Waiting hours charged" unit="hours" value={v.hours} onChange={set('hours')} />
          {n('rate', 'Waiting rate', 'R an hour')}
          {n('fuel', 'Fuel surcharge')}
          {f('otherName', 'Another charge')}
          {n('other', 'Its amount')}
          {f('bank', 'Bank details', undefined, 3)}
          {f('note', 'Note', undefined, 2)}
        </div>
      }
      lines={<Preview paper={make()} />}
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
