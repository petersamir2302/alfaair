import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { ProductList } from '@/components/ProductList';
import { CategoryLinks } from '@/components/CategoryLinks';
import { Crumbs, homeCrumb, productsCrumb } from './Crumbs';
import { forCards, getBrands, getProducts } from '@/lib/data';
import { OG_IMAGE } from '@/lib/site';
import { absoluteUrl, alternatesFor, type Lang } from '@/lib/locale';
import { JsonLd, itemListJsonLd } from '@/lib/seo';

const TEXT = {
  ar: {
    title: 'كل التكييفات وأسعارها - كاريير وميديا',
    description:
      'كل تكييفات كاريير وميديا عند ألفا إير بأسعارها: من 1.5 لحد 7.5 حصان، بارد وبارد ساخن، عادي وإنفرتر وكونسيلد. اختار الماركة والقدرة واطلب على واتساب.',
    h1: 'كل التكييفات وأسعارها',
    intro: (n: number) => `${n} موديل من كاريير وميديا بسعر الموزع المعتمد وضمان الوكيل. اختار الماركة والقدرة، وتقدر تطلب على واتساب من أي منتج.`,
    list: 'كل التكييفات - ألفا إير',
  },
  en: {
    title: 'All Carrier & Midea Air Conditioners and Prices in Egypt',
    description:
      'Every Carrier and Midea air conditioner at Alfa Air with its price: 1.5 to 7.5 HP, cool only, cool/heat, inverter and concealed. Order on WhatsApp.',
    h1: 'All air conditioners and prices',
    intro: (n: number) => `${n} Carrier and Midea models at authorized-distributor prices with the agent warranty. Pick the brand and capacity, then order on WhatsApp from any product.`,
    list: 'All air conditioners - Alfa Air',
  },
};

export function productsMetadata(lang: Lang): Metadata {
  const t = TEXT[lang];
  return {
    title: t.title,
    description: t.description,
    alternates: alternatesFor('/products', lang),
    openGraph: { url: absoluteUrl('/products', lang), title: `${t.title} | Alfa Air`, description: t.description, images: [OG_IMAGE] },
  };
}

export async function ProductsView({ lang }: { lang: Lang }) {
  const [products, brands] = await Promise.all([getProducts(), getBrands()]);
  const t = TEXT[lang];
  return (
    <main className="min-h-screen">
      <JsonLd data={itemListJsonLd(products, t.list, lang)} />
      <Header />
      <div className="container mx-auto px-4 pb-4 pt-20 md:pt-28">
        <Crumbs items={[homeCrumb(lang), productsCrumb(lang)]} lang={lang} />
        <h1 className="mb-2 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">{t.h1}</h1>
        <p className="mb-5 max-w-3xl text-slate-600">{t.intro(products.length)}</p>
        <CategoryLinks lang={lang} light />
        <ProductList initialProducts={forCards(products)} brands={brands} />
      </div>
    </main>
  );
}
