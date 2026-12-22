import Link from '@/components/LocalLink';
import { Header } from '@/components/Header';
import type { Lang } from '@/lib/locale';

export function NotFoundView({ lang }: { lang: Lang }) {
  const ar = lang === 'ar';
  const links = [
    ['/', ar ? 'الرئيسية' : 'Home'],
    ['/products', ar ? 'كل التكييفات' : 'All air conditioners'],
    ['/prices', ar ? 'جدول الأسعار' : 'Price table'],
  ];
  return (
    <main className="min-h-screen">
      <Header />
      <div className="container mx-auto px-4 py-16 pt-24 text-center md:pt-36">
        <h1 className="mb-4 text-6xl font-bold text-primary">404</h1>
        <p className="mb-8 text-xl text-slate-700">{ar ? 'الصفحة دي مش موجودة' : 'This page does not exist'}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-xl bg-[#12355c] px-6 py-3 font-bold text-white transition-colors hover:bg-[#1f5f99]">{label}</Link>
          ))}
        </div>
      </div>
    </main>
  );
}
