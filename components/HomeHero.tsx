'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, BadgeCheck, Truck, Users, ArrowLeft } from 'lucide-react';
import { useLanguage } from './LanguageProvider';
import { WhatsAppIcon } from './WhatsAppIcon';
import { whatsappLink } from '@/lib/site';

export function HomeHero({ productCount, minPrice }: { productCount: number; minPrice: number | null }) {
  const { language } = useLanguage();
  const ar = language === 'ar';

  const trust = [
    { icon: BadgeCheck, t: ar ? 'موزع معتمد كاريير وميديا' : 'Authorized Carrier & Midea distributor' },
    { icon: ShieldCheck, t: ar ? 'ضمان الوكيل 5 سنين' : '5-year agent warranty' },
    { icon: Truck, t: ar ? 'توصيل وتركيب في القاهرة الكبرى' : 'Delivery & installation, Greater Cairo' },
    { icon: Users, t: ar ? 'أكتر من 5000 عميل و16 سنة خبرة' : '5,000+ customers, 16 years' },
  ];

  return (
    <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-[#12355c] to-[#1f5f99] text-white md:mb-12">
      <div className="grid items-center gap-6 p-5 md:grid-cols-2 md:p-10">
        <div>
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sky-200 ring-1 ring-white/20">
            {ar ? 'أسعار محدّثة يوم بيوم' : 'Prices updated regularly'}
          </span>
          <h1 className="mb-3 text-2xl font-extrabold leading-tight md:text-4xl lg:text-5xl">
            {ar ? 'تكييفات كاريير وميديا بسعر الموزع المعتمد' : 'Carrier & Midea air conditioners at authorized-distributor prices'}
          </h1>
          <p className="mb-5 text-sm leading-relaxed text-slate-200 md:text-lg">
            {ar
              ? `${productCount} موديل سبليت وكونسيلد${minPrice ? ` تبدأ من ${Math.round(minPrice).toLocaleString('en-US')} ج.م` : ''}، بأسعار أقل من أغلب المتاجر الكبيرة، وضمان الوكيل الرسمي.`
              : `${productCount} split and concealed models${minPrice ? ` from EGP ${Math.round(minPrice).toLocaleString('en-US')}` : ''}, priced below most big retailers, with official agent warranty.`}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow transition hover:bg-sky-50 md:text-base"
            >
              {ar ? 'شوف كل الأسعار' : 'See all prices'}
              <ArrowLeft className="h-4 w-4 ltr:rotate-180" />
            </Link>
            <a
              href={whatsappLink('السلام عليكم، عايز أسأل عن سعر تكييف')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow transition hover:bg-[#1ebe5a] md:text-base"
            >
              <WhatsAppIcon className="h-5 w-5" />
              {ar ? 'اسأل على واتساب' : 'Ask on WhatsApp'}
            </a>
          </div>
        </div>
        <div className="relative hidden h-72 md:block">
          <Image src="/hero-v2.jpeg" alt={ar ? 'تكييفات ألفا إير' : 'Alfa Air air conditioners'} fill className="rounded-2xl object-contain" priority sizes="50vw" />
        </div>
      </div>
      <ul className="grid grid-cols-2 gap-px border-t border-white/10 bg-white/10 md:grid-cols-4">
        {trust.map(({ icon: Icon, t }) => (
          <li key={t} className="flex items-center gap-2 bg-slate-900/40 px-3 py-3 text-xs font-semibold text-slate-100 md:px-5 md:text-sm">
            <Icon className="h-5 w-5 shrink-0 text-sky-300" />
            {t}
          </li>
        ))}
      </ul>
    </section>
  );
}
