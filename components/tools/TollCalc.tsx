'use client';

import { useState } from 'react';
import { CORRIDORS, PLAZAS, TOLLS, type TollClass } from '../../lib/data/tolls';
import { cents, tollExclVat } from '../../lib/tools/calc';
import { Answer, Lines, OldFigures, SelectField, ToolCard, money, useStale } from './shared';

export default function TollCalc({ stale }: { stale: boolean }) {
  const [route, setRoute] = useState<string>(CORRIDORS[0].id);
  const [cls, setCls] = useState('4');
  const [ramps, setRamps] = useState<string[]>([]);
  const old = useStale(TOLLS.validUntil, stale);
  const c = CORRIDORS.find((x) => x.id === route) ?? CORRIDORS[0];
  const key = `class${Number(cls) as TollClass}` as const;
  const mainline = c.plazas.map((n) => PLAZAS.find((p) => p.name === n)!);
  const roadRamps = PLAZAS.filter((p) => p.road === c.road && p.ramp);
  const paid = [...mainline, ...roadRamps.filter((p) => ramps.includes(p.name))];
  const incl = cents(paid.reduce((s, p) => s + p[key], 0));
  const excl = cents(paid.reduce((s, p) => s + tollExclVat(p[key]), 0));

  return (
    <ToolCard
      warnings={old ? <OldFigures stale={stale} validUntil={TOLLS.validUntil} what="toll tariffs" /> : null}
      answer={<Answer old={old} label={`One way, class ${cls}, VAT included`} figure={money(incl)} note={`${money(excl)} excl. VAT. Both ways: ${money(cents(incl * 2))} incl. VAT.`} />}
      inputs={
        <>
          <div className="calc__inputs">
            <SelectField label="Route" value={route} onChange={(v) => { setRoute(v); setRamps([]); }} options={CORRIDORS.map((x) => [x.id, x.name] as const)} />
            <SelectField label="Truck class" value={cls} onChange={setCls} options={[['2', 'Class 2: two axles'], ['3', 'Class 3: three or four axles'], ['4', 'Class 4: five or more axles']]} />
          </div>
          {roadRamps.length ? (
            <details className="tool__more">
              <summary>Add ramp plazas on the {c.road}</summary>
              <p className="tool__hint">Tick a ramp only if your truck joins or leaves the road there.</p>
              <fieldset>
                <legend className="sr-only">Ramp plazas on the {c.road}</legend>
                {roadRamps.map((p) => (
                  <label key={p.name}>
                    <input type="checkbox" checked={ramps.includes(p.name)} onChange={(e) => setRamps(e.target.checked ? [...ramps, p.name] : ramps.filter((n) => n !== p.name))} />
                    <span>{p.name}</span>
                    <span className="num">{money(p[key])}</span>
                  </label>
                ))}
              </fieldset>
            </details>
          ) : null}
        </>
      }
      lines={<Lines rows={paid.map((p) => [`${p.name}${p.ramp ? ' (ramp)' : ''}`, money(p[key])])} total={['Total incl. VAT', money(incl)]} />}
    />
  );
}
