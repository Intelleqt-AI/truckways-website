import ToolPage, { toolMeta } from '../../../components/tools/ToolPage';
import SurchargeCalc from '../../../components/tools/SurchargeCalc';
import { todaySA } from '../../../components/tools/today';
import { DIESEL } from '../../../lib/data/diesel';

export const revalidate = 3600;
const PATH = '/tools/fuel-surcharge-calculator';
const DESCRIPTION = 'Work out a diesel surcharge from the official price. Pick your base month, see the percentage and rand, and copy a sample fuel clause.';
export const metadata = toolMeta(PATH, 'Fuel surcharge calculator South Africa', DESCRIPTION);

export default function Page() {
  return (
    <ToolPage
      path={PATH}
      name="Fuel surcharge calculator"
      description={DESCRIPTION}
      a="Fuel surcharge calculator."
      b="From the official diesel price."
      lead="Say when you agreed the rate and how much of it is fuel."
      tool={<SurchargeCalc stale={todaySA() > DIESEL.validUntil} />}
    >
      <h2>The formula</h2>
      <p>Surcharge = (price now − base price) ÷ base price × fuel share of the rate.</p>
      <p>
        Worked example: a rate agreed in August 2026, when 50 ppm inland diesel was R&nbsp;26,41, with fuel at 40% of the rate. At R&nbsp;30,66
        in December 2026: (30,66 − 26,41) ÷ 26,41 × 40% = 6,4%. On a R&nbsp;30&nbsp;000 load that is about R&nbsp;1&nbsp;931.
      </p>

      <h2>Choosing a fuel share</h2>
      <p>
        Use your own figures: diesel cost for the trip divided by the price. As a check, the Road Freight Association&apos;s chief executive
        has put fuel at{' '}
        <a href="https://satrucker.co.za/october-diesel-price-increase-transporters-south-africa/">35% to 55% of operating costs</a>,
        depending on vehicles, routes and work.
      </p>

      <h2>When diesel falls</h2>
      <p>
        A fair clause works both ways. If diesel drops below your base price, the rate comes down by the same sum. Customers accept a clause
        more readily when they can see it does.
      </p>

      <h2>The clause</h2>
      <p>
        The clause the calculator writes is a sample. Have an attorney check it before you use it. In TruckWys, a quote can carry a fuel price
        clause that moves the fuel part by the same amount as the official price; see <a href="/product/quoting">quoting</a>.
      </p>
      <p>
        Next: <a href="/tools/diesel-price">this month&apos;s diesel price</a> ·{' '}
        <a href="/blog/how-to-quote-freight-rates-south-africa-ai">how to quote a transport job</a>
      </p>
    </ToolPage>
  );
}
