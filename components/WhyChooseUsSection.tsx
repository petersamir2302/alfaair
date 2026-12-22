'use client';
import { SectionHeading } from './SectionHeading';

import { useLanguage } from './LanguageProvider';
import { getTranslation } from '@/lib/i18n';
import { Users, Shield, Headphones, UserCheck } from 'lucide-react';

export function WhyChooseUsSection() {
  const { language } = useLanguage();
  const t = (key: keyof typeof import('@/lib/i18n').translations.ar) => getTranslation(language, key);

  const features = [
    {
      icon: UserCheck,
      title: t('customers'),
      description: t('customersDesc'),
      number: t('customersCount'),
      color: 'bg-indigo-100 text-indigo-700',
    },
    {
      icon: Users,
      title: t('expertise'),
      description: t('expertiseDesc'),
      number: t('expertiseYears'),
      color: 'bg-green-100 text-green-700',
    },
    {
      icon: Shield,
      title: t('warrantyTitle'),
      description: t('warrantyDesc'),
      number: t('warrantyYears'),
      color: 'bg-yellow-100 text-yellow-700',
    },
    {
      icon: Headphones,
      title: t('support'),
      description: t('supportDesc'),
      number: t('supportHours'),
      color: 'bg-purple-100 text-purple-700',
    },
  ];

  return (
    <section data-reveal id="why-choose-us" className="relative mb-10 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071526] via-[#0f2d50] to-[#1f5f99] px-4 py-10 text-white shadow-2xl shadow-sky-950/30 md:mb-16 md:px-10 md:py-16">
      <div aria-hidden className="hero-glow -top-1/3 right-[-10%]" />
      <div aria-hidden className="hero-glow bottom-[-40%] left-[-10%]" style={{ animationDelay: '-5s' }} />
      <div className="relative">
        <SectionHeading dark eyebrow={language === 'ar' ? 'ليه ألفا إير؟' : 'Why Alfa Air?'} title={t('whyChooseUs')} sub={language === 'ar' ? 'أرقام حقيقية من 16 سنة شغل في التكييفات' : 'Real numbers from 16 years in air conditioning'} />
        <div data-reveal-grid className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} data-tilt className="glass-dark lift rounded-2xl p-4 text-center md:p-6">
                <div className="icon-tile mx-auto mb-3 h-12 w-12 md:mb-4 md:h-14 md:w-14">
                  <Icon className="h-6 w-6 md:h-7 md:w-7" />
                </div>
                <div className="text-ice-gradient mb-1 text-2xl font-black md:text-4xl">{feature.number}</div>
                <h3 className="mb-1 text-sm font-bold text-white md:text-lg">{feature.title}</h3>
                <p className="text-xs leading-relaxed text-sky-100/75 md:text-sm">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

