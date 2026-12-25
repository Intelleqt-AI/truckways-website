'use client';

import { useState } from 'react';
import { DIESEL, type Zone } from '../../lib/data/diesel';
import { cents, costPerKm } from '../../lib/tools/calc';
import { Answer, Lines, NumberField, OldFigures, SelectField, money, parse } from './shared';

export default function CpkCalc({ stale }: { stale: boolean }) {
  const [zone, setZone] = useState<Zone>('inland');
  const [burn, setBurn] = useState('46');
  const [fixed, setFixed] = useState('81600');
  const [km, setKm] = useState('12000');
  const [tyres, setTyres] = useState('2,40');
  const [maint, setMaint] = useState('1,80');
  const [loaded, setLoaded] = useState('80');
  const price = DIESEL.current[zone].ppm50;
  const r = costPerKm({ fixedPerMonth: parse(fixed), kmPerMonth: parse(km), litresPer100: parse(burn), dieselPrice: price, tyresPerKm: parse(tyres), maintenancePerKm: parse(maint), loadedSharePct: parse(loaded) });

  return (
    <div className="calc__box tool">
      <OldFigures stale={stale} validUntil={DIESEL.validUntil} what="diesel prices" />
      <Answer label="Your cost per kilometre, before tolls" figure={money(r.total)} note={`${money(r.perLoadedKm)} per loaded km. ${money(r.perMonth)} a month.`} />
      <div className="calc__inputs">
        <NumberField label="Kilometres a month" value={km} onChange={setKm} />
        <NumberField label="Fuel use" unit="litres per 100 km" value={burn} onChange={setBurn} />
        <NumberField label="Fixed costs a month" unit="R" value={fixed} onChange={setFixed} hint="Finance, driver, insurance, licences, overheads." />
        <NumberField label="Tyres" unit="R a km" value={tyres} onChange={setTyres} />
        <NumberField label="Maintenance" unit="R a km" value={maint} onChange={setMaint} />
        <NumberField label="Kilometres that are loaded" unit="%" value={loaded} onChange={setLoaded} />
        <SelectField label="Where you fill up" value={zone} onChange={(v) => setZone(v as Zone)} options={[['inland', 'Inland'], ['coast', 'Coast']]} />
      </div>
      <Lines
        rows={[
          [`Diesel at ${money(cents(price))} a litre`, money(r.diesel)],
          ['Tyres', money(r.tyres)],
          ['Maintenance', money(r.maintenance)],
          ['Fixed costs', money(r.fixed)],
        ]}
        total={['Cost per km', money(r.total)]}
      />
    </div>
  );
}
