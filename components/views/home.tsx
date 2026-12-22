import type { Metadata } from 'next';
import Link from '@/components/LocalLink';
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
import { forCards, getBrands, getProducts } from '@/lib/data';
import { HOME_FAQ, HOME_FAQ_EN } from '@/lib/faq';
import { OG_IMAGE } from '@/lib/site';
import { absoluteUrl, alternatesFor, type Lang } from '@/lib/locale';
import { JsonLd, businessJsonLd, itemListJsonLd } from '@/lib/seo';

const TEXT = {
  ar: {
    title: 'ألفا إير | أسعار تكييفات كاريير وميديا في مصر - موزع معتمد',
    description:
      'تكييفات كاريير وميديا من ألفا إير، الموزع المعتمد، بضمان الوكيل. سبليت وإنفرتر وكونسيلد من 1.5 لحد 7.5 حصان، وتوصيل وتركيب في القاهرة الكبرى.',
    ogTitle: 'ألفا إير | أسعار تكييفات كاريير وميديا في مصر',
    list: 'تكييفات كاريير وميديا - ألفا إير',
  },
  en: {
    title: 'Alfa Air | Carrier & Midea AC Prices in Egypt - Authorized Distributor',
    description:
      'Carrier and Midea air conditioners in Egypt from an authorized distributor. 1.5 to 7.5 HP with agent warranty, delivery and installation in Greater Cairo.',
    ogTitle: 'Alfa Air | Carrier & Midea air conditioner prices in Egypt',
    list: 'Carrier and Midea air conditioners - Alfa Air',
  },
};

export function homeMetadata(lang: Lang): Metadata {
  const t = TEXT[lang];
  return {
    title: { absolute: t.title },
    description: t.description,
    alternates: alternatesFor('/', lang),
    openGraph: { title: t.ogTitle, description: t.description, url: absoluteUrl('/', lang), images: [OG_IMAGE] },
  };
}

export async function HomeView({ lang }: { lang: Lang }) {
  const ar = lang === 'ar';
  const [products, brands] = await Promise.all([getProducts(), getBrands()]);
  const prices = products.map((p) => p.price).filter((x): x is number => !!x);
  const minPrice = prices.length ? Math.min(...prices) : null;
  const featured = forCards(products.filter((p) => (p.inventory ?? 1) > 0).slice(0, 8));
  const faq = ar ? HOME_FAQ : HOME_FAQ_EN;

  return (
    <main className="relative min-h-screen">
      <div aria-hidden className="home-top-band"><Snowfall className="h-full w-full" /></div>
      <div aria-hidden className="pre-footer-band" />
      <JsonLd data={businessJsonLd(lang)} />
      <JsonLd data={faqJsonLd(faq)} />
      <JsonLd data={itemListJsonLd(products, TEXT[lang].list, lang)} />
      <Header />
      <div className="container mx-auto px-4 pb-16 pt-20 md:pt-28">
        <HomeHero productCount={products.length} minPrice={minPrice} />

        <CategoryLinks lang={lang} title={ar ? 'تسوّق حسب النوع' : 'Shop by type'} />

        <section id="products" data-reveal className="glass-light mb-10 rounded-[2rem] p-3 pt-5 md:mb-16 md:p-8">
          <SectionHeading
            align="start"
            eyebrow={ar ? 'عروض الموسم' : 'This season'}
            title={ar ? 'أحسن العروض دلوقتي' : 'Best offers right now'}
            action={
              <Link href="/products" className="shrink-0 rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-[#12355c] shadow ring-1 ring-sky-200 transition hover:bg-white">
                {ar ? `كل الـ${products.length} تكييف ←` : `All ${products.length} models →`}
              </Link>
            }
          />
          <ProductList initialProducts={featured} brands={brands} hideControls />
          <div className="mt-6 text-center">
            <Link href="/products" className="inline-block rounded-2xl bg-gradient-to-l from-[#12355c] to-[#1f5f99] px-8 py-3.5 font-bold text-white shadow-lg shadow-sky-900/30 transition hover:-translate-y-0.5 hover:from-[#1f5f99] hover:to-[#3b9be8]">
              {ar ? 'شوف كل التكييفات والأسعار' : 'See every model and price'}
            </Link>
          </div>
        </section>

        <WhyChooseUsSection />
        <ServicesSection />
        <FaqSection items={faq} lang={lang} />
        <AboutSection />
        <ContactSection />
      </div>
    </main>
  );
}
