import Link from 'next/link';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { ProductList } from '@/components/ProductList';
import { ServicesSection } from '@/components/ServicesSection';
import { WhyChooseUsSection } from '@/components/WhyChooseUsSection';
import { AboutSection } from '@/components/AboutSection';
import { ContactSection } from '@/components/ContactSection';
import { HomeHero } from '@/components/HomeHero';
import { Snowfall } from '@/components/Snowfall';
import { SectionHeading } from '@/components/SectionHeading';
import { CategoryLinks } from '@/components/CategoryLinks';
import { FaqSection, faqJsonLd } from '@/components/FaqSection';
import { getBrands, getProducts } from '@/lib/data';
import { HOME_FAQ } from '@/lib/faq';
import { OG_IMAGE, SITE_URL } from '@/lib/site';
import { JsonLd, businessJsonLd, itemListJsonLd } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: 'ألفا إير | أسعار تكييفات كاريير وميديا في مصر - موزع معتمد' },
  description:
    'تكييفات كاريير وميديا من ألفا إير، الموزع المعتمد، بضمان الوكيل. سبليت وإنفرتر وكونسيلد من 1.5 لحد 7.5 حصان، وتوصيل وتركيب في القاهرة الكبرى.',
  alternates: { canonical: SITE_URL },
  openGraph: {
    title: 'ألفا إير | أسعار تكييفات كاريير وميديا في مصر',
    description: 'تكييفات كاريير وميديا بسعر الموزع المعتمد، ضمان الوكيل، توصيل وتركيب في القاهرة الكبرى.',
    url: SITE_URL,
    images: [OG_IMAGE],
  },
};

export default async function HomePage() {
  const [products, brands] = await Promise.all([getProducts(), getBrands()]);
  const prices = products.map((p) => p.price).filter((x): x is number => !!x);
  const minPrice = prices.length ? Math.min(...prices) : null;
  const featured = products.filter((p) => (p.inventory ?? 1) > 0).slice(0, 8);

  return (
    <main className="relative min-h-screen">
      <div aria-hidden className="home-top-band"><Snowfall className="h-full w-full" /></div>
      <div aria-hidden className="pre-footer-band" />
      <JsonLd data={businessJsonLd()} />
      <JsonLd data={faqJsonLd(HOME_FAQ)} />
      <JsonLd data={itemListJsonLd(products, 'تكييفات كاريير وميديا - ألفا إير')} />
      <Header />
      <div className="container mx-auto px-4 pb-16 pt-20 md:pt-28">
        <HomeHero productCount={products.length} minPrice={minPrice} />

        <CategoryLinks title="تسوّق حسب النوع" />

        <section id="products" data-reveal className="glass-light mb-10 rounded-[2rem] p-3 pt-5 md:mb-16 md:p-8">
          <SectionHeading
            align="start"
            eyebrow="عروض الموسم"
            title="أحسن العروض دلوقتي"
            action={
              <Link href="/products" className="shrink-0 rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-[#12355c] shadow ring-1 ring-sky-200 transition hover:bg-white">
                كل الـ{products.length} تكييف ←
              </Link>
            }
          />
          <ProductList initialProducts={featured} brands={brands} hideControls />
          <div className="mt-6 text-center">
            <Link href="/products" className="inline-block rounded-2xl bg-gradient-to-l from-[#12355c] to-[#1f5f99] px-8 py-3.5 font-bold text-white shadow-lg shadow-sky-900/30 transition hover:-translate-y-0.5 hover:from-[#1f5f99] hover:to-[#3b9be8]">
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
