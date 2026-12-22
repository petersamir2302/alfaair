'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { Language } from '@/lib/i18n';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/**
 * On the public site the address decides the language (Arabic at /, English at /en).
 * The admin screens have one address, so there the choice is remembered in the browser.
 */
export function LanguageProvider({ lang, children }: { lang: Language; children: React.ReactNode }) {
  const admin = usePathname()?.startsWith('/admin') ?? false;
  const [adminLang, setAdminLang] = useState<Language>(lang);
  const language = admin ? adminLang : lang;

  useEffect(() => {
    const saved = localStorage.getItem('language');
    if (saved === 'ar' || saved === 'en') setAdminLang(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const setLanguage = (next: Language) => {
    setAdminLang(next);
    localStorage.setItem('language', next);
  };

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
