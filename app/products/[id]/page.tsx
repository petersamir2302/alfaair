import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { ProductDetail } from '@/components/ProductDetail';
import { ProductInsights } from '@/components/ProductInsights';
import { ProductViewTracker } from '@/components/ProductViewTracker';
import type { Product } from '@/lib/supabase/types';
import { getBrands, getProduct, getProducts } from '@/lib/data';
import { brandKey, brandName, formatPrice, modelCode, productIdFromParam, productPath } from '@/lib/catalog';
import { SITE_URL } from '@/lib/site';
import { JsonLd, breadcrumbJsonLd, productJsonLd } from '@/lib/seo';

export const revalidate = 300;

async function loadProduct(param: string): Promise<Product | null> {
  const id = productIdFromParam(param);
  return id ? getProduct(id) : null;
}

// Every product page is built ahead and served from the CDN; new products are added on first visit.
export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ id: productPath(p).replace('/products/', '') }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) return { title: 'المنتج غير موجود', robots: { index: false } };

  const brands = await getBrands();
  const name = product.name_ar || product.name_en;
  const model = modelCode(product);
  const price = product.price ? ` بسعر ${formatPrice(product.price)}` : '';
  const brand = brandName(product, brands) || '';
  // Google shows ~155 characters: price and the reasons to buy come first, no catalogue text.
  const before = product.price && product.price_before && product.price_before > product.price ? ` بدل ${formatPrice(product.price_before)}` : '';
  const warranty = product.warranty_years ? ` ${product.warranty_years} سنين` : '';
  const candidates = [
    `${name}${price}${before} — موزع معتمد ل${brand || 'كاريير وميديا'}، ضمان الوكيل${warranty}، توصيل وتركيب بالقاهرة.`,
    `${name}${price}${before} — موزع معتمد، ضمان الوكيل، توصيل وتركيب بالقاهرة.`,
    `${name}${price} — موزع معتمد، ضمان الوكيل، توصيل وتركيب.`,
  ];
  const desc = candidates.find((c) => c.length <= 155) || candidates[candidates.length - 1];
  const url = `${SITE_URL}${productPath(product)}`;
  const image = product.images?.[0] || product.image_url || '/brand/alfa-air-logo.png';

  return {
    title: `سعر ${name}${model ? ` ${model}` : ''}`,
    description: desc,
    alternates: { canonical: url },
    openGraph: { title: `${name}${price}`, description: desc.slice(0, 200), url, type: 'website', images: [{ url: image, alt: name }] },
    twitter: { card: 'summary_large_image', title: name, description: desc.slice(0, 200), images: [image] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await loadProduct(id);
  if (!product) notFound();

  // Old /products/<uuid> links (and any wrong slug) go to the readable URL.
  const canonicalPath = productPath(product);
  if (decodeURIComponent(`/products/${id}`) !== canonicalPath) permanentRedirect(canonicalPath);

  const [brands, products] = await Promise.all([getBrands(), getProducts()]);
  const bKey = brandKey(product, brands);
  const bName = brandName(product, brands);

  const crumbs = [
    { name: 'الرئيسية', path: '/' },
    { name: 'كل التكييفات', path: '/products' },
    ...(bKey !== 'other' ? [{ name: `تكييفات ${bName}`, path: `/ac/${bKey}` }] : []),
    { name: product.name_ar, path: canonicalPath },
  ];

  return (
    <main className="min-h-screen">
      <JsonLd data={productJsonLd(product, brands)} />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <ProductViewTracker product={product} />
      <Header />
      <div className="container mx-auto px-4 pb-4 pt-20 md:pt-28">
        <ProductDetail product={product} brandName={bName} crumbs={crumbs}>
          <ProductInsights product={product} products={products} brands={brands} />
        </ProductDetail>
      </div>
    </main>
  );
}
