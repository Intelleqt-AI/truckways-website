import type { MetadataRoute } from 'next';
import { POSTS } from '../content/blog';
import { SITE_URL } from '../lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  // Real content date, not the build timestamp — a fresh lastModified on every
  // deploy dilutes the freshness signal. Bump when page content actually changes.
  // Real content dates, not the build time. Bump a page's date when its copy changes.
  const legal = new Date('2026-08-04');
  const oct1 = new Date('2026-10-01');
  const dec25 = new Date('2026-12-25');
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: dec25, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/product`, lastModified: dec25, changeFrequency: 'monthly', priority: 0.9 },
    // Phase B feature pages and integrations (30 Sep 2026)
    { url: `${SITE_URL}/product/quoting`, lastModified: dec25, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/product/invoicing`, lastModified: oct1, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/product/debtors`, lastModified: dec25, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/product/reports`, lastModified: dec25, changeFrequency: 'monthly', priority: 0.8 },
    // AI page and the two coming-soon pages (1 Oct 2026)
    { url: `${SITE_URL}/product/ai`, lastModified: dec25, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/capital`, lastModified: oct1, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/integrations`, lastModified: dec25, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/pricing`, lastModified: dec25, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}/about`, lastModified: dec25, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/contact`, lastModified: oct1, changeFrequency: 'monthly', priority: 0.7 },
    ...['/tools', '/tools/load-profit-calculator', '/tools/truck-toll-calculator', '/tools/fuel-surcharge-calculator', '/tools/diesel-price', '/tools/standing-time-calculator', '/tools/transport-quote-template', '/tools/transport-invoice-template', '/tools/truck-driver-cost-calculator'].map((path) => ({
      url: `${SITE_URL}${path}`, lastModified: dec25, changeFrequency: 'monthly' as const, priority: 0.8,
    })),
    { url: `${SITE_URL}/blog`, lastModified: new Date(POSTS.map((p) => p.reviewed).sort().at(-1)!), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/privacy`, lastModified: oct1, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}/terms`, lastModified: oct1, changeFrequency: 'yearly', priority: 0.2 },
    // Play Console and App Store Review both require this to be reachable.
    { url: `${SITE_URL}/delete-account`, lastModified: dec25, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}/paia-manual`, lastModified: oct1, changeFrequency: 'yearly', priority: 0.2 },
  ];

  // Blog posts at /blog/<slug>; the old /blogs and /guides URLs 308 here and are not listed.
  const postPages: MetadataRoute.Sitemap = POSTS.map((g) => ({
    url: `${SITE_URL}/blog/${g.slug}`,
    lastModified: new Date(g.reviewed),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  return [...staticPages, ...postPages];
}
