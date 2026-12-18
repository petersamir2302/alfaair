// Single source of truth for the public site URL and contact details.
// The live site is served on www, so every canonical URL, sitemap entry and
// structured-data URL must use www (a non-www value is normalised here).
function normaliseSiteUrl(raw: string | undefined): string {
  const url = (raw || 'https://www.alfaair.shop').trim().replace(/\/+$/, '');
  return url.replace(/^https?:\/\/alfaair\.shop$/i, 'https://www.alfaair.shop');
}

export const SITE_URL = normaliseSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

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
  facebook: 'https://www.facebook.com/Alfa.Air.EG',
  instagram: 'https://www.instagram.com/alfaair.eg',
  areasAr: ['القاهرة', 'الجيزة', 'التجمع الخامس', 'التجمع السادس', 'العاصمة الإدارية الجديدة', 'مدينتي'],
  areasEn: ['Cairo', 'Giza', 'Fifth Settlement', 'Sixth Settlement', 'New Administrative Capital', 'Madinaty'],
} as const;

export function whatsappLink(message: string): string {
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;
}
