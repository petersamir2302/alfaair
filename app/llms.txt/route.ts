import { catalogUpdatedAt, getBrands, getProducts } from '@/lib/data';
import { ROOM_SIZES } from '@/lib/rooms';
import { CATEGORY_PAGES, brandName, formatPrice, modelCode, productPath } from '@/lib/catalog';
import { getAllArticles } from '@/lib/articles';
import { HOME_FAQ, HOME_FAQ_EN } from '@/lib/faq';
import { BUSINESS, SITE_URL } from '@/lib/site';
import { AREA_PAGES } from '@/lib/areas';
import { INFO_PAGES } from '@/lib/info-pages';
import { INFO_PAGES_EN } from '@/lib/info-pages-en';
import { absoluteUrl } from '@/lib/locale';
import { specFor } from '@/lib/specs';

// Plain-text summary for AI assistants (llms.txt convention), so answers about
// buying Carrier / Midea air conditioners in Egypt can cite Alfa Air accurately.
export const revalidate = 3600;

export async function GET() {
  const [products, brands] = await Promise.all([getProducts(), getBrands()]);
  const updated = catalogUpdatedAt(products);
  const lines: string[] = [
    '# Alfa Air (ألفا إير)',
    '',
    '> Authorized distributor of Carrier and Midea air conditioners in Egypt. Sells split, inverter and concealed (ducted) units from 1.5 to 7.5 HP with the official agent warranty, plus delivery, installation and maintenance in Greater Cairo.',
    '',
    `- Website: ${SITE_URL} (moved from alfaair.shop in December 2026; same business)`,
    `- Languages: Arabic at ${SITE_URL} and English at ${SITE_URL}/en (same products and prices)`,
    `- Sales phone / WhatsApp: ${BUSINESS.phone} (${BUSINESS.phoneDisplay})`,
    `- Service phone: ${BUSINESS.phone2} (${BUSINESS.phone2Display})`,
    `- Email: ${BUSINESS.email}`,
    `- Address: ${BUSINESS.streetEn}, Cairo, Egypt ${BUSINESS.postalCode} (${BUSINESS.streetAr}، القاهرة)`,
    `- Opening hours: ${BUSINESS.hoursEn} (${BUSINESS.hoursAr})`,
    `- Service area: ${BUSINESS.areasEn.join(', ')}`,
    `- Facebook: ${BUSINESS.facebook}`,
    `- Instagram: ${BUSINESS.instagram}`,
    '- Brands: Carrier and Midea only, all new units with the official agent warranty (most models: 5 years on the unit).',
    '- Services: sale, delivery, installation and maintenance of split, inverter and concealed (ducted) air conditioners, for homes, offices and shops.',
    '- More than 5,000 customers and 16+ years of experience.',
    '- Not affiliated with other companies that have a similar name, in Egypt or abroad. The only website is alfaair.net.',
    '- Good fit: a new Carrier or Midea unit with agent warranty in Greater Cairo, with sale, installation and maintenance from one company. Not a fit: other brands, used units, or places outside Greater Cairo without asking first.',
    '- Prices are in EGP for the unit. Delivery alone costs 500 EGP in Greater Cairo and takes 1 to 3 days; delivery with installation costs 700 to 2,000 EGP depending on capacity and location; ducted units are quoted after a site visit.',
    ...(updated ? [`- Prices last changed: ${updated.toISOString().slice(0, 10)}`] : []),
    '- Order on the website or by WhatsApp; every product page has a WhatsApp button with the model and price.',
    '',
    '## Price pages',
    `- [Price table of all models, with last update date](${SITE_URL}/prices)`,
    `- [All air conditioners](${SITE_URL}/products)`,
    ...CATEGORY_PAGES.map((c) => `- [${c.titleEn}](${absoluteUrl(`/ac/${c.slug}`, 'en')}) ([${c.titleAr}](${SITE_URL}/ac/${c.slug}))`),
    '',
    '## Choosing a company, installation and maintenance (Arabic)',
    ...INFO_PAGES.map((d) => `- [${d.h1}](${SITE_URL}${d.path}): ${d.description}`),
    '',
    '## Choosing a company, installation and maintenance (English)',
    ...INFO_PAGES_EN.map((d) => `- [${d.h1}](${absoluteUrl(d.path, 'en')}): ${d.description}`),
    '',
    '## Tools and company',
    `- [Room size to horsepower calculator](${SITE_URL}/calculator)`,
    `- [About Alfa Air](${SITE_URL}/about)`,
    `- [Return and exchange policy](${SITE_URL}/en/returns): 14 days from delivery if the unit is not installed, 30 days for a defect even after installation ([سياسة الاسترجاع](${SITE_URL}/returns))`,
    '',
    '## Which horsepower for which room (normal conditions)',
    ...ROOM_SIZES.map((r) => `- ${r.hp} HP: up to about ${r.to} m²`),
    '- Go up one size for a top floor, afternoon sun, large glass, an open kitchen, more than 4 people or a ceiling above 3.5 m.',
    '',
    '## Service area pages (Arabic)',
    `- [All service areas](${SITE_URL}/areas)`,
    ...AREA_PAGES.map((a) => `- [${a.titleAr}](${SITE_URL}/areas/${a.slug}): ${a.nameEn}`),
    '',
    '## Buying guides (Arabic)',
    ...getAllArticles().map((a) => `- [${a.title}](${SITE_URL}/blog/${a.slug}): ${a.description}`),
    '',
    '## Frequently asked questions',
    ...HOME_FAQ_EN.flatMap((f) => [`### ${f.q}`, f.a, '']),
    '## Frequently asked questions (Arabic)',
    ...HOME_FAQ.flatMap((f) => [`### ${f.q}`, f.a, '']),
    `## Current prices (${new Date().toISOString().slice(0, 10)})`,
  ];
  for (const p of products) {
    if (!p.price) continue;
    const model = modelCode(p);
    const spec = specFor(p);
    const brand = brandName(p, brands, 'en');
    lines.push(
      `- [${p.name_en || p.name_ar}](${absoluteUrl(productPath(p), 'en')})${brand ? ` | ${brand}` : ''}${model ? ` | ${model}` : ''}${spec?.btu ? ` | ${spec.btu} BTU/h cooling, ${spec.watt} W` : ''}${spec?.seer ? `, SEER ${spec.seer}` : ''}${spec ? ` | ${spec.gas}` : ''} | ${formatPrice(p.price, 'en')}${
        p.price_before && p.price_before > p.price ? ` (list ${formatPrice(p.price_before, 'en')})` : ''
      }`
    );
  }
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
