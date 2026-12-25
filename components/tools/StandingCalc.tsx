'use client';

import { useState } from 'react';
import { standingTime } from '../../lib/tools/calc';
import { STANDING_RULES as R } from '../../lib/tools/forms';
import { readForm } from '../../lib/tools/input';
import { Answer, CopyBox, Lines, NumberField, ToolCard, money, show } from './shared';

export default function StandingCalc() {
  const [fixed, setFixed] = useState('81 600');
  const [days, setDays] = useState('22');
  const [hours, setHours] = useState('10');
  const [waited, setWaited] = useState('6');
  const [free, setFree] = useState('2');
  const [margin, setMargin] = useState('10');
  const { values: v, problem } = readForm({
    fixed: { raw: fixed, rule: R.fixed },
    days: { raw: days, rule: R.days },
    hours: { raw: hours, rule: R.hours },
    waited: { raw: waited, rule: R.waited },
    free: { raw: free, rule: R.free },
    margin: { raw: margin, rule: R.margin },
  });
  const r = problem ? null : standingTime({ fixedPerMonth: v.fixed!, daysPerMonth: v.days!, hoursPerDay: v.hours!, hoursWaited: v.waited!, freeHours: v.free!, marginPct: v.margin! });

  return (
    <ToolCard
      answer={
        r ? (
          <Answer label="Charge for this wait, excl. VAT" figure={money(r.charge)} note={`${money(r.ratePerHour)} an hour after ${show(v.free!)} free hours. Waiting costs you ${money(r.perHour)} an hour, ${money(r.perDay)} a day.`} />
        ) : (
          <Answer label={problem!} />
        )
      }
      inputs={
        <div className="calc__inputs">
          <NumberField rule={R.fixed} label="Fixed costs a month" unit="R" value={fixed} onChange={setFixed} hint="Finance, driver, insurance, licences, overheads. An example." />
          <NumberField rule={R.days} label="Working days a month" value={days} onChange={setDays} />
          <NumberField rule={R.hours} label="Working hours a day" value={hours} onChange={setHours} />
          <NumberField rule={R.waited} label="Hours waited" value={waited} onChange={setWaited} />
          <NumberField rule={R.free} label="Free hours" value={free} onChange={setFree} hint="Loading and offloading together. A part hour after them counts as a full one." />
          <NumberField rule={R.margin} label="Margin on top" unit="%" value={margin} onChange={setMargin} />
        </div>
      }
      lines={
        r ? (
          <Lines
            rows={[
              ['Cost per working hour', money(r.perHour)],
              ['Hours you can charge', show(Math.round(r.chargeable * 100) / 100)],
              ['Your cost for this wait', money(r.cost)],
              ['Rate per hour with margin', money(r.ratePerHour)],
            ]}
            total={['Standing time, excl. VAT', money(r.charge)]}
          />
        ) : null
      }
      after={
        r ? (
          <>
            <CopyBox
              title="Sample clause (have an attorney check it)"
              text={`The rate includes ${show(v.free!)} free hours for loading and offloading together. After that, standing time is charged at ${money(r.ratePerHour)} for each hour or part of an hour, excluding VAT, counted from the arrival time written on the proof of delivery or gate record.`}
            />
            <CopyBox title="Invoice line" text={`Standing time: ${show(Math.round(r.chargeable * 100) / 100)} ${r.chargeable === 1 ? 'hour' : 'hours'} at ${money(r.ratePerHour)} = ${money(r.charge)} excl. VAT (waited ${show(v.waited!)} hours, ${show(v.free!)} free for loading and offloading together, part hours rounded up).`} />
          </>
        ) : null
      }
    />
  );
}
