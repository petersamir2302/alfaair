import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { ProductList } from '@/components/ProductList';
import { CategoryLinks } from '@/components/CategoryLinks';
import { getBrands, getProducts } from '@/lib/data';
import { OG_IMAGE, SITE_URL } from '@/lib/site';
import { JsonLd, breadcrumbJsonLd, itemListJsonLd } from '@/lib/seo';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'كل التكييفات وأسعارها - كاريير وميديا',
  description:
    'كل تكييفات كاريير وميديا عند ألفا إير بأسعارها: من 1.5 لحد 7.5 حصان، بارد وبارد ساخن، عادي وإنفرتر وكونسيلد. اختار الماركة والقدرة واطلب على واتساب.',
  alternates: { canonical: `${SITE_URL}/products` },
  openGraph: { url: `${SITE_URL}/products`, title: 'كل التكييفات وأسعارها - كاريير وميديا | ألفا إير', images: [OG_IMAGE] },
};

export default async function ProductsPage() {
  const [products, brands] = await Promise.all([getProducts(), getBrands()]);

  return (
    <main className="min-h-screen">
      <JsonLd data={itemListJsonLd(products, 'كل التكييفات - ألفا إير')} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'الرئيسية', path: '/' },
          { name: 'كل التكييفات', path: '/products' },
        ])}
      />
      <Header />
      <div className="container mx-auto px-4 pb-4 pt-20 md:pt-28">
        <nav className="mb-3 text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-slate-900">الرئيسية</Link> <span className="mx-1">/</span>
          <span className="font-semibold text-slate-800">كل التكييفات</span>
        </nav>
        <h1 className="mb-2 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">كل التكييفات وأسعارها</h1>
        <p className="mb-5 max-w-3xl text-slate-600">
          {products.length} موديل من كاريير وميديا بسعر الموزع المعتمد وضمان الوكيل. اختار الماركة والقدرة، وتقدر تطلب على واتساب من أي منتج.
        </p>
        <CategoryLinks light />
        <ProductList initialProducts={products} brands={brands} />
      </div>
    </main>
  );
}
