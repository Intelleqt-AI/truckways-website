import ToolPage, { toolMeta } from '../../../components/tools/ToolPage';
import { todaySA } from '../../../components/tools/today';
import { OldFigures } from '../../../components/tools/shared';
import { DIESEL } from '../../../lib/data/diesel';
import { SRC } from '../../../content/blog/sources';
import { date } from '../../../lib/format';

export const revalidate = 3600;
const PATH = '/tools/diesel-price';
const DESCRIPTION = 'This month’s wholesale diesel price in South Africa, inland and coast, 50ppm and 500ppm, and what it does to your cost per kilometre.';
export const metadata = toolMeta(PATH, 'Diesel price South Africa: 50ppm and 500ppm', DESCRIPTION);

const r = (v: number) => `R\u00a0${v.toFixed(2).replace('.', ',')}`;
const move = (now: number, before: number) => `${now < before ? '−' : '+'}${r(Math.abs(now - before))}`;

export default function Page() {
  const c = DIESEL.current;
  const p = DIESEL.previous;
  // Rounded to the cent first, as the price is shown, so the sums match the guides.
  const perKm = 0.46 * (Math.round(c.inland.ppm50 * 100) / 100);
  const rows = [
    ['50 ppm inland', c.inland.ppm50, p.inland.ppm50],
    ['50 ppm coast', c.coast.ppm50, p.coast.ppm50],
    ['500 ppm inland', c.inland.ppm500, p.inland.ppm500],
    ['500 ppm coast', c.coast.ppm500, p.coast.ppm500],
  ] as const;
  return (
    <ToolPage
      path={PATH}
      name="Diesel price"
      description={DESCRIPTION}
      app={false}
      cta="Price a load at this month's diesel"
      a="Wholesale diesel price."
      b={`${DIESEL.month}.`}
      lead={`Rand per litre, ${date(DIESEL.effective)} to ${date(DIESEL.validUntil)}.`}
      tool={
        <div className="calc__box tool tool--pair">
          <OldFigures stale={todaySA() > DIESEL.validUntil} validUntil={DIESEL.validUntil} what="diesel prices" />
          <div className="tool__answer">
            <span className="tool__label">50 ppm inland, per litre, {DIESEL.month}</span>
            <span className="tool__fig num">{r(c.inland.ppm50)}</span>
            <span className="tool__note">{move(c.inland.ppm50, p.inland.ppm50)} on {p.month}.</span>
          </div>
          <div className="prose">
            <div className="tbl">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Grade and area</th>
                    <th scope="col">Now</th>
                    <th scope="col">Change</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(([n, now, before]) => (
                    <tr key={n}>
                      <td>{n}</td>
                      <td>{r(now)}</td>
                      <td>{move(now, before)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="tool__hint">
            Source: <a className="ulink" href={DIESEL.source.url}>FIASA</a>. Checked {date(DIESEL.checked)}.
          </p>
        </div>
      }
    >
      <h2>What it means per kilometre</h2>
      <p>
        A truck using 46 litres per 100 km (an example, use your own) spends about {r(perKm)} a kilometre on diesel inland, or{' '}
        {`R\u00a0${Math.round(perKm * 12000).toLocaleString('en-ZA').replace(/,/g, '\u00a0')}`} on 12&nbsp;000 km a month. Put your own
        figures into the <a href="/blog/sa-fleet-operators-real-cost-per-kilometre">cost per km calculator</a>.
      </p>

      <h2>Wholesale price and pump price</h2>
      <p>
        These are wholesale list prices. Diesel has no fixed pump price, so what you pay at a filling station or under a fleet contract can
        differ. Price a load on what you actually pay.
      </p>

      <h2>Inland or coast</h2>
      <p>Inland diesel costs more because of the cost of moving fuel from the coast. Use the area where you fill up.</p>

      <h2>Levies in a litre</h2>
      <p>
        From {date('2026-12-02')} to {date('2027-01-05')} the general fuel levy on diesel is reduced to R&nbsp;2,43 a litre (
        <a href={SRC.levyReliefDec.url}>SARS</a>). With the Road Accident Fund levy of 225 cents and the carbon levy of 23 cents, that is
        R&nbsp;4,91 a litre. From 6 January 2027 the three go back to R&nbsp;6,41. Road freight does not qualify for the diesel refund (
        <a href={SRC.dieselRefund.url}>SARS</a>).
      </p>

      <h2>When it changes</h2>
      <p>
        On the first Wednesday of every month. The government publishes the adjustment a few days before (
        <a href={SRC.dmprPrices.url}>DMPR</a>). This page shows this month and the change from last month; the history is on{' '}
        <a href={DIESEL.source.url}>FIASA&apos;s page</a>.
      </p>
      <p>
        Next: <a href="/tools/fuel-surcharge-calculator">work out a fuel surcharge</a> ·{' '}
        <a href="/blog/fuel-cost-management-sa-fleets-strategies">cut your fuel use</a>
      </p>
    </ToolPage>
  );
}
