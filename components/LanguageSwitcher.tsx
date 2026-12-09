'use client';

import { useLanguage } from './LanguageProvider';
import { Languages } from 'lucide-react';

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <button
      onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
      className="flex items-center gap-2 rounded-lg border border-sky-300/40 bg-white/10 px-3 py-1.5 font-bold text-sky-100 transition-all duration-200 hover:bg-white/20 hover:text-white"
      aria-label="Switch language"
    >
      <Languages className="w-4 h-4" />
      <span>{language === 'ar' ? 'EN' : 'AR'}</span>
    </button>
  );
}

