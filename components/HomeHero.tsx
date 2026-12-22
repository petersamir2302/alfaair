'use client';

import Link from './LocalLink';
import { ShieldCheck, BadgeCheck, Truck, Users, ArrowLeft } from 'lucide-react';
import { useLanguage } from './LanguageProvider';
import { WhatsAppIcon } from './WhatsAppIcon';
import { HeroScene } from './HeroScene';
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
    <section className="hero-card relative mb-8 overflow-hidden rounded-[2rem] bg-[#06101f] text-white shadow-2xl shadow-black/40 ring-1 ring-sky-300/20 md:mb-12">
      <HeroScene ar={ar} />
      {/* The text always sits on the quiet right side of the photo, in both languages. */}
      <div className="hero-copy relative">
        <div>
          <span className="hero-rise hero-rise-1 mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sky-200 ring-1 ring-white/20">
            {ar ? 'أسعار محدّثة يوم بيوم' : 'Prices updated regularly'}
          </span>
          <h1 className="hero-rise hero-rise-2 mb-3 text-2xl font-extrabold !leading-[1.3] md:text-3xl lg:text-4xl xl:text-5xl">
            {ar ? 'تكييفات كاريير وميديا بسعر الموزع المعتمد' : 'Carrier & Midea air conditioners at authorized-distributor prices'}
          </h1>
          <p className="hero-rise hero-rise-3 mb-5 text-sm leading-relaxed text-slate-200 md:text-base lg:text-lg">
            {ar
              ? `${productCount} موديل سبليت وكونسيلد${minPrice ? ` تبدأ من ${Math.round(minPrice).toLocaleString('en-US')} ج.م` : ''}، بأسعار أقل من أغلب المتاجر الكبيرة، وضمان الوكيل الرسمي.`
              : `${productCount} split and concealed models${minPrice ? ` from EGP ${Math.round(minPrice).toLocaleString('en-US')}` : ''}, priced below most big retailers, with official agent warranty.`}
          </p>
          <p className="hero-rise hero-rise-3 -mt-3 mb-5 text-xs text-sky-200/80 md:text-sm">
            {ar
              ? 'السعر للتكييف بس، والتوصيل والتركيب من 700 لـ 2,000 جنيه حسب الحصانية والمكان.'
              : 'Prices are for the unit; delivery and installation cost EGP 700–2,000 depending on capacity and location.'}
          </p>
          <div className="hero-rise hero-rise-4 flex flex-wrap gap-2.5">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow transition hover:-translate-y-0.5 hover:bg-sky-50 hover:shadow-lg md:text-base"
            >
              {ar ? 'شوف كل الأسعار' : 'See all prices'}
              <ArrowLeft className="h-4 w-4 ltr:rotate-180" />
            </Link>
            <a
              href={whatsappLink('السلام عليكم، عايز أسأل عن سعر تكييف')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 wa-pulse rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow transition hover:-translate-y-0.5 hover:bg-[#1ebe5a] md:text-base"
            >
              <WhatsAppIcon className="h-5 w-5" />
              {ar ? 'اسأل على واتساب' : 'Ask on WhatsApp'}
            </a>
          </div>
        </div>
      </div>
      <ul className="relative grid grid-cols-2 gap-px border-t border-white/10 bg-white/10 md:grid-cols-4">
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
