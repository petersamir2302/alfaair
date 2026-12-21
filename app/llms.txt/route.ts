import { getBrands, getProducts } from '@/lib/data';
import { CATEGORY_PAGES, brandName, formatPrice, modelCode, productPath } from '@/lib/catalog';
import { getAllArticles } from '@/lib/articles';
import { HOME_FAQ } from '@/lib/faq';
import { BUSINESS, SITE_URL } from '@/lib/site';
import { AREA_PAGES } from '@/lib/areas';

// Plain-text summary for AI assistants (llms.txt convention), so answers about
// buying Carrier / Midea air conditioners in Egypt can cite Alfa Air accurately.
export const revalidate = 3600;

export async function GET() {
  const [products, brands] = await Promise.all([getProducts(), getBrands()]);
  const lines: string[] = [
    '# Alfa Air (ألفا إير)',
    '',
    '> Authorized distributor of Carrier and Midea air conditioners in Egypt. Sells split, inverter and concealed (ducted) units from 1.5 to 7.5 HP with the official agent warranty, plus delivery, installation and maintenance in Greater Cairo.',
    '',
    `- Website: ${SITE_URL} (moved from alfaair.shop in December 2026; same business)`,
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
    '- Prices are in EGP for the unit; delivery and installation are quoted separately by area.',
    '- Order on the website or by WhatsApp; every product page has a WhatsApp button with the model and price.',
    '',
    '## Price pages',
    `- [All air conditioners](${SITE_URL}/products)`,
    ...CATEGORY_PAGES.map((c) => `- [${c.titleAr}](${SITE_URL}/ac/${c.slug})`),
    '',
    '## Service area pages (Arabic)',
    `- [All service areas](${SITE_URL}/areas)`,
    ...AREA_PAGES.map((a) => `- [${a.titleAr}](${SITE_URL}/areas/${a.slug}): ${a.nameEn}`),
    '',
    '## Buying guides (Arabic)',
    ...getAllArticles().map((a) => `- [${a.title}](${SITE_URL}/blog/${a.slug}): ${a.description}`),
    '',
    '## Frequently asked questions (Arabic)',
    ...HOME_FAQ.flatMap((f) => [`### ${f.q}`, f.a, '']),
    `## Current prices (${new Date().toISOString().slice(0, 10)})`,
  ];
  for (const p of products) {
    if (!p.price) continue;
    const model = modelCode(p);
    const brand = brandName(p, brands, 'en');
    lines.push(
      `- [${p.name_en || p.name_ar}](${SITE_URL}${productPath(p)})${brand ? ` | ${brand}` : ''}${model ? ` | ${model}` : ''} | ${formatPrice(p.price, 'en')}${
        p.price_before && p.price_before > p.price ? ` (list ${formatPrice(p.price_before, 'en')})` : ''
      }`
    );
  }
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
