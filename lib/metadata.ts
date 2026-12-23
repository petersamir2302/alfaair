import type { Metadata } from 'next';
import { OG_IMAGE, SITE_URL } from '@/lib/site';
import type { Lang } from '@/lib/locale';

const TEXT = {
  ar: {
    title: 'ألفا إير | أسعار تكييفات كاريير وميديا في مصر - موزع معتمد',
    template: '%s | ألفا إير Alfa Air',
    description: 'ألفا إير موزع معتمد لتكييفات كاريير وميديا في مصر. أسعار أقل من أغلب المتاجر، ضمان الوكيل، وتوصيل وتركيب في القاهرة الكبرى.',
    share: 'تكييفات كاريير وميديا بسعر الموزع المعتمد، ضمان الوكيل، توصيل وتركيب في القاهرة الكبرى.',
    locale: 'ar_EG',
  },
  en: {
    title: 'Alfa Air | Carrier & Midea AC Prices in Egypt - Authorized Distributor',
    template: '%s | Alfa Air',
    description: 'Alfa Air is an authorized Carrier and Midea air conditioner distributor in Egypt. Agent warranty, delivery and installation in Greater Cairo.',
    share: 'Carrier and Midea air conditioners at authorized-distributor prices, with agent warranty, delivery and installation in Greater Cairo.',
    locale: 'en_US',
  },
};

/** Defaults every page of one language inherits. */
export function siteMetadata(lang: Lang): Metadata {
  const t = TEXT[lang];
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.title, template: t.template },
    description: t.description,
    applicationName: 'Alfa Air',
    authors: [{ name: 'Alfa Air' }],
    creator: 'Alfa Air',
    publisher: 'Alfa Air',
    formatDetection: { email: false, address: false, telephone: false },
    openGraph: { type: 'website', locale: t.locale, url: SITE_URL, siteName: 'Alfa Air ألفا إير', title: t.title, description: t.share, images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', title: t.title, description: t.share, images: [OG_IMAGE.url] },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
    },
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } } : {}),
    // Proves to ChatGPT Business Hub that Alfa Air owns this site (public code, 2026-12-23).
    other: { 'business-profile-verification': 'qkN3pd8YjGVv1dh5cbmfmKZykgqwRhNTbD9DzJVqp6o' },
    category: 'Air Conditioning & HVAC',
  };
}
