'use client';
import { SectionHeading } from './SectionHeading';

import { useLanguage } from './LanguageProvider';
import { getTranslation } from '@/lib/i18n';
import { Phone, Mail, Instagram, Facebook, MessageCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export function ContactSection() {
  const { language } = useLanguage();
  const t = (key: keyof typeof import('@/lib/i18n').translations.ar) => getTranslation(language, key);

  const contacts = [
    {
      type: 'email',
      icon: Mail,
      qr: '/qr/mail.png',
      label: t('contactEmail'),
      value: 'alfa.air.condition.1995@gmail.com',
      link: 'mailto:alfa.air.condition.1995@gmail.com',
      color: 'bg-green-100 text-green-700',
    },
    {
      type: 'phone1',
      icon: Phone,
      qr: '/qr/tel1.png',
      label: t('phone'),
      value: '01288215167',
      link: 'tel:+201288215167',
      color: 'bg-blue-100 text-blue-700',
    },
    {
      type: 'phone2',
      icon: Phone,
      qr: '/qr/tel2.png',
      label: t('phone'),
      value: '01020246047',
      link: 'tel:+201020246047',
      color: 'bg-blue-100 text-blue-700',
    },
    {
      type: 'instagram',
      icon: Instagram,
      qr: '/qr/insta.png',
      label: 'Instagram',
      value: '@alfaair.eg',
      link: 'https://www.instagram.com/alfaair.eg?igsh=MXNmeXZneTc4NnpwMg==',
      color: 'bg-pink-100 text-pink-700',
    },
    {
      type: 'facebook',
      icon: Facebook,
      qr: '/qr/fb-alfaair.png',
      label: 'Facebook',
      value: language === 'ar' ? 'صفحة الفيسبوك' : 'Facebook Page',
      link: 'https://www.facebook.com/Alfa.Air.EG',
      color: 'bg-blue-100 text-blue-700',
    },
    {
      type: 'whatsapp1',
      icon: MessageCircle,
      qr: '/qr/wa1.png',
      label: 'WhatsApp',
      value: '01288215167',
      link: 'https://wa.me/+201288215167',
      color: 'bg-green-100 text-green-700',
    },
    {
      type: 'whatsapp2',
      icon: MessageCircle,
      qr: '/qr/wa2.png',
      label: 'WhatsApp',
      value: '01020246047',
      link: 'https://wa.me/+201020246047',
      color: 'bg-green-100 text-green-700',
    },
  ];

  return (
    <section data-reveal id="contact" className="relative mb-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#071526] via-[#0f2d50] to-[#1f5f99] px-4 py-10 text-white shadow-2xl shadow-sky-950/30 md:mb-10 md:px-10 md:py-14">
      <div aria-hidden className="hero-glow -top-1/3 left-[-10%]" />
      <div className="relative">
        <SectionHeading dark eyebrow={language === 'ar' ? 'إحنا معاك' : "We're here"} title={t('getInTouch')} sub={language === 'ar' ? 'كلمنا، ابعتلنا واتساب، أو صوّر الكود بموبايلك' : 'Call, WhatsApp, or scan a code with your phone'} />
        <div data-reveal-grid className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
          {contacts.map((contact) => {
            const Icon = contact.icon;
            return (
              <div key={contact.type} className="glass-dark lift flex flex-col items-center rounded-2xl p-3 text-center md:p-5">
                <div className="mb-2 flex items-center gap-2">
                  <span className="icon-tile h-8 w-8 rounded-lg"><Icon className="h-4 w-4" /></span>
                  <h3 className="text-sm font-bold text-white md:text-base">{contact.label}</h3>
                </div>
                <div className="relative mb-3 h-24 w-24 rounded-xl bg-white p-1.5 shadow-lg shadow-black/20 md:h-32 md:w-32">
                  <Image src={contact.qr} alt={`${contact.label} QR Code`} fill className="rounded-lg object-contain p-1.5" />
                </div>
                <Link
                  href={contact.link}
                  target={contact.type === 'email' ? undefined : '_blank'}
                  rel={contact.type === 'email' ? undefined : 'noopener noreferrer'}
                  className="break-all text-xs font-semibold text-sky-200 transition-colors hover:text-white md:text-sm"
                >
                  {contact.value}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

