'use client';

import { useState } from 'react';
import { WAGES } from '../../lib/data/wages';
import { driverCost } from '../../lib/tools/calc';
import { DRIVER_RULES as R } from '../../lib/tools/forms';
import { readForm } from '../../lib/tools/input';
import { Answer, Lines, NumberField, OldFigures, SelectField, ToolCard, money, useStale } from './shared';

export default function DriverCalc({ stale }: { stale: boolean }) {
  const [cls, setCls] = useState('heavy');
  const [weekly, setWeekly] = useState('');
  const [nightsSa, setNightsSa] = useState('8');
  const [nightsOut, setNightsOut] = useState('0');
  const [other, setOther] = useState('');
  const [trips, setTrips] = useState('8');
  const old = useStale(WAGES.validUntil, stale);
  const grade = WAGES.weekly.find((w) => w.id === cls) ?? WAGES.weekly[2];
  const { values: v, problem: unread } = readForm({
    weekly: { raw: weekly, rule: R.weekly },
    nightsSa: { raw: nightsSa, rule: R.nightsSa },
    nightsOut: { raw: nightsOut, rule: R.nightsOut },
    other: { raw: other, rule: R.other },
    trips: { raw: trips, rule: R.trips },
  });
  const problem = unread ?? (v.nightsSa! + v.nightsOut! > 31 ? 'Check the nights away: 31 a month is the most, inside and outside South Africa together' : null);
  const r = problem
    ? null
    : driverCost({ weekly: v.weekly ?? grade.rand, nightsSa: v.nightsSa!, nightsOutside: v.nightsOut!, allowanceSa: WAGES.nightAllowance.sa, allowanceOutside: WAGES.nightAllowance.crossBorder, otherPerMonth: v.other ?? 0, tripsPerMonth: v.trips ?? 0 });
  const below = v.weekly !== null && v.weekly < grade.rand;

  return (
    <ToolCard
      warnings={old ? <OldFigures stale={stale} validUntil={WAGES.validUntil} what="council wages and allowances" /> : null}
      answer={
        r ? (
          <Answer
            old={old}
            label="One driver, a month"
            figure={money(r.month)}
            note={`${r.perTrip === null ? '' : `${money(r.perTrip)} a trip. `}${below ? `That wage is below the council minimum of ${money(grade.rand)} a week.` : ''}`}
          />
        ) : (
          <Answer label={problem!} />
        )
      }
      inputs={
        <div className="calc__inputs">
          <SelectField label="Driver" value={cls} onChange={setCls} options={WAGES.weekly.map((w) => [w.id, w.label] as const)} />
          <NumberField rule={R.weekly} label="Weekly wage" unit="R" value={weekly} onChange={setWeekly} hint={`Leave empty for the minimum, ${money(grade.rand)}.`} />
          <NumberField rule={R.nightsSa} label="Nights away in South Africa, a month" value={nightsSa} onChange={setNightsSa} />
          <NumberField rule={R.nightsOut} label="Nights outside South Africa, a month" value={nightsOut} onChange={setNightsOut} />
          <NumberField rule={R.other} label="Other costs a month" unit="R" value={other} onChange={setOther} hint="Your own figure: funds, leave, bonus, training, medicals." />
          <NumberField rule={R.trips} label="Trips a month" value={trips} onChange={setTrips} />
        </div>
      }
      lines={
        r ? (
          <Lines
            rows={[
              ['Wage (weekly × 52 ÷ 12)', money(r.wage)],
              ['Nights in South Africa', money(r.sa)],
              ['Nights outside South Africa', money(r.outside)],
              ['Other costs', money(v.other ?? 0)],
            ]}
            total={['A month', money(r.month)]}
          />
        ) : null
      }
    />
  );
}
