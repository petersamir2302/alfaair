import { Suspense, type ReactNode } from 'react';
import { Cairo } from 'next/font/google';
import { ASSISTANT_LIVE, assistantEnabled } from '@/lib/assistant';
import type { Lang } from '@/lib/locale';
import { CartProvider } from './CartProvider';
import { CompareProvider } from './CompareProvider';
import { ContactFAB } from './ContactFAB';
import { FavoriteProvider } from './FavoriteProvider';
import { Footer } from './Footer';
import { GoogleAnalytics } from './GoogleAnalytics';
import { GoogleTagManager, GoogleTagManagerNoscript } from './GoogleTagManager';
import { LanguageProvider } from './LanguageProvider';
import { Loader } from './Loader';
import { RevealObserver } from './RevealObserver';
import { SiteAssistant } from './SiteAssistant';
import { SiteBackdrop } from './SiteBackdrop';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-cairo',
});

/** The document around every page; the Arabic and English root layouts differ only in `lang`. */
export function SiteShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} className={`light scroll-smooth ${cairo.variable}`}>
      <body className="overflow-x-hidden font-sans text-slate-900">
        <SiteBackdrop />
        <GoogleAnalytics />
        <GoogleTagManager />
        <GoogleTagManagerNoscript />
        <LanguageProvider lang={lang}>
          <CompareProvider>
            <FavoriteProvider>
              <CartProvider>
                <Suspense fallback={null}>
                  <Loader />
                </Suspense>
                {children}
                <RevealObserver />
                <Footer />
                <ContactFAB />
                {lang === 'ar' && assistantEnabled() && <SiteAssistant live={ASSISTANT_LIVE} />}
              </CartProvider>
            </FavoriteProvider>
          </CompareProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
