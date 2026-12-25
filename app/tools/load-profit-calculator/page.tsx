import ToolPage, { toolMeta } from '../../../components/tools/ToolPage';
import ProfitCalc from '../../../components/tools/ProfitCalc';
import { todaySA } from '../../../components/tools/today';
import { DIESEL } from '../../../lib/data/diesel';
import { TOLLS } from '../../../lib/data/tolls';
import { WAGES } from '../../../lib/data/wages';

export const revalidate = 3600;
const PATH = '/tools/load-profit-calculator';
const DESCRIPTION = 'Offered a load? Enter the rate, route and truck. See profit or loss in rand after diesel, tolls, driver nights and the empty trip home.';
export const metadata = toolMeta(PATH, 'Truck load profit calculator in rand', DESCRIPTION);

export default function Page() {
  const today = todaySA();
  return (
    <ToolPage
      path={PATH}
      name="Load profit calculator"
      description={DESCRIPTION}
      a="Is this load"
      b="worth it?"
      lead="Put in the price you were offered. Change the rest to match your truck."
      tool={<ProfitCalc staleDiesel={today > DIESEL.validUntil} staleTolls={today > TOLLS.validUntil} staleWages={today > WAGES.validUntil} />}
    >
      <h2>How it is worked out</h2>
      <ul>
        <li>Diesel: your truck burns less than its full-load figure when lighter. Empty, it is taken at 70% of it.</li>
        <li>Tolls: the mainline plazas on the route at your truck class, without VAT.</li>
        <li>Driver nights: one for every 9 driving hours after the first, at the allowance you enter.</li>
        <li>Running cost: your tyres, maintenance and fixed costs for each kilometre.</li>
        <li>The trip home: counted when you drive one way 300 km or more, unless you have a return load.</li>
      </ul>
      <p>
        These are the rules TruckWys uses to cost a quote. It does not include cross-border fees, loading charges or waiting time.
      </p>

      <h2>Empty or loaded on the way home</h2>
      <p>
        An empty return is a real cost of the outbound load. If you have a return load, the trip home belongs to that load, so choose &quot;I
        have a return load&quot; and price the return on its own. See <a href="/blog/fleet-profitability-south-africa-ai-powered-pricing">return load rates</a>.
      </p>

      <h2>When a small loss can still make sense</h2>
      <p>
        A load that pays more than the extra it costs you, when the truck would otherwise drive that way empty, leaves you better off than
        refusing it. That is a reason for a once-off backload, not for a regular rate.
      </p>
      <p>
        Next: <a href="/tools/truck-toll-calculator">tolls by plaza</a> · <a href="/blog/sa-fleet-operators-real-cost-per-kilometre">your cost per km</a> ·{' '}
        <a href="/product/quoting">quoting in TruckWys</a>
      </p>
    </ToolPage>
  );
}
