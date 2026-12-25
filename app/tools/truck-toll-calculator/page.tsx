import ToolPage, { toolMeta } from '../../../components/tools/ToolPage';
import TollCalc from '../../../components/tools/TollCalc';
import { todaySA } from '../../../components/tools/today';
import { PLAZAS, TOLLS } from '../../../lib/data/tolls';
import { SRC } from '../../../content/blog/sources';
import { date } from '../../../lib/format';

export const revalidate = 3600;
const PATH = '/tools/truck-toll-calculator';
const DESCRIPTION = 'Toll cost by route for class 2, 3 and 4 trucks at the 2026 SANRAL tariffs, plaza by plaza, with and without VAT. N1, N2, N3, N4 and N17.';
export const metadata = toolMeta(PATH, 'Truck toll calculator South Africa 2026', DESCRIPTION);

const r = (v: number) => `R\u00a0${v.toFixed(2).replace('.', ',')}`;

export default function Page() {
  const roads = [...new Set(PLAZAS.map((p) => p.road))];
  return (
    <ToolPage
      path={PATH}
      name="Truck toll calculator"
      description={DESCRIPTION}
      a="Truck toll calculator."
      b="Every plaza, by axle."
      lead={`Pick a route and your truck class. Tariffs from ${date(TOLLS.effective)}.`}
      tool={<TollCalc stale={todaySA() > TOLLS.validUntil} />}
    >
      <h2>Which class is my truck?</h2>
      <p>Count every axle on the vehicle as it travels, horse and trailers together.</p>
      <ul>
        <li>Class 2: a heavy vehicle with two axles.</li>
        <li>Class 3: a heavy vehicle with three or four axles.</li>
        <li>Class 4: a heavy vehicle with five or more axles, such as a superlink.</li>
      </ul>
      <p>
        SANRAL&apos;s <a href={SRC.sanralBooklet.url}>toll booklet</a> sets out the classes.
      </p>

      <h2>What the routes include</h2>
      <p>
        Each route counts the mainline plazas on that road, the same in both directions. Add a ramp plaza if your truck joins or leaves the
        road there. Check the list against your own trip: a detour or an early exit changes it.
      </p>

      <h2>Claiming the VAT</h2>
      <p>
        Toll tariffs include VAT. If you are a VAT vendor you can claim it back on each toll slip, so your cost is the tariff divided by 1,15.
        If you are not, the full tariff is your cost (<a href={SRC.vat404.url}>SARS VAT 404</a>).
      </p>

      <h2>Gauteng e-tolls</h2>
      <p>
        Road users stopped paying Gauteng e-tolls on 11 April 2024 (<a href={SRC.etolls.url}>Department of Transport</a>), so they are not
        counted here.
      </p>

      <h2>When tariffs change</h2>
      <p>
        SANRAL tariffs change on 1 March. These are valid until {date(TOLLS.validUntil)} and come from the{' '}
        <a href={TOLLS.source.url}>2026 tariff poster</a> (Government Gazettes 54087 and 54088).
      </p>

      <h2>Full 2026 table, VAT included</h2>
      {roads.map((road) => (
        <div key={road} className="tbl" role="region" aria-label={`${road} toll tariffs`} tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">{road} plaza</th>
                <th scope="col">Class 2</th>
                <th scope="col">Class 3</th>
                <th scope="col">Class 4</th>
              </tr>
            </thead>
            <tbody>
              {PLAZAS.filter((p) => p.road === road).map((p) => (
                <tr key={p.name}>
                  <td>{p.name}{p.ramp ? ' (ramp)' : ''}</td>
                  <td>{r(p.class2)}</td>
                  <td>{r(p.class3)}</td>
                  <td>{r(p.class4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      <p>
        Next: <a href="/tools/load-profit-calculator">is the load worth it?</a> · <a href="/blog/sa-fleet-operators-real-cost-per-kilometre">your cost per km</a> ·{' '}
        <a href="/blog/cross-border-trucking-southern-africa-multi-currency">cross-border costs</a> · <a href="/product/quoting">quoting in TruckWys</a>
      </p>
    </ToolPage>
  );
}
