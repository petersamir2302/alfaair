'use client';

import { usePathname } from 'next/navigation';
import { Languages } from 'lucide-react';
import { otherLanguagePath } from '@/lib/locale';
import { useLanguage } from './LanguageProvider';

const STYLE =
  'flex items-center gap-2 rounded-lg border border-sky-300/40 bg-white/10 px-3 py-1.5 font-bold text-sky-100 transition-all duration-200 hover:bg-white/20 hover:text-white';

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();
  const pathname = usePathname() || '/';
  const other = language === 'ar' ? 'en' : 'ar';
  const label = other === 'en' ? 'English' : 'عربي';

  if (pathname.startsWith('/admin')) {
    return (
      <button onClick={() => setLanguage(other)} className={STYLE} aria-label="Switch language">
        <Languages className="h-4 w-4" />
        <span>{label}</span>
      </button>
    );
  }
  // A real link to the same page in the other language, so visitors and Google can both follow it.
  return (
    <a href={otherLanguagePath(pathname, language)} hrefLang={other} lang={other} className={STYLE}>
      <Languages className="h-4 w-4" />
      <span>{label}</span>
    </a>
  );
}
