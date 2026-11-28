import { getBrands, getProducts } from '@/lib/data';
import { CATEGORY_PAGES, brandName, formatPrice, modelCode, productPath } from '@/lib/catalog';
import { BUSINESS, SITE_URL } from '@/lib/site';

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
    `- Website: ${SITE_URL}`,
    `- Phone / WhatsApp: ${BUSINESS.phone}, ${BUSINESS.phone2}`,
    `- Email: ${BUSINESS.email}`,
    `- Service area: ${BUSINESS.areasEn.join(', ')}`,
    `- Facebook: ${BUSINESS.facebook}`,
    '- Prices are in EGP for the unit; delivery and installation are quoted separately by area.',
    '',
    '## Price pages',
    `- [All air conditioners](${SITE_URL}/products)`,
    ...CATEGORY_PAGES.map((c) => `- [${c.titleAr}](${SITE_URL}/ac/${c.slug})`),
    '',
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
