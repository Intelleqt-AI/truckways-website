import '../../components/pages/pages-b.css';
import '../../components/tools/tools.css';
import { ToolHead, toolMeta } from '../../components/tools/ToolPage';
import { OldFigures } from '../../components/tools/shared';
import { todaySA } from '../../components/tools/today';
import { Closing } from '../../components/Blocks';
import { TOOL_LINKS } from '../../lib/tools/list';
import { DIESEL } from '../../lib/data/diesel';
import { TOLLS } from '../../lib/data/tolls';
import { jsonLd, SITE_URL } from '../../lib/site';
import { graph, breadcrumbSchema } from '../../lib/schema';
import { date, rand } from '../../lib/format';

export const revalidate = 3600;
const PATH = '/tools';
const DESCRIPTION = 'Free calculators and templates for South African truck owners: tolls, diesel, cost per km, surcharges, quotes and invoices. No sign-up.';
export const metadata = toolMeta(PATH, 'Free tools for South African transporters', DESCRIPTION);

export default function ToolsPage() {
  const jobs = [...new Set(TOOL_LINKS.map((t) => t.job))];
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd(
          graph(
            { '@type': 'CollectionPage', name: 'Free tools for transporters', url: `${SITE_URL}${PATH}`, description: DESCRIPTION, inLanguage: 'en-ZA' },
            breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Free tools', path: PATH }]),
          ),
        )}
      />
      <ToolHead a="Free tools" b="for transporters." lead="Work out a load, a toll bill or a surcharge, or fill in a quote. No sign-up, and nothing you type leaves your device." />
      <section className="tool-sec">
        <div className="wrap">
          <OldFigures stale={todaySA() > DIESEL.validUntil} validUntil={DIESEL.validUntil} what="diesel prices" />
          <OldFigures stale={todaySA() > TOLLS.validUntil} validUntil={TOLLS.validUntil} what="toll tariffs" />
          <p>
            Diesel, 50 ppm inland: <b>{rand(DIESEL.current.inland.ppm50, { cents: true })}</b> a litre from {date(DIESEL.effective)}, valid until {date(DIESEL.validUntil)}. Toll
            tariffs: from {date(TOLLS.effective)}, valid until {date(TOLLS.validUntil)}.
          </p>
          {jobs.map((j) => (
            <div key={j} className="toolgroup">
              <h2>{j}</h2>
              <div className="toolcards">
                {TOOL_LINKS.filter((t) => t.job === j).map((t) => (
                  <a key={t.href} href={t.href} className="toolcard">
                    <h3>{t.name}</h3>
                    <p>{t.line}</p>
                  </a>
                ))}
              </div>
            </div>
          ))}
          <div className="prose toolgroup">
            <h2>How we keep the figures current</h2>
            <p>
              Diesel prices come from <a href={DIESEL.source.url}>FIASA</a> and change on the first Wednesday of the month. Toll tariffs come from{' '}
              <a href={TOLLS.source.url}>SANRAL</a> and change on 1 March. Each tool shows its date, and says so when a figure is old.
            </p>
          </div>
        </div>
      </section>
      <Closing page="tools" />
    </>
  );
}
