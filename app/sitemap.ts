import { MetadataRoute } from 'next';
import { getAllArticles } from '@/lib/articles';
import { CATEGORY_PAGES, productPath } from '@/lib/catalog';
import { AREA_PAGES } from '@/lib/areas';
import { INFO_PAGES } from '@/lib/info-pages';
import { RETURNS_PAGE } from '@/lib/returns';
import { catalogUpdatedAt, getProducts } from '@/lib/data';
import { absoluteUrl, alternatesFor, hasEnglish } from '@/lib/locale';

export const revalidate = 3600;

type Entry = MetadataRoute.Sitemap[number];

/** One entry per language; each names the other, so Google shows the right one to each visitor. */
function entries(path: string, lastModified: Date, changeFrequency: Entry['changeFrequency'], priority: number): Entry[] {
  if (!hasEnglish(path)) return [{ url: absoluteUrl(path), lastModified, changeFrequency, priority }];
  const { languages } = alternatesFor(path, 'ar');
  return [
    { url: absoluteUrl(path, 'ar'), lastModified, changeFrequency, priority, alternates: { languages } },
    { url: absoluteUrl(path, 'en'), lastModified, changeFrequency, priority: Math.round((priority - 0.2) * 10) / 10, alternates: { languages } },
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const now = new Date();
  const articles = getAllArticles();

  // Real "last changed" dates: Google ignores lastmod when it is always "now".
  // Product pages also changed on 22-12-2026, when every description was reviewed.
  const reviewed = new Date('2026-12-22');
  const catalogUpdated = catalogUpdatedAt(products) ?? now;
  const blogUpdated = articles.length ? new Date(articles.map((a) => a.updated).sort().at(-1)!) : now;
  const areasUpdated = new Date('2026-12-21');
  const latest = (d: Date) => (d > reviewed ? d : reviewed);

  return [
    ...entries('/', latest(catalogUpdated), 'daily', 1),
    ...entries('/products', latest(catalogUpdated), 'daily', 0.9),
    ...entries('/prices', latest(catalogUpdated), 'daily', 0.9),
    ...entries('/calculator', reviewed, 'monthly', 0.8),
    ...entries('/about', reviewed, 'yearly', 0.5),
    ...entries(RETURNS_PAGE.path, new Date(RETURNS_PAGE.updated), 'yearly', 0.3),
    ...entries('/blog', blogUpdated, 'weekly', 0.7),
    ...INFO_PAGES.flatMap((d) => entries(d.path, new Date(d.updated), 'monthly', 0.8)),
    ...CATEGORY_PAGES.flatMap((c) => entries(`/ac/${c.slug}`, latest(catalogUpdated), 'daily', 0.9)),
    ...entries('/areas', areasUpdated, 'monthly', 0.6),
    ...AREA_PAGES.flatMap((a) => entries(`/areas/${a.slug}`, areasUpdated, 'monthly', 0.7)),
    ...products.flatMap((p) => entries(productPath(p), latest(p.updated_at ? new Date(p.updated_at) : now), 'weekly', 0.8)),
    ...articles.flatMap((a) => entries(`/blog/${a.slug}`, new Date(a.updated), 'monthly', 0.7)),
  ];
}
