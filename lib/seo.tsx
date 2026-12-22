import type { Brand, Product } from '@/lib/supabase/types';
import { SITE_URL, BUSINESS } from '@/lib/site';
import { brandName, modelCode, plainText, productPath } from '@/lib/catalog';
import { cleanDescription, roomSizeFor } from '@/lib/rooms';

const abs = (u: string | null | undefined) => (!u ? undefined : u.startsWith('http') ? u : `${SITE_URL}${u.startsWith('/') ? '' : '/'}${u}`);

export function businessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': ['Store', 'HVACBusiness'],
    '@id': `${SITE_URL}/#business`,
    name: 'Alfa Air',
    // "Alpha Air" is how many people type the name (Search Console, Dec 2026).
    alternateName: ['ألفا إير', 'الفا اير', 'ألفا إير للتكييفات', 'AlfaAir', 'Alpha Air', 'Alfa Air Egypt'],
    description: 'ألفا إير موزع معتمد لتكييفات كاريير وميديا في مصر: بيع، توصيل، تركيب وصيانة في القاهرة الكبرى.',
    disambiguatingDescription:
      'شركة تكييفات في عين شمس الشرقية بالقاهرة، موقعها الوحيد alfaair.net. مش تابعة لأي شركة تانية اسمها قريب في مصر أو برّه.',
    url: SITE_URL,
    logo: `${SITE_URL}/brand/alfa-air-logo.png`,
    image: `${SITE_URL}/og-alfa-air.jpg`,
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    priceRange: '$$',
    currenciesAccepted: 'EGP',
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS.streetAr,
      addressLocality: 'عين شمس',
      addressRegion: 'القاهرة',
      postalCode: BUSINESS.postalCode,
      addressCountry: 'EG',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '23:59',
      },
    ],
    areaServed: BUSINESS.areasEn.map((name) => ({ '@type': 'Place', name })),
    knowsAbout: [
      'تكييفات كاريير',
      'تكييفات ميديا',
      'تكييف سبليت',
      'تكييف إنفرتر',
      'تكييف كونسيلد',
      'تركيب التكييفات',
      'صيانة التكييفات',
      'Carrier air conditioners',
      'Midea air conditioners',
      'Air conditioner installation',
    ],
    makesOffer: [
      { name: 'تركيب التكييفات', path: '/ac-installation' },
      { name: 'صيانة وغسيل وإصلاح التكييفات', path: '/ac-maintenance' },
    ].map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: `${SITE_URL}${s.path}` } })),
    brand: [
      { '@type': 'Brand', name: 'Carrier' },
      { '@type': 'Brand', name: 'Midea' },
    ],
    contactPoint: [
      { '@type': 'ContactPoint', telephone: BUSINESS.phone, contactType: 'sales', areaServed: 'EG', availableLanguage: ['ar', 'en'] },
      { '@type': 'ContactPoint', telephone: BUSINESS.phone2, contactType: 'customer service', areaServed: 'EG', availableLanguage: ['ar'] },
    ],
    sameAs: [BUSINESS.facebook, BUSINESS.instagram],
  };
}

function offerFor(p: Product) {
  if (!p.price) return undefined;
  const validUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const inStock = p.inventory === null || p.inventory === undefined || p.inventory > 0;
  return {
    '@type': 'Offer',
    url: `${SITE_URL}${productPath(p)}`,
    priceCurrency: 'EGP',
    price: p.price,
    priceValidUntil: validUntil,
    itemCondition: 'https://schema.org/NewCondition',
    availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    seller: { '@id': `${SITE_URL}/#business` },
    areaServed: 'EG',
  };
}

export function productJsonLd(p: Product, brands: Brand[]) {
  const images = (p.images && p.images.length ? p.images : p.image_url ? [p.image_url] : []).map(abs).filter(Boolean);
  const brand = brandName(p, brands, 'en');
  const model = modelCode(p);
  const props = [
    p.power_hp && { name: 'القدرة', value: `${p.power_hp} حصان` },
    { name: 'النوع', value: p.inverter ? 'إنفرتر' : 'عادي' },
    { name: 'التشغيل', value: p.hot ? 'بارد ساخن' : 'بارد فقط' },
    p.warranty_years && { name: 'الضمان', value: `${p.warranty_years} سنوات` },
    roomSizeFor(p) && { name: 'المساحة المناسبة', value: `لحد حوالي ${roomSizeFor(p)!.to} متر مربع` },
  ].filter(Boolean) as { name: string; value: string }[];

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name_ar || p.name_en,
    alternateName: p.name_en && p.name_en !== p.name_ar ? p.name_en : undefined,
    description: plainText(cleanDescription(p.description_ar || p.description_en)).slice(0, 5000) || p.name_ar,
    image: images,
    sku: model || p.id,
    mpn: model || undefined,
    brand: brand ? { '@type': 'Brand', name: brand } : undefined,
    category: 'Air Conditioners',
    additionalProperty: props.map((x) => ({ '@type': 'PropertyValue', ...x })),
    offers: offerFor(p),
  };
}

export function itemListJsonLd(products: Product[], name: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${SITE_URL}${productPath(p)}`,
      name: p.name_ar || p.name_en,
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.path}`,
    })),
  };
}

export function JsonLd({ data }: { data: unknown }) {
  // eslint-disable-next-line react/no-danger
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
