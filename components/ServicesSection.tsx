'use client';
import { SectionHeading } from './SectionHeading';

import { useLanguage } from './LanguageProvider';
import { getTranslation } from '@/lib/i18n';
import { Wrench, Settings, Toolbox, Building2 } from 'lucide-react';
import Image from 'next/image';

export function ServicesSection() {
  const { language } = useLanguage();
  const t = (key: keyof typeof import('@/lib/i18n').translations.ar) => getTranslation(language, key);

  const services = [
    {
      icon: Building2,
      title: t('foundation'),
      description: t('foundationDesc'),
      color: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    },
    {
      icon: Settings,
      title: t('installation'),
      description: t('installationDesc'),
      color: 'bg-blue-100 text-blue-700 border-blue-200',
    },
    {
      icon: Wrench,
      title: t('maintenance'),
      description: t('maintenanceDesc'),
      color: 'bg-green-100 text-green-700 border-green-200',
    },
    {
      icon: Toolbox,
      title: t('repair'),
      description: t('repairDesc'),
      color: 'bg-orange-100 text-orange-700 border-orange-200',
    },
  ];

  return (
    <section data-reveal id="services" className="mb-10 py-4 md:mb-16 md:py-8">
      <SectionHeading eyebrow={language === 'ar' ? 'من الشراء للصيانة' : 'From purchase to maintenance'} title={t('ourServices')} sub={language === 'ar' ? 'شركتين في خدمتك: ألفا إير للبيع، والورشة للتركيب والصيانة' : 'Two teams: Alfa Air for sales, Al Warsha for installation and service'} />
      <div className="mx-auto mb-5 grid max-w-5xl grid-cols-1 gap-4 md:mb-8 md:grid-cols-2 md:gap-6">
        <div className="glass-light lift flex items-center gap-4 rounded-3xl p-5 md:p-6">
          <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-inner ring-1 ring-sky-100 md:h-24 md:w-36">
            <Image src="/logo-alfa-air.png" alt="AlfaAir" width={200} height={67} className="h-auto w-full" />
          </div>
          <div>
            <h3 className="mb-1 text-xl font-black text-[#12355c] md:text-2xl">AlfaAir</h3>
            <p className="text-sm text-slate-600 md:text-base">
              {language === 'ar' ? 'شركة رائدة في تجارة أجهزة التكييف عالية الجودة' : 'Leading company in trading high-quality air conditioning units'}
            </p>
          </div>
        </div>
        <div className="glass-light lift flex items-center gap-4 rounded-3xl p-5 md:p-6">
          <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-2xl bg-white p-2 shadow-inner ring-1 ring-sky-100 md:h-24 md:w-36">
            <Image src="/warsha.png" alt="Al Warsha" width={200} height={100} className="h-full w-auto object-contain" />
          </div>
          <div>
            <h3 className="mb-1 text-xl font-black text-[#12355c] md:text-2xl">{t('alWarsha')}</h3>
            <p className="text-sm text-slate-600 md:text-base">{t('alWarshaDescription')}</p>
          </div>
        </div>
      </div>

      <div data-reveal-grid className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
        {services.map((service, index) => {
          const Icon = service.icon;
          return (
            <div key={index} className="glass-light lift group relative overflow-hidden rounded-3xl p-4 md:p-6">
              <span aria-hidden className="absolute -left-3 -top-4 text-7xl font-black text-sky-100 transition group-hover:text-sky-200">{String(index + 1).padStart(2, '0')}</span>
              <div className="relative">
                <div className="icon-tile mb-3 h-11 w-11 md:mb-4 md:h-12 md:w-12">
                  <Icon className="h-5 w-5 md:h-6 md:w-6" />
                </div>
                <h3 className="mb-1 text-base font-black text-[#12355c] md:text-xl">{service.title}</h3>
                <p className="text-xs leading-relaxed text-slate-600 md:text-sm">{service.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

