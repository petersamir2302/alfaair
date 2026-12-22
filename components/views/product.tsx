import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { Header } from '@/components/Header';
import { ProductDetail } from '@/components/ProductDetail';
import { ProductInsights } from '@/components/ProductInsights';
import { ProductViewTracker } from '@/components/ProductViewTracker';
import { homeCrumb, productsCrumb } from './Crumbs';
import type { Product } from '@/lib/supabase/types';
import { forCards, getBrands, getProduct, getProducts } from '@/lib/data';
import { brandKey, brandName, formatPrice, modelCode, productIdFromParam, productPath, seriesName } from '@/lib/catalog';
import { productText, textBlock } from '@/lib/descriptions';
import { specFor, specRows } from '@/lib/specs';
import { speechText } from '@/lib/speech';
import { absoluteUrl, alternatesFor, localizePath, type Lang } from '@/lib/locale';
import { JsonLd, breadcrumbJsonLd, productJsonLd } from '@/lib/seo';

async function loadProduct(param: string): Promise<Product | null> {
  const id = productIdFromParam(param);
  return id ? getProduct(id) : null;
}

export const productParams = async () => (await getProducts()).map((p) => ({ id: productPath(p).replace('/products/', '') }));

export async function productMetadata(param: string, lang: Lang): Promise<Metadata> {
  const ar = lang === 'ar';
  const product = await loadProduct(param);
  if (!product) return { title: ar ? 'المنتج غير موجود' : 'Product not found', robots: { index: false } };

  const brands = await getBrands();
  const name = (ar ? product.name_ar : product.name_en) || product.name_ar;
  const model = modelCode(product);
  const money = (x: number) => formatPrice(x, lang);
  const price = product.price ? (ar ? ` بسعر ${money(product.price)}` : ` at ${money(product.price)}`) : '';
  const brand = brandName(product, brands, lang) || (ar ? 'كاريير وميديا' : 'Carrier and Midea');
  // Google shows ~155 characters: price and the reasons to buy come first, no catalogue text.
  const before = product.price && product.price_before && product.price_before > product.price ? (ar ? ` بدل ${money(product.price_before)}` : ` instead of ${money(product.price_before)}`) : '';
  const years = product.warranty_years;
  const candidates = ar
    ? [
        `${name}${price}${before} — موزع معتمد ل${brand}، ضمان الوكيل${years ? ` ${years} سنين` : ''}، توصيل وتركيب بالقاهرة.`,
        `${name}${price}${before} — موزع معتمد، ضمان الوكيل، توصيل وتركيب بالقاهرة.`,
        `${name}${price} — موزع معتمد، ضمان الوكيل، توصيل وتركيب.`,
      ]
    : [
        `${name}${price}${before}. Authorized ${brand} distributor,${years ? ` ${years}-year` : ''} agent warranty, delivery and installation in Cairo.`,
        `${name}${price}. Authorized distributor, agent warranty, delivery and installation in Cairo.`,
        `${name}${price}. Authorized distributor, agent warranty, installation in Cairo.`,
      ];
  const desc = candidates.find((c) => c.length <= 155) || candidates[candidates.length - 1];
  const path = productPath(product);
  const image = product.images?.[0] || product.image_url || '/brand/alfa-air-logo.png';

  return {
    title: ar ? `سعر ${name}${model ? ` ${model}` : ''}` : `${name.replace(/ \(Non-Inverter\)/, '')} Price in Egypt${model ? ` ${model}` : ''}`,
    description: desc,
    alternates: alternatesFor(path, lang),
    openGraph: { title: `${name}${price}`, description: desc.slice(0, 200), url: absoluteUrl(path, lang), type: 'website', images: [{ url: image, alt: name }] },
    twitter: { card: 'summary_large_image', title: name, description: desc.slice(0, 200), images: [image] },
  };
}

export async function ProductView({ param, lang }: { param: string; lang: Lang }) {
  const ar = lang === 'ar';
  const product = await loadProduct(param);
  if (!product) notFound();

  // Old /products/<uuid> links (and any wrong slug) go to the readable URL.
  const path = productPath(product);
  if (decodeURIComponent(`/products/${param}`) !== path) permanentRedirect(localizePath(path, lang));

  const [brands, products] = await Promise.all([getBrands(), getProducts()]);
  const bKey = brandKey(product, brands);
  const bName = brandName(product, brands, lang);
  const spec = specFor(product);
  const reviewed = productText(product, lang);
  const stored = ar ? product.description_ar : product.description_en;
  const text = reviewed && stored === textBlock(reviewed, lang) ? reviewed : null;

  const others = products.filter((p) => p.id !== product.id && (p.inventory ?? 1) > 0);
  const sameBrand = others.filter((p) => p.brand_id && p.brand_id === product.brand_id).slice(0, 4);
  const shown = new Set(sameBrand.map((p) => p.id));
  const sameHp = others.filter((p) => Number(p.power_hp) === Number(product.power_hp) && !shown.has(p.id)).slice(0, 4);

  const crumbs = [
    homeCrumb(lang),
    productsCrumb(lang),
    ...(bKey !== 'other' ? [{ name: ar ? `تكييفات ${bName}` : `${bName}`, path: `/ac/${bKey}` }] : []),
    { name: (ar ? product.name_ar : product.name_en) || product.name_ar, path },
  ];

  return (
    <main className="min-h-screen">
      <JsonLd data={productJsonLd(product, brands, lang)} />
      <JsonLd data={breadcrumbJsonLd(crumbs, lang)} />
      <ProductViewTracker product={product} />
      <Header />
      <div className="container mx-auto px-4 pb-4 pt-20 md:pt-28">
        <ProductDetail
          product={product}
          brandName={bName}
          crumbs={crumbs}
          text={text}
          officialSpecs={spec ? specRows(spec, lang) : []}
          speech={speechText(product, spec, seriesName(product, lang), lang)}
          sameBrand={forCards(sameBrand)}
          sameHp={forCards(sameHp)}
        >
          <ProductInsights product={product} products={products} brands={brands} lang={lang} />
        </ProductDetail>
      </div>
    </main>
  );
}
