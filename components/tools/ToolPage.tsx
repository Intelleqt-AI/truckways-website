import type { ReactNode } from 'react';
import '../pages/pages-b.css';
import './tools.css';
import { pageMeta } from '../pages/meta';
import { jsonLd, signupUrl, SITE_URL } from '../../lib/site';
import { graph, breadcrumbSchema } from '../../lib/schema';
import { TextLink, TwoTone } from '../ui';
import { Closing } from '../Blocks';

export const toolMeta = (path: string, title: string, description: string) =>
  pageMeta({ path, title, description, og: 'quoting', ogAlt: 'TruckWys: quote from real costs.' });

export function ToolHead({ a, b, lead }: { a: string; b: string; lead: ReactNode }) {
  return (
    <header className="tool-head">
      <div className="wrap">
        <TwoTone as="h1" className="h1" a={a} b={b} />
        <p className="lead">{lead}</p>
      </div>
    </header>
  );
}

/** A calculator page: short heading, the tool, then the method and the figures. */
export default function ToolPage({
  path, name, description, a, b, lead, tool, children, app = true, cta = 'TruckWys does this on every load', typed = app,
}: {
  path: string;
  name: string;
  description: string;
  a: string;
  b: string;
  lead: ReactNode;
  tool: ReactNode;
  children: ReactNode;
  app?: boolean;
  cta?: string;
  /** The visitor types into it: say that it stays on the device. */
  typed?: boolean;
}) {
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'Free tools', path: '/tools' },
    { name, path },
  ];
  const nodes: object[] = [breadcrumbSchema(crumbs)];
  if (app)
    nodes.unshift({
      '@type': 'WebApplication',
      name,
      url: `${SITE_URL}${path}`,
      description,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any',
      inLanguage: 'en-ZA',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'ZAR' },
    });
  const slug = path.split('/').pop();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(graph(...nodes))} />
      <ToolHead a={a} b={b} lead={lead} />
      <section className="tool-sec" aria-label={name}>
        <div className="wrap">
          {tool}
          {typed ? <p className="tool__hint tool__aside">What you type stays on this device. Nothing is sent to us.</p> : null}
          <p className="tool__aside">
            <TextLink href={signupUrl(`tool-${slug}`)}>{cta}</TextLink>
          </p>
        </div>
      </section>
      <section className="sec sec--grey">
        <div className="wrap">
          <div className="prose">{children}</div>
        </div>
      </section>
      <Closing page={`tool-${slug}`} />
    </>
  );
}
