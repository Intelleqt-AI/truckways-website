import ToolPage, { toolMeta } from '../../../components/tools/ToolPage';
import DriverCalc from '../../../components/tools/DriverCalc';
import { todaySA } from '../../../components/tools/today';
import { WAGES } from '../../../lib/data/wages';
import { rands } from '../../../lib/tools/paper';
import { date } from '../../../lib/format';

export const revalidate = 3600;
const PATH = '/tools/truck-driver-cost-calculator';
const DESCRIPTION = '2026 minimum weekly wages by truck class and the R\u00a0243,63 night allowance, with a calculator for what a driver costs you a trip and a month.';
export const metadata = toolMeta(PATH, 'Truck driver wages and allowances 2026', DESCRIPTION);

export default function Page() {
  return (
    <ToolPage
      path={PATH}
      name="Truck driver cost calculator"
      description={DESCRIPTION}
      a="What a truck driver costs."
      b="Wages and nights away."
      lead={`Night away in South Africa: at least ${rands(WAGES.nightAllowance.sa)}. Outside it: ${rands(WAGES.nightAllowance.crossBorder)}.`}
      tool={<DriverCalc stale={todaySA() > WAGES.validUntil} />}
    >
      <h2>Minimum weekly wages</h2>
      <p>
        General freight and furniture removal, {date(WAGES.effective)} to {date(WAGES.validUntil)} (
        <a href={WAGES.source.url}>council circular</a>). Courier and cash-in-transit work have their own tables.
      </p>
      <div className="tbl">
        <table>
          <thead>
            <tr>
              <th scope="col">Driver</th>
              <th scope="col">Grade</th>
              <th scope="col">A week, at least</th>
            </tr>
          </thead>
          <tbody>
            {WAGES.weekly.map((w) => (
              <tr key={w.id}>
                <td>{w.label}</td>
                <td>{w.grade}</td>
                <td>{rands(w.rand)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Night allowance</h2>
      <p>
        In South Africa: R&nbsp;67,83 for the absence plus three meals at R&nbsp;58,60, which is {rands(WAGES.nightAllowance.sa)}. Outside
        South Africa: R&nbsp;170,70 plus three meals at R&nbsp;105,45, which is {rands(WAGES.nightAllowance.crossBorder)}.
      </p>

      <h2>What the minimum leaves out</h2>
      <p>
        Overtime, the employer&apos;s share of council funds, leave, any bonus, night work and dangerous goods allowances, training and
        medicals. The 6% increase from March 2026 applied to actual wages, so a driver already above the minimum has a higher figure. Add
        your own under &quot;other costs&quot;.
      </p>

      <h2>New rates</h2>
      <p>New rates are due on 1 March 2027. This page will say its figures are old after {date(WAGES.validUntil)} until it is updated.</p>
      <p>
        Next: <a href="/blog/true-cost-running-truck-fleet-south-africa-2026">cost of running a truck</a> ·{' '}
        <a href="/tools/load-profit-calculator">load profit</a> · <a href="/blog/cross-border-trucking-southern-africa-multi-currency">cross-border costs</a>
      </p>
    </ToolPage>
  );
}
