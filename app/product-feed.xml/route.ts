import { getBrands, getProducts } from '@/lib/data';
import { brandName, isConcealed, modelCode, plainText, productPath } from '@/lib/catalog';
import { cleanDescription } from '@/lib/rooms';
import { DELIVERY_DAYS, DELIVERY_FEE, SITE_URL } from '@/lib/site';

// Product file for Google Merchant Center, which fetches it daily. Same source as the product pages,
// so a price changed in the admin panel reaches Google by itself. The price must equal the page's price.
// Shipping is delivery without installation (DELIVERY_FEE), the same figure the product page and the cart show.
export const revalidate = 3600;

const esc = (s: string) =>
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = (u: string) => encodeURI(decodeURI(u.startsWith('http') ? u : `${SITE_URL}${u.startsWith('/') ? '' : '/'}${u}`));

export async function GET() {
  const [products, brands] = await Promise.all([getProducts(), getBrands()]);
  const items = products.flatMap((p) => {
    const images = [...new Set([p.image_url, ...(p.images ?? [])].filter((u): u is string => !!u))].map(abs);
    if (!p.price || !images.length) return [];
    const model = modelCode(p);
    const inStock = p.inventory === null || p.inventory === undefined || p.inventory > 0;
    const fields: [string, string | null | undefined][] = [
      ['id', p.id],
      ['title', p.name_ar.slice(0, 150)],
      ['description', plainText(cleanDescription(p.description_ar)).slice(0, 5000) || p.name_ar],
      ['link', abs(productPath(p))],
      ['image_link', images[0]],
      ...images.slice(1, 11).map((u): [string, string] => ['additional_image_link', u]),
      ['availability', inStock ? 'in_stock' : 'out_of_stock'],
      ['price', `${p.price.toFixed(2)} EGP`],
      ['brand', brandName(p, brands, 'en')],
      ['mpn', model],
      ['condition', 'new'],
      ['google_product_category', '605'], // Home & Garden > Household Appliances > Climate Control Appliances > Air Conditioners
      ['product_type', `تكييفات > ${isConcealed(p) ? 'كونسيلد' : 'سبليت'}`],
    ];
    return [`<item>\n${fields.filter(([, v]) => v).map(([k, v]) => `<g:${k}>${esc(v!)}</g:${k}>`).join('\n')}\n<g:shipping><g:country>EG</g:country><g:price>${DELIVERY_FEE.toFixed(2)} EGP</g:price><g:min_handling_time>${DELIVERY_DAYS.handling[0]}</g:min_handling_time><g:max_handling_time>${DELIVERY_DAYS.handling[1]}</g:max_handling_time><g:min_transit_time>${DELIVERY_DAYS.transit[0]}</g:min_transit_time><g:max_transit_time>${DELIVERY_DAYS.transit[1]}</g:max_transit_time></g:shipping>\n</item>`];
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>Alfa Air ألفا إير</title>
<link>${SITE_URL}</link>
<description>تكييفات كاريير وميديا</description>
${items.join('\n')}
</channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'X-Robots-Tag': 'noindex' } });
}
