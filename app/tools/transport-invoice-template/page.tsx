import ToolPage, { toolMeta } from '../../../components/tools/ToolPage';
import { InvoiceTool } from '../../../components/tools/PaperTool';
import { SRC } from '../../../content/blog/sources';

const PATH = '/tools/transport-invoice-template';
const DESCRIPTION = 'Free invoice template for transport services in South Africa, with or without VAT. Load number, waiting and fuel lines. Excel, Word or PDF.';
export const metadata = toolMeta(PATH, 'Transport invoice template South Africa', DESCRIPTION);

const SARS = 'https://www.sars.gov.za/businesses-and-employers/government/tax-invoices/';
const IN103 = 'https://www.sars.gov.za/lapd-intr-in-2018-06-in103-the-value-added-tax-treatment-of-supplies-of-international-and-ancillary-transport-services';

export default function Page() {
  return (
    <ToolPage
      path={PATH}
      name="Transport invoice template"
      description={DESCRIPTION}
      app={false}
      typed
      cta="TruckWys raises the invoice when the load is delivered"
      a="Transport invoice template."
      b="With and without VAT."
      lead="Fill it in and download it as PDF, Word or Excel. No sign-up."
      tool={<InvoiceTool />}
    >
      <h2>What SARS requires on a tax invoice</h2>
      <p>A VAT vendor&apos;s full tax invoice shows:</p>
      <ul>
        <li>the words &quot;tax invoice&quot;, &quot;VAT invoice&quot; or &quot;invoice&quot;</li>
        <li>your name, address and VAT registration number</li>
        <li>the customer&apos;s name and address, and their VAT number if they are a vendor</li>
        <li>a serial number and the date of issue</li>
        <li>an accurate description of the service, and the quantity</li>
        <li>the value, the VAT charged and the total</li>
      </ul>
      <p>
        Issue it within 21 days of the supply (<a href={SARS}>SARS: tax invoices</a>).
      </p>

      <h2>Full or abridged</h2>
      <p>
        Over R&nbsp;5&nbsp;000 you need a full tax invoice. At smaller amounts a shorter one is allowed, and at R&nbsp;50 or less none is
        required (<a href={SARS}>SARS</a>). This template is a full one, so it serves either way. A zero-rated supply always needs a full
        invoice (<a href={SRC.vat404.url}>SARS VAT 404</a>).
      </p>

      <h2>Cross-border loads at 0%</h2>
      <p>
        International transport of goods can be zero-rated. The rules turn on who is contracted for which part of the trip, so check your
        case and keep the proof that the goods crossed the border (<a href={IN103}>SARS Interpretation Note 103</a>).
      </p>

      <h2>If you are not registered for VAT</h2>
      <p>Do not charge VAT and do not call it a tax invoice. Choose &quot;Not VAT registered&quot; and the template does both.</p>

      <h2>Why invoices come back</h2>
      <p>
        A missing order number, no proof of delivery, or a total that does not match the agreed rate. Attach the signed POD (
        <a href="/blog/proof-of-delivery-invoice-on-delivery">free POD form</a>) and quote the customer&apos;s order number. Charging for
        waiting? Work it out with the <a href="/tools/standing-time-calculator">standing time calculator</a>.
      </p>
      <p>
        Next: <a href="/tools/transport-quote-template">quote template</a> · <a href="/product/invoicing">invoicing in TruckWys</a>
      </p>
    </ToolPage>
  );
}
