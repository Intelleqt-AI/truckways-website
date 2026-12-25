import ToolPage, { toolMeta } from '../../../components/tools/ToolPage';
import StandingCalc from '../../../components/tools/StandingCalc';

const PATH = '/tools/standing-time-calculator';
const DESCRIPTION = 'Work out what an hour of waiting costs your truck, set your free hours, and copy a sample standing time clause and invoice line. Free, no sign-up.';
export const metadata = toolMeta(PATH, 'Truck standing time calculator South Africa', DESCRIPTION);

const EWN = 'https://www.ewn.co.za/2026/12/10/lebombo-gridlock-squeezes-transport-smes-amid-port-spillover';

export default function Page() {
  return (
    <ToolPage
      path={PATH}
      name="Standing time calculator"
      description={DESCRIPTION}
      a="Standing time."
      b="What to charge when your truck waits."
      lead="Put in your own fixed costs and hours. The figures shown are examples."
      tool={<StandingCalc />}
    >
      <h2>How it is worked out</h2>
      <p>
        Cost per hour = fixed costs a month ÷ working days ÷ working hours a day. Only the time after your free hours is charged: the free
        hours cover loading and offloading together, and a part hour counts as a full one. The rate has
        your margin on top. In the example: R&nbsp;81&nbsp;600 ÷ 22 days ÷ 10 hours = R&nbsp;370,91 an hour.
      </p>

      <h2>Cost is the floor</h2>
      <p>
        This counts the costs that carry on while the truck stands. It does not count the load you missed because of the wait. The Road
        Freight Association&apos;s chief executive has put the cost of an idle truck at{' '}
        <a href={EWN}>about R&nbsp;12&nbsp;000 a day</a>, an estimate made during the December 2026 border queues. Your own figure may be
        very different.
      </p>

      <h2>Proof to collect</h2>
      <p>
        Arrival, start and departure times written on the delivery note and signed, a gate record where there is one, and your tracking
        record. The <a href="/blog/proof-of-delivery-invoice-on-delivery">free POD form</a> has lines for the times.
      </p>

      <h2>Standing time and demurrage</h2>
      <p>
        In road transport people use both for the same thing: the charge for a truck kept waiting. Demurrage is also what shipping lines
        charge for containers, which is a different bill. Say in your terms what you mean.
      </p>

      <h2>Border delays</h2>
      <p>
        Agree who carries border waiting before the truck leaves. Many clauses treat it separately from loading and offloading. See{' '}
        <a href="/blog/cross-border-trucking-southern-africa-multi-currency">cross-border trucking costs</a>.
      </p>
      <p>
        Next: <a href="/tools/transport-invoice-template">put it on an invoice</a>
      </p>
    </ToolPage>
  );
}
