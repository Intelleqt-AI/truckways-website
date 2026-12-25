'use client';

import { useState } from 'react';
import { DIESEL, type Zone } from '../../lib/data/diesel';
import { CORRIDORS, PLAZAS, TOLLS, type TollClass } from '../../lib/data/tolls';
import { WAGES } from '../../lib/data/wages';
import { cents, tollExclVat, tripCost } from '../../lib/tools/calc';
import { Answer, Lines, NumberField, OldFigures, SelectField, dec, money, parse, show } from './shared';

export default function ProfitCalc({ staleDiesel, staleTolls, staleWages }: { staleDiesel: boolean; staleTolls: boolean; staleWages: boolean }) {
  const [price, setPrice] = useState('30000');
  const [route, setRoute] = useState<string>('jhb-dbn');
  const [cls, setCls] = useState('4');
  const [km, setKm] = useState('570');
  const [hours, setHours] = useState('8');
  const [ownTolls, setOwnTolls] = useState('0');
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
  const tollsOneWay = c ? cents(c.plazas.reduce((s, n) => s + tollExclVat(PLAZAS.find((p) => p.name === n)![key]), 0)) : parse(ownTolls);
  const official = DIESEL.current[zone].ppm50;
  const ready = parse(km) > 0;
  const t = tripCost({
    distanceKm: parse(km), hours: parse(hours), loadT: parse(load), capacityT: parse(capacity), ratedBurn: parse(burn),
    dieselPrice: diesel.trim() ? parse(diesel) : official, operatingPerKm: parse(op), tollsOneWay,
    allowancePerNight: parse(allow), emptyReturn: back === 'auto' ? null : back === 'yes', price: parse(price),
  });
  const loss = (t.margin ?? 0) < 0;

  return (
    <div className="calc__box tool">
      <OldFigures stale={staleDiesel} validUntil={DIESEL.validUntil} what="diesel prices" />
      <OldFigures stale={staleTolls} validUntil={TOLLS.validUntil} what="toll tariffs" />
      <OldFigures stale={staleWages} validUntil={WAGES.validUntil} what="night allowance figures" />
      {ready ? (
        <Answer
          label={loss ? 'You lose on this load' : 'You make on this load'}
          figure={money(Math.abs(t.margin ?? 0))}
          bad={loss}
          note={`${t.marginPct === null ? '' : `${dec(t.marginPct)}% of the price. `}Break even at ${money(t.floor)}. For a 10% margin, ask ${money(t.targetPrice)}, excl. VAT.`}
        />
      ) : (
        <Answer label="Enter the distance" figure="–" note="Type the one-way kilometres to see the answer." />
      )}
      <div className="calc__inputs">
        <NumberField label="Price offered, excl. VAT" unit="R" value={price} onChange={setPrice} />
        <SelectField label="Route" value={route} onChange={(v) => { setRoute(v); const x = CORRIDORS.find((y) => y.id === v); setKm(x?.km ? String(x.km) : ''); }} options={[...CORRIDORS.map((x) => [x.id, x.name] as const), ['other', 'Another route'] as const]} />
        <NumberField label="Distance one way" unit="km" value={km} onChange={setKm} hint="Check it against your own route." />
        <NumberField label="Driving time one way" unit="hours" value={hours} onChange={setHours} />
        {c ? (
          <SelectField label="Truck class for tolls" value={cls} onChange={setCls} options={[['2', 'Class 2: two axles'], ['3', 'Class 3: three or four axles'], ['4', 'Class 4: five or more axles']]} />
        ) : (
          <NumberField label="Tolls one way, excl. VAT" unit="R" value={ownTolls} onChange={setOwnTolls} />
        )}
        <SelectField label="Trip home" value={back} onChange={setBack} options={[['auto', 'Empty (counted from 300 km)'], ['yes', 'Empty: count it'], ['no', 'I have a return load']]} />
      </div>
      <details className="tool__more">
        <summary>Your truck and your costs</summary>
        <p className="tool__hint">These are examples. Put in your own.</p>
        <div className="calc__inputs">
          <NumberField label="Load on the truck" unit="t" value={load} onChange={setLoad} />
          <NumberField label="Truck payload" unit="t" value={capacity} onChange={setCapacity} />
          <NumberField label="Fuel use fully loaded" unit="litres per 100 km" value={burn} onChange={setBurn} />
          <SelectField label="Where you fill up" value={zone} onChange={(v) => setZone(v as Zone)} options={[['inland', 'Inland'], ['coast', 'Coast']]} />
          <NumberField label="Your own diesel price" unit="R a litre" value={diesel} onChange={setDiesel} hint={`Leave empty for the ${DIESEL.month} official price, ${money(cents(official))}.`} />
          <NumberField label="Running cost, without diesel" unit="R a km" value={op} onChange={setOp} hint="Tyres, maintenance and fixed costs." />
          <NumberField label="Driver night allowance" unit="R a night" value={allow} onChange={setAllow} hint="The council minimum in South Africa, unless you pay more." />
        </div>
      </details>
      {ready ? (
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
      ) : null}
    </div>
  );
}
