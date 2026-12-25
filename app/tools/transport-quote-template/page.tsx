import ToolPage, { toolMeta } from '../../../components/tools/ToolPage';
import { QuoteTool } from '../../../components/tools/PaperTool';
import { SRC } from '../../../content/blog/sources';

const PATH = '/tools/transport-quote-template';
const DESCRIPTION = 'Free transport quote template for South African truckers. Fill it in online or download Excel, Word or PDF, with VAT, tolls and a fuel clause.';
export const metadata = toolMeta(PATH, 'Transport quotation template South Africa', DESCRIPTION);

export default function Page() {
  return (
    <ToolPage
      path={PATH}
      name="Transport quotation template"
      description={DESCRIPTION}
      app={false}
      typed
      a="Transport quotation template."
      b="Ready to send."
      lead="Fill it in and download it as PDF, Word or Excel. No sign-up."
      tool={<QuoteTool />}
    >
      <h2>What each line is for</h2>
      <ul>
        <li><b>Transport charge:</b> your price for the trip. Work it out first with the <a href="/tools/load-profit-calculator">load profit calculator</a>.</li>
        <li><b>Tolls:</b> show them on their own line so a toll change is easy to explain. See the <a href="/tools/truck-toll-calculator">toll calculator</a>.</li>
        <li><b>Fuel surcharge:</b> the change in diesel since you agreed the rate. See the <a href="/tools/fuel-surcharge-calculator">surcharge calculator</a>.</li>
        <li><b>Another charge:</b> border fees, escorts, loading help or anything else you pay for.</li>
      </ul>

      <h2>A finished example</h2>
      <p>
        Transport, City Deep to Prospecton: R&nbsp;28&nbsp;000,00. Tolls: R&nbsp;1&nbsp;107,83. Total excl. VAT: R&nbsp;29&nbsp;107,83. VAT at
        15%: R&nbsp;4&nbsp;366,17. Total incl. VAT: R&nbsp;33&nbsp;474,00. The prices are examples.
      </p>

      <h2>Terms worth including</h2>
      <p>
        How long the price holds, when payment is due, how many hours of waiting are free and what follows, and what happens if diesel
        moves before the trip. The wording filled in is a sample: have an attorney check it before you use it. Work out your waiting rate
        with the <a href="/tools/standing-time-calculator">standing time calculator</a>.
      </p>

      <h2>If you are not registered for VAT</h2>
      <p>
        Choose &quot;Not VAT registered&quot;. The quote then shows one total and no VAT. Registration is compulsory once taxable supplies
        pass R&nbsp;2,3 million in 12 months (<a href={SRC.sarsVat.url}>SARS</a>).
      </p>
      <p>
        Next: <a href="/tools/transport-invoice-template">invoice template</a> ·{' '}
        <a href="/blog/how-to-quote-freight-rates-south-africa-ai">how to quote a transport job</a> · <a href="/product/quoting">quoting in TruckWys</a>
      </p>
    </ToolPage>
  );
}
