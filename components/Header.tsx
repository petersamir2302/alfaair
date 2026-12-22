'use client';

import { useState } from 'react';
import Link from './LocalLink';
import Image from 'next/image';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useLanguage } from './LanguageProvider';
import { useCompare } from './CompareProvider';
import { useFavorites } from './FavoriteProvider';
import { useCart } from './CartProvider';
import { CartDrawer } from './CartDrawer';
import { Scale, ShoppingCart, Heart, Menu, X, Phone } from 'lucide-react';
import { BUSINESS } from '@/lib/site';

function Badge({ n, color = 'bg-red-500' }: { n: number; color?: string }) {
  if (!n) return null;
  return (
    <span className={`absolute -top-1 ltr:-right-1 rtl:-left-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white ${color}`}>
      {n}
    </span>
  );
}

export function Header() {
  const { language } = useLanguage();
  const ar = language === 'ar';
  const { compareItems } = useCompare();
  const { favoriteItems } = useFavorites();
  const { getTotalItems, openCart } = useCart();
  const [open, setOpen] = useState(false);

  const nav = [
    { href: '/', label: ar ? 'الرئيسية' : 'Home' },
    { href: '/products', label: ar ? 'كل التكييفات' : 'All ACs' },
    { href: '/prices', label: ar ? 'الأسعار' : 'Prices' },
    { href: '/ac/carrier', label: ar ? 'كاريير' : 'Carrier' },
    { href: '/ac/midea', label: ar ? 'ميديا' : 'Midea' },
    { href: '/ac/inverter', label: ar ? 'إنفرتر' : 'Inverter' },
    { href: '/calculator', label: ar ? 'كام حصان؟' : 'Size calculator' },
    { href: '/#services', label: ar ? 'خدماتنا' : 'Services' },
    { href: '/blog', label: ar ? 'المدونة' : 'Blog' },
    { href: '/#contact', label: ar ? 'تواصل معنا' : 'Contact' },
  ];

  const iconBtn = 'relative rounded-lg p-2 text-sky-100 transition hover:bg-white/10 hover:text-white';

  return (
    <>
      <CartDrawer />
      <header className="fixed inset-x-0 top-0 z-50 border-b border-sky-300/15 bg-[#0b1e36]/85 shadow-lg shadow-black/10 backdrop-blur-md">
        <div className="hidden border-b border-white/5 bg-black/20 text-xs text-sky-100/80 md:block">
          <div className="container mx-auto flex items-center justify-between px-4 py-1.5">
            <span>{ar ? 'موزع معتمد لكاريير وميديا • ضمان الوكيل • توصيل وتركيب في القاهرة الكبرى' : 'Authorized Carrier & Midea distributor • Agent warranty • Delivery & installation in Greater Cairo'}</span>
            <a href={`tel:${BUSINESS.phone}`} className="flex items-center gap-1.5 font-semibold text-white hover:text-sky-300" dir="ltr">
              <Phone className="h-3.5 w-3.5" />
              {BUSINESS.phoneDisplay}
            </a>
          </div>
        </div>
        <div className="container mx-auto flex items-center justify-between gap-3 px-4 py-2">
          <Link href="/" className="logo-3d group relative shrink-0" aria-label="Alfa Air">
            <Image src="/brand/alfa-air-header-3d.webp" alt="Alfa Air ألفا إير" width={640} height={262} sizes="180px" className="-my-1 h-[54px] w-auto transition-transform duration-300 group-hover:scale-[1.04] md:-mb-3 md:-mt-1.5 md:h-[72px]" priority />
          </Link>

          <nav className="hidden items-center gap-1 xl:flex">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-lg px-3 py-2 text-sm font-semibold text-sky-100/90 transition hover:bg-white/10 hover:text-white">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-0.5">
            <Link href="/favorites" className={iconBtn} aria-label={ar ? 'المفضلة' : 'Favorites'}>
              <Heart className="h-5 w-5" />
              <Badge n={favoriteItems.length} />
            </Link>
            <Link href="/compare" className={`${iconBtn} hidden sm:block`} aria-label={ar ? 'المقارنة' : 'Compare'}>
              <Scale className="h-5 w-5" />
              <Badge n={compareItems.length} color="bg-primary" />
            </Link>
            <button onClick={openCart} className={iconBtn} aria-label={ar ? 'السلة' : 'Cart'}>
              <ShoppingCart className="h-5 w-5" />
              <Badge n={getTotalItems()} />
            </button>
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            <button onClick={() => setOpen(!open)} className={`${iconBtn} xl:hidden`} aria-label="Menu" aria-expanded={open}>
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-white/10 bg-[#0b1e36] xl:hidden">
            <nav className="container mx-auto grid gap-1 px-4 py-3">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-semibold text-sky-50 hover:bg-white/10">
                  {item.label}
                </Link>
              ))}
              <Link href="/compare" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 font-semibold text-sky-50 hover:bg-white/10">
                {ar ? 'المقارنة' : 'Compare'} {compareItems.length ? `(${compareItems.length})` : ''}
              </Link>
              <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                <a href={`tel:${BUSINESS.phone}`} className="flex items-center gap-2 rounded-lg bg-gradient-to-l from-[#1f5f99] to-[#3b9be8] px-4 py-2.5 text-sm font-bold text-white" dir="ltr">
                  <Phone className="h-4 w-4" /> {BUSINESS.phoneDisplay}
                </a>
                <LanguageSwitcher />
              </div>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
