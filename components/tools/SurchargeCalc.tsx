'use client';

import { useState } from 'react';
import { DIESEL, type Zone } from '../../lib/data/diesel';
import { surcharge } from '../../lib/tools/calc';
import { SURCHARGE_RULES as R } from '../../lib/tools/forms';
import { readForm } from '../../lib/tools/input';
import { Answer, CopyBox, Lines, NumberField, OldFigures, SelectField, ToolCard, dec, money, show, useStale } from './shared';

const r2 = (x: number) => Math.round(x * 100) / 100;

export default function SurchargeCalc({ stale }: { stale: boolean }) {
  const [base, setBase] = useState('August 2026');
  const [own, setOwn] = useState('26,41');
  const [zone, setZone] = useState<Zone>('inland');
  const [share, setShare] = useState('40');
  const [rate, setRate] = useState('30 000');
  const [threshold, setThreshold] = useState('0');
  const old = useStale(DIESEL.validUntil, stale);
  const { values: v, problem } = readForm({
    own: { raw: base === 'own' ? own : '1', rule: R.own },
    share: { raw: share, rule: R.share },
    rate: { raw: rate, rule: R.rate },
    threshold: { raw: threshold, rule: R.threshold },
  });
  // Whole cents, as published on the page, so the sum can be checked by hand.
  const basePrice = base === 'own' ? v.own : r2((DIESEL.baseMonths.find((m) => m.month === base) ?? DIESEL.baseMonths[0])[zone]);
  const now = r2(DIESEL.current[zone].ppm50);
  const r = problem ? null : surcharge({ basePrice: basePrice!, newPrice: now, fuelSharePct: v.share!, rate: v.rate!, thresholdPct: v.threshold! });
  const where = zone === 'inland' ? 'inland' : 'coastal';
  const falls = (r?.amount ?? 0) < 0;
  const sign = r && r.amount > 0 ? '+' : '';
  const baseWhen = base === 'own' ? 'the date we agreed the rate' : base;
  const trigger = v.threshold ? `by more than ${show(v.threshold)}%` : 'at all';

  return (
    <ToolCard
      warnings={old ? <OldFigures stale={stale} validUntil={DIESEL.validUntil} what="diesel prices" /> : null}
      answer={
        r ? (
          <Answer
            old={old}
            label={falls ? 'Reduce the rate by' : 'Fuel surcharge'}
            figure={`${sign}${dec(Math.abs(r.pct))}%`}
            note={r.applies ? `${money(Math.abs(r.amount))} ${falls ? 'off' : 'on'} a ${money(v.rate!)} rate. New rate ${money(r.newRate)} excl. VAT.` : `Diesel moved ${dec(r.movePct)}%, within your ${show(v.threshold!)}% limit, so the rate stays.`}
          />
        ) : (
          <Answer label={problem!} />
        )
      }
      inputs={
        <div className="calc__inputs">
          <SelectField label="Month you agreed the rate" value={base} onChange={setBase} options={[...DIESEL.baseMonths.map((m) => [m.month, m.month] as const), ['own', 'My own base price'] as const]} />
          {base === 'own' ? <NumberField rule={R.own} label="Base diesel price" unit="R a litre" value={own} onChange={setOwn} /> : null}
          <SelectField label="Where you fill up" value={zone} onChange={(z) => setZone(z as Zone)} options={[['inland', 'Inland'], ['coast', 'Coast']]} />
          <NumberField rule={R.share} label="Fuel share of the rate" unit="%" value={share} onChange={setShare} />
          <NumberField rule={R.rate} label="Agreed rate per load, excl. VAT" unit="R" value={rate} onChange={setRate} />
          <NumberField rule={R.threshold} label="Only change if diesel moves more than" unit="%" value={threshold} onChange={setThreshold} />
        </div>
      }
      lines={
        r ? (
          <Lines
            rows={[
              ['Base price', `${money(basePrice!)} a litre`],
              [`Price now, ${DIESEL.month}, 50 ppm ${where}`, `${money(now)} a litre`],
              ['Diesel moved', `${r.movePct > 0 ? '+' : ''}${dec(r.movePct)}%`],
              ['Move × fuel share', `${r.pct > 0 ? '+' : ''}${dec(r.pct)}%`],
            ]}
            total={['New rate excl. VAT', money(r.newRate)]}
          />
        ) : null
      }
      after={
        // Nothing to copy once the price is old.
        r && !old ? (
          <>
            <CopyBox
              title="Sample fuel clause"
              text={`Sample wording, to be checked by an attorney. The rate of ${money(v.rate!)} excluding VAT is based on the official ${where} 50 ppm diesel price of ${money(basePrice!)} a litre (${baseWhen}). If the official price in force on the trip date is different ${trigger}, the rate changes by the percentage change in the price multiplied by a fuel share of ${show(v.share!)}%, up or down.`}
            />
            <CopyBox
              title="Message to your client"
              text={
                r.applies && r.amount !== 0
                  ? `Good day. The official ${where} diesel price is ${money(now)} a litre for ${DIESEL.month}, against ${money(basePrice!)} when we agreed our rate. Under our fuel clause the rate ${falls ? 'comes down' : 'goes up'} by ${dec(Math.abs(r.pct))}%, to ${money(r.newRate)} excluding VAT. Kind regards`
                  : `Good day. The official ${where} diesel price is ${money(now)} a litre for ${DIESEL.month}. Our rate of ${money(v.rate!)} excluding VAT stays the same. Kind regards`
              }
            />
          </>
        ) : null
      }
    />
  );
}
