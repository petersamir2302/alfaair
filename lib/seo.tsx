import type { Brand, Product } from '@/lib/supabase/types';
import { SITE_URL, BUSINESS, DELIVERY_DAYS, DELIVERY_FEE } from '@/lib/site';
import { brandName, modelCode, plainText, productPath } from '@/lib/catalog';
import { cleanDescription, roomSizeFor } from '@/lib/rooms';
import { absoluteUrl, type Lang } from '@/lib/locale';
import { specFor, specRows } from '@/lib/specs';
import { RETURN_POLICY_LD } from '@/lib/returns';

const abs = (u: string | null | undefined) => (!u ? undefined : u.startsWith('http') ? u : `${SITE_URL}${u.startsWith('/') ? '' : '/'}${u}`);

export function businessJsonLd(lang: Lang = 'ar') {
  const ar = lang === 'ar';
  return {
    '@context': 'https://schema.org',
    '@type': ['Store', 'HVACBusiness'],
    '@id': `${SITE_URL}/#business`,
    name: 'Alfa Air',
    // "Alpha Air" is how many people type the name (Search Console, Dec 2026).
    alternateName: ['ألفا إير', 'الفا اير', 'ألفا إير للتكييفات', 'AlfaAir', 'Alpha Air', 'Alfa Air Egypt'],
    description: ar
      ? 'ألفا إير موزع معتمد لتكييفات كاريير وميديا في مصر: بيع، توصيل، تركيب وصيانة في القاهرة الكبرى.'
      : 'Authorized Carrier and Midea air conditioner distributor in Egypt: sales, delivery, installation and maintenance across Greater Cairo.',
    disambiguatingDescription: ar
      ? 'شركة تكييفات في عين شمس الشرقية بالقاهرة، موقعها الوحيد alfaair.net. مش تابعة لأي شركة تانية اسمها قريب في مصر أو برّه.'
      : 'Air conditioning company in Ain Shams East, Cairo. Its only website is alfaair.net, and it is not affiliated with other companies with a similar name.',
    url: SITE_URL,
    logo: `${SITE_URL}/brand/alfa-air-logo.png`,
    image: `${SITE_URL}/og-alfa-air.jpg`,
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    priceRange: '$$',
    currenciesAccepted: 'EGP',
    address: {
      '@type': 'PostalAddress',
      streetAddress: ar ? BUSINESS.streetAr : BUSINESS.streetEn,
      addressLocality: ar ? 'عين شمس' : 'Ain Shams',
      addressRegion: ar ? 'القاهرة' : 'Cairo',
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
      { name: ar ? 'تركيب التكييفات' : 'Air conditioner installation', path: '/ac-installation' },
      { name: ar ? 'صيانة وغسيل وإصلاح التكييفات' : 'Air conditioner cleaning, maintenance and repair', path: '/ac-maintenance' },
    ].map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: absoluteUrl(s.path, lang) } })),
    brand: [
      { '@type': 'Brand', name: 'Carrier' },
      { '@type': 'Brand', name: 'Midea' },
    ],
    contactPoint: [
      { '@type': 'ContactPoint', telephone: BUSINESS.phone, contactType: 'sales', areaServed: 'EG', availableLanguage: ['ar', 'en'] },
      { '@type': 'ContactPoint', telephone: BUSINESS.phone2, contactType: 'customer service', areaServed: 'EG', availableLanguage: ['ar'] },
    ],
    hasMerchantReturnPolicy: RETURN_POLICY_LD,
    sameAs: [BUSINESS.facebook, BUSINESS.instagram],
  };
}

function offerFor(p: Product, lang: Lang) {
  if (!p.price) return undefined;
  const validUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const inStock = p.inventory === null || p.inventory === undefined || p.inventory > 0;
  return {
    '@type': 'Offer',
    url: absoluteUrl(productPath(p), lang),
    priceCurrency: 'EGP',
    price: p.price,
    priceValidUntil: validUntil,
    itemCondition: 'https://schema.org/NewCondition',
    availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    seller: { '@id': `${SITE_URL}/#business` },
    areaServed: 'EG',
    shippingDetails: {
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: DELIVERY_FEE, currency: 'EGP' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'EG' },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: { '@type': 'QuantitativeValue', minValue: DELIVERY_DAYS.handling[0], maxValue: DELIVERY_DAYS.handling[1], unitCode: 'DAY' },
        transitTime: { '@type': 'QuantitativeValue', minValue: DELIVERY_DAYS.transit[0], maxValue: DELIVERY_DAYS.transit[1], unitCode: 'DAY' },
      },
    },
    hasMerchantReturnPolicy: RETURN_POLICY_LD,
  };
}

export function productJsonLd(p: Product, brands: Brand[], lang: Lang = 'ar') {
  const ar = lang === 'ar';
  const images = (p.images && p.images.length ? p.images : p.image_url ? [p.image_url] : []).map(abs).filter(Boolean);
  const brand = brandName(p, brands, 'en');
  const model = modelCode(p);
  const room = roomSizeFor(p);
  const spec = specFor(p);
  const props = [
    p.power_hp && { name: ar ? 'القدرة' : 'Capacity', value: ar ? `${p.power_hp} حصان` : `${p.power_hp} HP` },
    { name: ar ? 'النوع' : 'Type', value: p.inverter ? (ar ? 'إنفرتر' : 'Inverter') : ar ? 'عادي' : 'Fixed speed' },
    { name: ar ? 'التشغيل' : 'Mode', value: p.hot ? (ar ? 'بارد ساخن' : 'Cool and heat') : ar ? 'بارد فقط' : 'Cool only' },
    p.warranty_years && { name: ar ? 'الضمان' : 'Warranty', value: ar ? `${p.warranty_years} سنوات` : `${p.warranty_years} years` },
    room && { name: ar ? 'المساحة المناسبة' : 'Room size', value: ar ? `لحد حوالي ${room.to} متر مربع` : `Up to about ${room.to} m²` },
    ...(spec ? specRows(spec, lang).map(([name, value]) => ({ name, value })) : []),
  ].filter(Boolean) as { name: string; value: string }[];

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: (ar ? p.name_ar : p.name_en) || p.name_ar || p.name_en,
    alternateName: p.name_en && p.name_en !== p.name_ar ? (ar ? p.name_en : p.name_ar) : undefined,
    url: absoluteUrl(productPath(p), lang),
    description: plainText(cleanDescription((ar ? p.description_ar : p.description_en) || p.description_ar || p.description_en)).slice(0, 5000) || p.name_ar,
    image: images,
    sku: model || p.id,
    mpn: model || undefined,
    brand: brand ? { '@type': 'Brand', name: brand } : undefined,
    category: 'Air Conditioners',
    additionalProperty: props.map((x) => ({ '@type': 'PropertyValue', ...x })),
    offers: offerFor(p, lang),
  };
}

export function itemListJsonLd(products: Product[], name: string, lang: Lang = 'ar') {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: absoluteUrl(productPath(p), lang),
      name: (lang === 'ar' ? p.name_ar : p.name_en) || p.name_ar,
    })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[], lang: Lang = 'ar') {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path, lang),
    })),
  };
}

export function JsonLd({ data }: { data: unknown }) {
  // eslint-disable-next-line react/no-danger
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
