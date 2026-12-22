import { MetadataRoute } from 'next';
import { getAllArticles } from '@/lib/articles';
import { CATEGORY_PAGES, productPath } from '@/lib/catalog';
import { SITE_URL } from '@/lib/site';
import { AREA_PAGES } from '@/lib/areas';
import { INFO_PAGES } from '@/lib/info-pages';
import { catalogUpdatedAt, getProducts } from '@/lib/data';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const now = new Date();
  const articles = getAllArticles();

  // Real "last changed" dates: Google ignores lastmod when it is always "now".
  const catalogUpdated = catalogUpdatedAt(products) ?? now;
  const blogUpdated = articles.length ? new Date(articles.map((a) => a.updated).sort().at(-1)!) : now;

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: catalogUpdated, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/products`, lastModified: catalogUpdated, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/prices`, lastModified: catalogUpdated, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/calculator`, lastModified: new Date('2026-12-22'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/about`, lastModified: new Date('2026-12-22'), changeFrequency: 'yearly', priority: 0.5 },
    { url: `${SITE_URL}/blog`, lastModified: blogUpdated, changeFrequency: 'weekly', priority: 0.7 },
  ];

  const infoPages: MetadataRoute.Sitemap = INFO_PAGES.map((d) => ({
    url: `${SITE_URL}${d.path}`,
    lastModified: new Date(d.updated),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const categoryPages: MetadataRoute.Sitemap = CATEGORY_PAGES.map((c) => ({
    url: `${SITE_URL}/ac/${c.slug}`,
    lastModified: catalogUpdated,
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }));

  const productPages: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}${productPath(p)}`,
    lastModified: p.updated_at ? new Date(p.updated_at) : now,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const blogPages: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${SITE_URL}/blog/${a.slug}`,
    lastModified: new Date(a.updated),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  // Area pages change only when we edit lib/areas.ts.
  const areasUpdated = new Date('2026-12-21');
  const areaPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/areas`, lastModified: areasUpdated, changeFrequency: 'monthly' as const, priority: 0.6 },
    ...AREA_PAGES.map((a) => ({ url: `${SITE_URL}/areas/${a.slug}`, lastModified: areasUpdated, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];

  return [...staticPages, ...infoPages, ...categoryPages, ...areaPages, ...productPages, ...blogPages];
}
