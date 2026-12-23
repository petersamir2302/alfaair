// Single source of truth for the public site URL and contact details.
// The live site is served on www, so every canonical URL, sitemap entry and
// structured-data URL must use www (a non-www value is normalised here).
function normaliseSiteUrl(raw: string | undefined): string {
  const url = (raw || 'https://www.alfaair.net').trim().replace(/\/+$/, '');
  // The old alfaair.shop domain is dropped (expires 2026-12-29): a leftover setting that still names it means the .net site.
  if (/^https?:\/\/(www\.)?alfaair\.shop$/i.test(url)) return 'https://www.alfaair.net';
  return url.replace(/^https?:\/\/alfaair\.net$/i, 'https://www.alfaair.net');
}

export const SITE_URL = normaliseSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

/** Delivery without installation, anywhere in Greater Cairo (owner, 2026-12-23). The site, the product data and the Google feed all read it from here. */
export const DELIVERY_FEE = 500;
/** Delivery takes 1 to 3 days (owner, 2026-12-23): up to 1 day to prepare the order, then 1 to 2 days on the way. */
export const DELIVERY_DAYS = { handling: [0, 1], transit: [1, 2] } as const;

export const BUSINESS = {
  nameAr: 'ألفا إير',
  nameEn: 'Alfa Air',
  phone: '+201288215167',
  phoneDisplay: '01288215167',
  phone2: '+201020246047',
  phone2Display: '01020246047',
  whatsapp: '201288215167',
  email: 'alfa.air.condition.1995@gmail.com',
  streetAr: '35 شارع صدقي، متفرع من شارع الزهراء، عين شمس الشرقية',
  streetEn: '35 Sedky St, off El Zahraa St, Ain Shams East',
  postalCode: '11772',
  facebook: 'https://www.facebook.com/Alfa.Air.EG',
  instagram: 'https://www.instagram.com/alfaair.eg',
  // Open every day 9 AM to midnight (owner, 2026-12-18; same as the Google Business Profile).
  hoursAr: 'كل يوم من 9 الصبح لحد 12 بالليل',
  hoursEn: 'Every day, 9:00 AM to 12:00 midnight (Cairo time)',
  // Same order in both lists: the most important areas first (owner's priority, 2026-12-18).
  areasAr: [
    'القاهرة',
    'التجمع الخامس',
    'التجمع السادس',
    'القاهرة الجديدة',
    'العاصمة الإدارية الجديدة',
    'مدينة نصر',
    'عين شمس',
    'مصر الجديدة',
    'مدينتي',
    'الشروق',
    'العبور',
    'المعادي',
    'الجيزة',
    '6 أكتوبر',
    'الشيخ زايد',
  ],
  areasEn: [
    'Cairo',
    'Fifth Settlement',
    'Sixth Settlement',
    'New Cairo',
    'New Administrative Capital',
    'Nasr City',
    'Ain Shams',
    'Heliopolis',
    'Madinaty',
    'El Shorouk',
    'El Obour',
    'Maadi',
    'Giza',
    '6th of October City',
    'Sheikh Zayed',
  ],
} as const;

/** Default share image (Facebook, WhatsApp, X) for pages without a picture of their own. */
export const OG_IMAGE = { url: '/og-alfa-air.jpg', width: 1200, height: 630, alt: 'تكييفات كاريير وميديا - ألفا إير' };

export function whatsappLink(message: string): string {
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;
}
