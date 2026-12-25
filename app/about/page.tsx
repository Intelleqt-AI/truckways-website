import { Check, X } from 'lucide-react';
import '../../components/pages/pages-b.css';
import { TextLink, SectionHeader } from '../../components/ui';
import { Closing } from '../../components/Blocks';
import { PhotoHero, Split, DL } from '../../components/pages/blocks';
import { pageMeta } from '../../components/pages/meta';
import { FACTS } from '../../lib/facts';
import { SITE_URL, jsonLd } from '../../lib/site';
import { graph, breadcrumbSchema, ids } from '../../lib/schema';

const PATH = '/about';

const NUMBER_WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
/** "Six roles": one role per user, so never "6 roles per user". */
const ROLE_COUNT = `${NUMBER_WORDS[FACTS.roles.length] ?? FACTS.roles.length} roles`;
export const metadata = pageMeta({
  path: PATH,
  title: 'About: South African load-to-cash software',
  description:
    'TruckWys (Pty) Ltd is a Cape Town company building software for the money side of trucking: price, invoice, collect. What we are, and what we are not.',
  og: 'about',
  ogAlt: 'About TruckWys: the money side of running trucks.',
});

const CRUMBS = [
  { name: 'Home', path: '/' },
  { name: 'About', path: PATH },
];

const BELIEFS = [
  'A quote should show its working.',
  'The invoice should exist the day the load delivers.',
  'Owners should know who owes them before it is 90 days.',
  'Software should say plainly what is not live yet.',
];

const IS = [
  { t: 'Quoting from real costs', href: '/product/quoting' },
  { t: 'Invoicing on delivery', href: '/product/invoicing' },
  { t: 'Debtors and reminders', href: '/product/debtors' },
  { t: 'Reports and margin', href: '/product/reports' },
];
const ISNT = ['A TMS', 'Tracking or telematics', 'Dispatch, routing or scheduling', 'Your accounting system'];

const aboutPage = {
  '@type': 'AboutPage',
  '@id': `${SITE_URL}${PATH}#page`,
  url: `${SITE_URL}${PATH}`,
  name: 'About TruckWys',
  inLanguage: 'en-ZA',
  about: { '@id': ids.org },
  isPartOf: { '@id': ids.website },
};

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(graph(aboutPage, breadcrumbSchema(CRUMBS)))} />

      <PhotoHero
        // R10: "Sunset over a highway with mountains in background" (Table Mountain sunset, Cape Town), by Alicia Christin Gerald
        // (https://unsplash.com/@allysphotos), https://unsplash.com/photos/sunset-over-a-highway-with-mountains-in-background-2kSQVzmbtlU,
        // Unsplash Licence (https://unsplash.com/license), checked not Unsplash+ (premium=false, plus=false). Clear dusk, the road into
        // Cape Town under Devil's Peak and Lion's Head; the gantry boards and plates are silhouettes, nothing is legible. 2:1 crop, levels
        // stretched, a gentle S-curve, saturation 0.7, slightly cooler; the scrim darkens only behind the text.
        src="/covers/pages/about-cape-town-dusk.jpg"
        position="50% 60%"
        positionPhone="70% 60%"
        eyebrow="About TruckWys"
        a="The money side"
        b="of running trucks."
        lead="TruckWys is South African software for the part of trucking that decides whether a year was good: price, invoice, collect. Founded in Cape Town in 2025."
        place="Highway into Cape Town at sunset"
      />

      <section className="sec" aria-labelledby="believe-h">
        <div className="wrap">
          <Split id="believe-h" a="What we believe." b="We build to these." line="Every screen in TruckWys has to pass these four lines.">
            <ol className="b-beliefs list-reset">
              {BELIEFS.map((b) => (
                <li key={b} className="reveal">
                  {b}
                </li>
              ))}
            </ol>
          </Split>
        </div>
      </section>

      <section className="sec sec--grey" aria-labelledby="is-h">
        <div className="wrap">
          <SectionHeader
            id="is-h"
            a="What TruckWys is."
            b="And what it isn't."
            line="It works next to the TMS, tracking and books you already run. It does not replace them."
          />
          <div className="b-isnt">
            <div className="reveal">
              <h3>TruckWys is</h3>
              <ul className="list-reset">
                {IS.map((i) => (
                  <li key={i.t}>
                    <Check strokeWidth={1.75} aria-hidden="true" />
                    <a href={i.href}>{i.t}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="reveal">
              <h3>TruckWys isn&apos;t</h3>
              <ul className="list-reset">
                {ISNT.map((t) => (
                  <li key={t}>
                    <X strokeWidth={1.75} aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/*
        TODO(owner) Q6: founder note. Written and signed by the founder in their own words (at most 120 words),
        with a real email address and, only if one exists, a real photo (1:1, radius 12). Not rendered until provided.
        Template for the founder to rewrite, never to publish as is: brief §4.8.
      */}

      <section className="sec" aria-labelledby="security-h">
        <div className="wrap">
          <SectionHeader id="security-h" a="Security and POPIA." b="Who sees what." line="How you sign in, and what happens to your data." />
          <div className="b-duo">
            <div className="b-duo__b b-duo__b--full reveal">
              <DL two
                rows={[
                  ['Sign-in', 'Email and password. Turn on two-factor in Settings and each sign-in also asks for a six-digit code sent by email.'],
                  ['Sign-up', 'Your email is confirmed with a six-digit code, valid for 10 minutes.'],
                  ['Sessions', 'See where you are signed in, and log out any session.'],
                  ['Roles', `${ROLE_COUNT}: ${FACTS.roles.join(', ')}. Each person has one.`],
                  ['Integrations', 'Passwords and keys for connected systems are encrypted at rest. All traffic is over TLS.'],
                  ['Hosting', `${FACTS.hosting}. Some features, such as Copilot and email, send what they need to providers outside South Africa: see the Privacy policy.`],
                  [
                    'Your data',
                    <>
                      Delete your account in Settings, or{' '}
                      <a className="ulink" href="/delete-account">
                        on our website
                      </a>
                      .
                    </>,
                  ],
                  // TODO(owner) Q11: data-pooling wording. Omitted until confirmed.
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <Closing
        page="about"
        line="Fleets of 50 or more, TMS partners, or anything this page does not answer: Grant McEvoy reads every message and replies by email."
        extra={
          <TextLink href="/contact" cta="talk_to_us" loc="closing">
            Talk to Grant
          </TextLink>
        }
      />
    </>
  );
}
