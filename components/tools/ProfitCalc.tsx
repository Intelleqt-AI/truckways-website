'use client';

import { useState } from 'react';
import { DIESEL, type Zone } from '../../lib/data/diesel';
import { CORRIDORS, PLAZAS, TOLLS, routeDefaults, type TollClass } from '../../lib/data/tolls';
import { WAGES } from '../../lib/data/wages';
import { cents, tollExclVat, tripCost } from '../../lib/tools/calc';
import { PROFIT_RULES as R } from '../../lib/tools/forms';
import { readForm } from '../../lib/tools/input';
import { Answer, Lines, NumberField, OldFigures, SelectField, ToolCard, dec, money, show, useStale } from './shared';

export default function ProfitCalc({ staleDiesel, staleTolls, staleWages }: { staleDiesel: boolean; staleTolls: boolean; staleWages: boolean }) {
  const [price, setPrice] = useState('30 000');
  const [route, setRoute] = useState<string>('jhb-dbn');
  const [cls, setCls] = useState('4');
  const [km, setKm] = useState(routeDefaults('jhb-dbn').km);
  const [hours, setHours] = useState(routeDefaults('jhb-dbn').hours);
  const [ownTolls, setOwnTolls] = useState('');
  const [load, setLoad] = useState('28');
  const [capacity, setCapacity] = useState('34');
  const [burn, setBurn] = useState('46');
  const [zone, setZone] = useState<Zone>('inland');
  const [diesel, setDiesel] = useState('');
  const [op, setOp] = useState('11');
  const [allow, setAllow] = useState(show(WAGES.nightAllowance.sa));
  const [back, setBack] = useState('auto');

  const c = CORRIDORS.find((x) => x.id === route);
  const key = `class${Number(cls) as TollClass}` as const;
  const official = DIESEL.current[zone].ppm50;
  const oldDiesel = useStale(DIESEL.validUntil, staleDiesel);
  const oldTolls = useStale(TOLLS.validUntil, staleTolls);
  const oldWages = useStale(WAGES.validUntil, staleWages);

  const form = readForm({
    price: { raw: price, rule: R.price },
    km: { raw: km, rule: R.km },
    hours: { raw: hours, rule: R.hours },
    burn: { raw: burn, rule: R.burn },
    op: { raw: op, rule: R.op },
    capacity: { raw: capacity, rule: R.capacity },
    load: { raw: load, rule: R.load },
    diesel: { raw: diesel, rule: R.diesel },
    allow: { raw: allow, rule: R.allow },
    tolls: { raw: c ? '0' : ownTolls, rule: R.tolls },
  });
  const v = form.values;
  const over = v.load !== null && v.capacity !== null && v.load > v.capacity;
  const problem = form.problem ?? (over ? 'The load is more than the truck payload' : null);
  const t = problem
    ? null
    : tripCost({
        distanceKm: v.km!,
        hours: v.hours!,
        // A blank load counts as a full one.
        loadT: v.load ?? v.capacity!,
        capacityT: v.capacity!,
        ratedBurn: v.burn!,
        dieselPrice: v.diesel ?? official,
        operatingPerKm: v.op!,
        tollsOneWay: c ? cents(c.plazas.reduce((s, n) => s + tollExclVat(PLAZAS.find((p) => p.name === n)![key]), 0)) : v.tolls!,
        allowancePerNight: v.allow!,
        emptyReturn: back === 'auto' ? null : back === 'yes',
        price: v.price,
      });
  const loss = (t?.margin ?? 0) < 0;

  return (
    <ToolCard
      warnings={
        oldDiesel || oldTolls || oldWages ? (
          <>
            <OldFigures stale={staleDiesel} validUntil={DIESEL.validUntil} what="diesel prices" />
            <OldFigures stale={staleTolls} validUntil={TOLLS.validUntil} what="toll tariffs" />
            <OldFigures stale={staleWages} validUntil={WAGES.validUntil} what="night allowance figures" />
          </>
        ) : null
      }
      answer={
        t ? (
          <Answer
            old={oldDiesel || oldTolls || oldWages}
            label={loss ? 'You lose on this load' : 'You make on this load'}
            figure={money(Math.abs(t.margin ?? 0))}
            bad={loss}
            note={`${t.marginPct === null ? '' : `${dec(t.marginPct)}% of the price. `}Break even at ${money(t.floor)}. For a 10% margin, ask ${money(t.targetPrice)}, excl. VAT.`}
          />
        ) : (
          <Answer label={problem!} />
        )
      }
      inputs={
        <>
          <div className="calc__inputs">
            <NumberField rule={R.price} label="Price offered, excl. VAT" unit="R" value={price} onChange={setPrice} />
            <SelectField
              label="Route"
              value={route}
              onChange={(id) => {
                setRoute(id);
                setKm(routeDefaults(id).km);
                setHours(routeDefaults(id).hours);
              }}
              options={[...CORRIDORS.map((x) => [x.id, x.name] as const), ['other', 'Another route'] as const]}
            />
            <NumberField rule={R.km} label="Distance one way" unit="km" value={km} onChange={setKm} hint="Check it against your own route." />
            <NumberField rule={R.hours} label="Driving time one way" unit="hours" value={hours} onChange={setHours} hint="An estimate. Use your own." />
            {c ? (
              <SelectField label="Truck class for tolls" value={cls} onChange={setCls} options={[['2', 'Class 2: two axles'], ['3', 'Class 3: three or four axles'], ['4', 'Class 4: five or more axles']]} />
            ) : (
              <NumberField rule={R.tolls} label="Tolls one way, excl. VAT" unit="R" value={ownTolls} onChange={setOwnTolls} hint="Type 0 if there are none." />
            )}
            <SelectField label="Trip home" value={back} onChange={setBack} options={[['auto', 'Empty (counted from 300 km)'], ['yes', 'Empty: count it'], ['no', 'I have a return load']]} />
            <NumberField rule={R.burn} label="Fuel use fully loaded" unit="litres per 100 km" value={burn} onChange={setBurn} hint="An example. Use your own." />
            <NumberField rule={R.op} label="Running cost, without diesel" unit="R a km" value={op} onChange={setOp} hint="Tyres, maintenance and fixed costs. An example." />
          </div>
          <details className="tool__more">
            <summary>Load, diesel price and driver</summary>
            <div className="calc__inputs">
              <NumberField rule={R.load} label="Load on the truck" unit="t" value={load} onChange={setLoad} hint="Leave empty for a full load." />
              <NumberField rule={R.capacity} label="Truck payload" unit="t" value={capacity} onChange={setCapacity} />
              <SelectField label="Where you fill up" value={zone} onChange={(z) => setZone(z as Zone)} options={[['inland', 'Inland'], ['coast', 'Coast']]} />
              <NumberField rule={R.diesel} label="Your own diesel price" unit="R a litre" value={diesel} onChange={setDiesel} hint={`Leave empty for the ${DIESEL.month} official price, ${money(cents(official))}.`} />
              <NumberField rule={R.allow} label="Driver night allowance" unit="R a night" value={allow} onChange={setAllow} hint="The council minimum in South Africa, unless you pay more." />
            </div>
          </details>
        </>
      }
      lines={
        t ? (
          <Lines
            rows={[
              ['Diesel, loaded', money(t.fuel)],
              ['Tolls, loaded', money(t.tolls)],
              ['Running cost, loaded', money(t.operating)],
              [`Driver nights (${t.nights} in all)`, money(cents(t.driver + t.driverReturn))],
              ...(t.emptyReturn
                ? ([['Diesel home empty', money(t.fuelReturn)], ['Tolls home empty', money(t.tollsReturn)], ['Running cost home empty', money(t.operatingReturn)]] as [string, string][])
                : []),
            ]}
            total={['Cost of the trip', money(t.floor)]}
          />
        ) : null
      }
    />
  );
}
