'use client';

import { useState } from 'react';
import { DIESEL, type Zone } from '../../lib/data/diesel';
import { cents, costPerKm } from '../../lib/tools/calc';
import { CPK_RULES as R } from '../../lib/tools/forms';
import { readForm } from '../../lib/tools/input';
import { Answer, Lines, NumberField, OldFigures, SelectField, ToolCard, money, useStale } from './shared';

export default function CpkCalc({ stale }: { stale: boolean }) {
  const [zone, setZone] = useState<Zone>('inland');
  const [burn, setBurn] = useState('46');
  const [fixed, setFixed] = useState('81 600');
  const [km, setKm] = useState('12 000');
  const [tyres, setTyres] = useState('2,40');
  const [maint, setMaint] = useState('1,80');
  const [loaded, setLoaded] = useState('80');
  const old = useStale(DIESEL.validUntil, stale);
  const price = cents(DIESEL.current[zone].ppm50);
  const { values: v, problem } = readForm({
    km: { raw: km, rule: R.km },
    burn: { raw: burn, rule: R.burn },
    fixed: { raw: fixed, rule: R.fixed },
    tyres: { raw: tyres, rule: R.tyres },
    maint: { raw: maint, rule: R.maint },
    loaded: { raw: loaded, rule: R.loaded },
  });
  const r = problem ? null : costPerKm({ fixedPerMonth: v.fixed!, kmPerMonth: v.km!, litresPer100: v.burn!, dieselPrice: price, tyresPerKm: v.tyres!, maintenancePerKm: v.maint!, loadedSharePct: v.loaded! });

  return (
    <ToolCard
      wide={false}
      warnings={old ? <OldFigures stale={stale} validUntil={DIESEL.validUntil} what="diesel prices" /> : null}
      answer={r ? <Answer old={old} label="Your cost per kilometre, before tolls" figure={money(r.total)} note={`${money(r.perLoadedKm)} per loaded km. ${money(r.perMonth)} a month.`} /> : <Answer label={problem!} />}
      inputs={
        <div className="calc__inputs">
          <NumberField rule={R.km} label="Kilometres a month" value={km} onChange={setKm} />
          <NumberField rule={R.burn} label="Fuel use" unit="litres per 100 km" value={burn} onChange={setBurn} />
          <NumberField rule={R.fixed} label="Fixed costs a month" unit="R" value={fixed} onChange={setFixed} hint="Finance, driver, insurance, licences, overheads." />
          <NumberField rule={R.tyres} label="Tyres" unit="R a km" value={tyres} onChange={setTyres} />
          <NumberField rule={R.maint} label="Maintenance" unit="R a km" value={maint} onChange={setMaint} />
          <NumberField rule={R.loaded} label="Kilometres that are loaded" unit="%" value={loaded} onChange={setLoaded} />
          <SelectField label="Where you fill up" value={zone} onChange={(z) => setZone(z as Zone)} options={[['inland', 'Inland'], ['coast', 'Coast']]} />
        </div>
      }
      lines={
        r ? (
          <Lines
            rows={[
              [`Diesel at ${money(price)} a litre`, money(r.diesel)],
              ['Tyres', money(r.tyres)],
              ['Maintenance', money(r.maintenance)],
              ['Fixed costs', money(r.fixed)],
            ]}
            total={['Cost per km', money(r.total)]}
          />
        ) : null
      }
    />
  );
}
