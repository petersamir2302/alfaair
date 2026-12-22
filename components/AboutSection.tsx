'use client';

import { useLanguage } from './LanguageProvider';
import { getTranslation } from '@/lib/i18n';
import Image from 'next/image';
import Link from './LocalLink';

export function AboutSection() {
  const { language } = useLanguage();
  const t = (key: keyof typeof import('@/lib/i18n').translations.ar) => getTranslation(language, key);

  return (
    <section data-reveal id="about" className="mb-10 md:mb-16">
      <div className="glass-light relative overflow-hidden rounded-[2rem] p-6 md:p-12">
        <div aria-hidden className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-sky-200/50 blur-3xl" />
        <div aria-hidden className="absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-blue-300/30 blur-3xl" />
        <div className="relative mx-auto grid max-w-5xl items-center gap-6 md:grid-cols-[auto_1fr] md:gap-10">
          <Image src="/brand/alfa-air-logo.webp" alt="Alfa Air ألفا إير" width={1200} height={631} sizes="300px" className="mx-auto h-auto w-60 drop-shadow-[0_14px_18px_rgba(18,53,92,0.22)] md:w-72" />
          <div className="text-center md:text-start">
            <span className="eyebrow mb-3">❄ {language === 'ar' ? 'أكتر من 16 سنة خبرة' : 'Over 16 years of experience'}</span>
            <h2 className="text-navy-gradient mb-3 text-3xl font-black md:text-4xl">{t('aboutUs')}</h2>
            <p className="text-base leading-relaxed text-slate-600 md:text-lg">{t('aboutDescription')}</p>
            <Link href="/about" className="mt-4 inline-block font-bold text-sky-800 hover:underline">{language === 'ar' ? 'اعرف أكتر عن ألفا إير' : 'More about Alfa Air'}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}


