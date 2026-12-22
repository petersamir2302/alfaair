'use client';

import Link from 'next/link';
import { AREA_PAGES } from '@/lib/areas';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Phone, Mail, Facebook, Instagram, Clock, MapPin } from 'lucide-react';
import { MAIN_CATEGORIES } from '@/lib/catalog';
import { BUSINESS } from '@/lib/site';

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-0 border-t border-sky-300/10 bg-gradient-to-b from-[#0b1e36] to-[#071526] pb-28 pt-14 text-sky-100/80 md:pb-10">
      <div className="container mx-auto grid gap-8 px-4 md:grid-cols-4">
        <div className="md:col-span-1">
          <Image src="/brand/alfa-air-full-3d.webp" alt="Alfa Air ألفا إير" width={720} height={425} sizes="240px" className="mb-3 h-auto w-56" />
          <p className="text-sm leading-relaxed">
            ألفا إير موزع معتمد لتكييفات كاريير وميديا في مصر. بيع، توصيل، تركيب وصيانة في القاهرة الكبرى.
          </p>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">أسعار التكييفات</h3>
          <ul className="grid gap-1.5 text-sm">
            <li>
              <Link href="/products" className="hover:text-white">كل التكييفات</Link>
            </li>
            <li>
              <Link href="/prices" className="hover:text-white">جدول أسعار التكييفات</Link>
            </li>
            {MAIN_CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/ac/${c.slug}`} className="hover:text-white">
                  {c.titleAr}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">روابط</h3>
          <ul className="grid gap-1.5 text-sm">
            <li><Link href="/about" className="hover:text-white">مين ألفا إير</Link></li>
            <li><Link href="/calculator" className="hover:text-white">حاسبة قدرة التكييف</Link></li>
            <li><Link href="/choose-ac-company" className="hover:text-white">تختار شركة تكييفات إزاي</Link></li>
            <li><Link href="/ac-installation" className="hover:text-white">تركيب التكييف</Link></li>
            <li><Link href="/ac-maintenance" className="hover:text-white">صيانة التكييف</Link></li>
            <li><Link href="/#faq" className="hover:text-white">أسئلة شائعة</Link></li>
            <li><Link href="/blog" className="hover:text-white">المدونة</Link></li>
            <li><Link href="/areas" className="hover:text-white">المناطق اللي بنخدمها</Link></li>
            {AREA_PAGES.map((a) => (
              <li key={a.slug}><Link href={`/areas/${a.slug}`} className="hover:text-white">تكييفات {a.nameAr}</Link></li>
            ))}
            <li><Link href="/compare" className="hover:text-white">قارن التكييفات</Link></li>
            <li><Link href="/cart" className="hover:text-white">السلة</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">تواصل معانا</h3>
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
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" /> <span>{BUSINESS.streetAr}، القاهرة</span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" /> <span>{BUSINESS.hoursAr}</span>
            </li>
            <li className="text-xs leading-relaxed text-slate-400">
              بنوصّل في: {BUSINESS.areasAr.join('، ')}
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
      <p className="container mx-auto mt-8 border-t border-white/10 px-4 pt-4 text-xs text-slate-500">
        © {year} Alfa Air ألفا إير. كل الحقوق محفوظة.
      </p>
    </footer>
  );
}
