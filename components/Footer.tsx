'use client';

import Link from './LocalLink';
import { AREA_PAGES } from '@/lib/areas';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Phone, Mail, Facebook, Instagram, Clock, MapPin } from 'lucide-react';
import { MAIN_CATEGORIES } from '@/lib/catalog';
import { BUSINESS } from '@/lib/site';
import { useLanguage } from './LanguageProvider';

export function Footer() {
  const pathname = usePathname();
  const ar = useLanguage().language === 'ar';
  if (pathname?.startsWith('/admin')) return null;
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-0 border-t border-sky-300/10 bg-gradient-to-b from-[#0b1e36] to-[#071526] pb-28 pt-14 text-sky-100/80 md:pb-10">
      <div className="container mx-auto grid gap-8 px-4 md:grid-cols-4">
        <div className="md:col-span-1">
          <Image src="/brand/alfa-air-full-3d.webp" alt="Alfa Air ألفا إير" width={720} height={425} sizes="240px" className="mb-3 h-auto w-56" />
          <p className="text-sm leading-relaxed">
            {ar
              ? 'ألفا إير موزع معتمد لتكييفات كاريير وميديا في مصر. بيع، توصيل، تركيب وصيانة في القاهرة الكبرى.'
              : 'Alfa Air is an authorized Carrier and Midea distributor in Egypt. Sales, delivery, installation and maintenance in Greater Cairo.'}
          </p>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">{ar ? 'أسعار التكييفات' : 'Prices'}</h3>
          <ul className="grid gap-1.5 text-sm">
            <li>
              <Link href="/products" className="hover:text-white">{ar ? 'كل التكييفات' : 'All air conditioners'}</Link>
            </li>
            <li>
              <Link href="/prices" className="hover:text-white">{ar ? 'جدول أسعار التكييفات' : 'Price table'}</Link>
            </li>
            {MAIN_CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/ac/${c.slug}`} className="hover:text-white">
                  {ar ? c.titleAr : `${c.shortEn} air conditioners`}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">{ar ? 'روابط' : 'Links'}</h3>
          <ul className="grid gap-1.5 text-sm">
            <li><Link href="/about" className="hover:text-white">{ar ? 'مين ألفا إير' : 'About Alfa Air'}</Link></li>
            <li><Link href="/calculator" className="hover:text-white">{ar ? 'حاسبة قدرة التكييف' : 'Size calculator'}</Link></li>
            <li><Link href="/choose-ac-company" className="hover:text-white">{ar ? 'تختار شركة تكييفات إزاي' : 'How to choose an AC company'}</Link></li>
            <li><Link href="/ac-installation" className="hover:text-white">{ar ? 'تركيب التكييف' : 'AC installation'}</Link></li>
            <li><Link href="/ac-maintenance" className="hover:text-white">{ar ? 'صيانة التكييف' : 'AC maintenance'}</Link></li>
            <li><Link href="/#faq" className="hover:text-white">{ar ? 'أسئلة شائعة' : 'FAQ'}</Link></li>
            <li><Link href="/blog" className="hover:text-white">{ar ? 'المدونة' : 'Blog (Arabic)'}</Link></li>
            <li><Link href="/areas" className="hover:text-white">{ar ? 'المناطق اللي بنخدمها' : 'Service areas (Arabic)'}</Link></li>
            {ar && AREA_PAGES.map((a) => (
              <li key={a.slug}><Link href={`/areas/${a.slug}`} className="hover:text-white">تكييفات {a.nameAr}</Link></li>
            ))}
            <li><Link href="/compare" className="hover:text-white">{ar ? 'قارن التكييفات' : 'Compare models'}</Link></li>
            <li><Link href="/cart" className="hover:text-white">{ar ? 'السلة' : 'Cart'}</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">{ar ? 'تواصل معانا' : 'Contact'}</h3>
          <ul className="grid gap-2 text-sm">
            <li>
              <a href={`tel:${BUSINESS.phone}`} className="flex items-center gap-2 hover:text-white" dir="ltr">
                <Phone className="h-4 w-4" /> {BUSINESS.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`tel:${BUSINESS.phone2}`} className="flex items-center gap-2 hover:text-white" dir="ltr">
                <Phone className="h-4 w-4" /> {BUSINESS.phone2Display}
              </a>
            </li>
            <li>
              <a href={`mailto:${BUSINESS.email}`} className="flex items-center gap-2 break-all hover:text-white">
                <Mail className="h-4 w-4 shrink-0" /> {BUSINESS.email}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> <span>{ar ? `${BUSINESS.streetAr}، القاهرة` : `${BUSINESS.streetEn}, Cairo`}</span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" /> <span>{ar ? BUSINESS.hoursAr : BUSINESS.hoursEn}</span>
            </li>
            <li className="text-xs leading-relaxed text-slate-400">
              {ar ? `بنوصّل في: ${BUSINESS.areasAr.join('، ')}` : `We deliver to: ${BUSINESS.areasEn.join(', ')}`}
            </li>
            <li className="flex gap-3 pt-1">
              <a href={BUSINESS.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="rounded-lg bg-white/10 p-2 hover:bg-white/20">
                <Facebook className="h-4 w-4" />
              </a>
              <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="rounded-lg bg-white/10 p-2 hover:bg-white/20">
                <Instagram className="h-4 w-4" />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="container mx-auto mt-8 border-t border-white/10 px-4 pt-4 text-xs text-slate-400">
        © {year} Alfa Air ألفا إير. {ar ? 'كل الحقوق محفوظة.' : 'All rights reserved.'}{' '}
        <Link href="/returns" className="hover:text-white">{ar ? 'سياسة الاسترجاع' : 'Return policy'}</Link>
      </p>
    </footer>
  );
}
