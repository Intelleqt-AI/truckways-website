'use client';

import { useState } from 'react';
import { DIESEL, type Zone } from '../../lib/data/diesel';
import { surcharge } from '../../lib/tools/calc';
import { Answer, CopyBox, Lines, NumberField, OldFigures, SelectField, dec, money, parse, show } from './shared';

const r2 = (x: number) => Math.round(x * 100) / 100;

export default function SurchargeCalc({ stale }: { stale: boolean }) {
  const [base, setBase] = useState('August 2026');
  const [own, setOwn] = useState('26,41');
  const [zone, setZone] = useState<Zone>('inland');
  const [share, setShare] = useState('40');
  const [rate, setRate] = useState('30000');
  const [threshold, setThreshold] = useState('0');
  // Whole cents, as published on the page, so the sum can be checked by hand.
  const basePrice = base === 'own' ? parse(own) : r2((DIESEL.baseMonths.find((m) => m.month === base) ?? DIESEL.baseMonths[0])[zone]);
  const now = r2(DIESEL.current[zone].ppm50);
  const r = surcharge({ basePrice, newPrice: now, fuelSharePct: Math.min(parse(share), 100), rate: parse(rate), thresholdPct: parse(threshold) });
  const where = zone === 'inland' ? 'inland' : 'coastal';
  const sign = r.amount > 0 ? '+' : '';
  const baseWhen = base === 'own' ? 'the date we agreed the rate' : base;

  return (
    <div className="calc__box tool">
      <OldFigures stale={stale} validUntil={DIESEL.validUntil} what="diesel prices" />
      <Answer
        label={r.amount < 0 ? 'Reduce the rate by' : 'Fuel surcharge'}
        figure={`${sign}${dec(r.pct)}%`}
        note={r.applies ? `${money(Math.abs(r.amount))} ${r.amount < 0 ? 'off' : 'on'} a ${money(parse(rate))} rate. New rate ${money(r.newRate)} excl. VAT.` : `Diesel moved ${dec(r.movePct)}%, within your ${show(parse(threshold))}% limit, so the rate stays.`}
      />
      <div className="calc__inputs">
        <SelectField label="Month you agreed the rate" value={base} onChange={setBase} options={[...DIESEL.baseMonths.map((m) => [m.month, m.month] as const), ['own', 'My own base price'] as const]} />
        {base === 'own' ? <NumberField label="Base diesel price" unit="R a litre" value={own} onChange={setOwn} /> : null}
        <SelectField label="Where you fill up" value={zone} onChange={(v) => setZone(v as Zone)} options={[['inland', 'Inland'], ['coast', 'Coast']]} />
        <NumberField label="Fuel share of the rate" unit="%" value={share} onChange={setShare} />
        <NumberField label="Agreed rate per load, excl. VAT" unit="R" value={rate} onChange={setRate} />
        <NumberField label="Only change if diesel moves more than" unit="%" value={threshold} onChange={setThreshold} />
      </div>
      <Lines
        rows={[
          ['Base price', `${money(basePrice)} a litre`],
          [`Price now, ${DIESEL.month}, 50 ppm ${where}`, `${money(now)} a litre`],
          ['Diesel moved', `${r.movePct > 0 ? '+' : ''}${dec(r.movePct)}%`],
          ['Move × fuel share', `${sign}${dec(r.pct)}%`],
        ]}
        total={['New rate excl. VAT', money(r.newRate)]}
      />
      <CopyBox
        title="Sample fuel clause"
        text={`Sample wording, to be checked by an attorney. The rate of ${money(parse(rate))} excluding VAT is based on the official ${where} 50 ppm diesel price of ${money(basePrice)} a litre (${baseWhen}). If the official price in force on the trip date differs by more than ${show(parse(threshold))}%, the rate changes by that percentage multiplied by a fuel share of ${show(parse(share))}%, up or down.`}
      />
      <CopyBox
        title="Message to your client"
        text={r.applies && r.amount !== 0
          ? `Good day. The official ${where} diesel price is ${money(now)} a litre for ${DIESEL.month}, against ${money(basePrice)} when we agreed our rate. Under our fuel clause the rate ${r.amount < 0 ? 'comes down' : 'goes up'} by ${dec(Math.abs(r.pct))}%, to ${money(r.newRate)} excluding VAT. Kind regards`
          : `Good day. The official ${where} diesel price is ${money(now)} a litre for ${DIESEL.month}. Our rate of ${money(parse(rate))} excluding VAT stays the same. Kind regards`}
      />
    </div>
  );
}
