import Link from 'next/link';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { ProductList } from '@/components/ProductList';
import { ServicesSection } from '@/components/ServicesSection';
import { WhyChooseUsSection } from '@/components/WhyChooseUsSection';
import { AboutSection } from '@/components/AboutSection';
import { ContactSection } from '@/components/ContactSection';
import { HomeHero } from '@/components/HomeHero';
import { CategoryLinks } from '@/components/CategoryLinks';
import { FaqSection, faqJsonLd } from '@/components/FaqSection';
import { getBrands, getProducts } from '@/lib/data';
import { HOME_FAQ } from '@/lib/faq';
import { SITE_URL } from '@/lib/site';
import { JsonLd, businessJsonLd, itemListJsonLd } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: 'ألفا إير | أسعار تكييفات كاريير وميديا في مصر - موزع معتمد' },
  description:
    'اشتري تكييف كاريير أو ميديا من ألفا إير، الموزع المعتمد، بأسعار أقل من أغلب المتاجر وضمان الوكيل. سبليت وإنفرتر وكونسيلد من 1.5 لحد 7.5 حصان، توصيل وتركيب في القاهرة الكبرى.',
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: 'ألفا إير | أسعار تكييفات كاريير وميديا في مصر',
    description: 'تكييفات كاريير وميديا بسعر الموزع المعتمد، ضمان الوكيل، توصيل وتركيب في القاهرة الكبرى.',
    url: SITE_URL,
    images: [{ url: '/hero-v2.jpeg', width: 1200, height: 630, alt: 'Alfa Air' }],
  },
};

export default async function HomePage() {
  const [products, brands] = await Promise.all([getProducts(), getBrands()]);
  const prices = products.map((p) => p.price).filter((x): x is number => !!x);
  const minPrice = prices.length ? Math.min(...prices) : null;
  const featured = products.filter((p) => (p.inventory ?? 1) > 0).slice(0, 8);

  return (
    <main className="min-h-screen">
      <JsonLd data={businessJsonLd()} />
      <JsonLd data={faqJsonLd(HOME_FAQ)} />
      <JsonLd data={itemListJsonLd(products, 'تكييفات كاريير وميديا - ألفا إير')} />
      <Header />
      <div className="container mx-auto px-4 pb-4 pt-20 md:pt-28">
        <HomeHero productCount={products.length} minPrice={minPrice} />

        <CategoryLinks title="تسوّق حسب النوع" />

        <section id="products" data-reveal className="mb-10 md:mb-14">
          <div className="mb-4 flex items-end justify-between gap-3">
            <h2 className="title-line text-xl font-extrabold text-slate-900 md:text-3xl">أحسن العروض دلوقتي</h2>
            <Link href="/products" className="shrink-0 text-sm font-bold text-primary-dark hover:underline">
              كل الـ{products.length} تكييف ←
            </Link>
          </div>
          <ProductList initialProducts={featured} brands={brands} hideControls />
          <div className="mt-6 text-center">
            <Link href="/products" className="inline-block rounded-xl bg-slate-900 px-6 py-3 font-bold text-white transition hover:bg-primary-dark">
              شوف كل التكييفات والأسعار
            </Link>
          </div>
        </section>

        <WhyChooseUsSection />
        <ServicesSection />
        <FaqSection items={HOME_FAQ} />
        <AboutSection />
        <ContactSection />
      </div>
    </main>
  );
}
