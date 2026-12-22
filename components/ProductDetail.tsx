'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Product } from '@/lib/supabase/types';
import { useLanguage } from './LanguageProvider';
import { useCompare } from './CompareProvider';
import { useCart } from './CartProvider';
import { useFavorites } from './FavoriteProvider';
import { useRouter } from 'next/navigation';
import { Check, Scale, ShoppingCart, Plus, Minus, Heart, ShieldCheck, Truck, BadgeCheck, Phone, ImageOff } from 'lucide-react';
import { SimilarProducts } from './SimilarProducts';
import { WhatsAppIcon } from './WhatsAppIcon';
import { discountPercent, formatPrice, modelCode, productPath } from '@/lib/catalog';
import { BUSINESS, SITE_URL, whatsappLink } from '@/lib/site';
import { cleanDescription, roomSizeFor } from '@/lib/rooms';

interface ProductDetailProps {
  product: Product;
  brandName?: string | null;
  crumbs?: { name: string; path: string }[];
  /** Server-rendered extra sections (price comparison, room size, FAQ). */
  children?: ReactNode;
}

export function ProductDetail({ product, brandName, crumbs = [], children }: ProductDetailProps) {
  const { language } = useLanguage();
  const ar = language === 'ar';
  const { addToCompare, removeFromCompare, isInCompare, canAddMore, compareItems } = useCompare();
  const { addToCart, isInCart } = useCart();
  const { addToFavorites, removeFromFavorites, isInFavorites } = useFavorites();
  const router = useRouter();
  const [selected, setSelected] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);

  const inCompare = isInCompare(product.id);
  const inCart = isInCart(product.id);
  const inFavorites = isInFavorites(product.id);
  const isSoldOut = product.inventory !== null && product.inventory !== undefined && product.inventory <= 0;
  const maxQuantity = product.inventory && product.inventory > 0 ? product.inventory : 99;
  const model = modelCode(product);
  const discount = discountPercent(product);
  const saving = product.price && product.price_before && product.price_before > product.price ? product.price_before - product.price : 0;

  const name = ar ? product.name_ar : product.name_en || product.name_ar;
  const description = cleanDescription(ar ? product.description_ar : product.description_en || product.description_ar);
  const room = roomSizeFor(product);
  const additionalSpecs = ar ? product.additional_specs_ar : product.additional_specs_en || product.additional_specs_ar;
  const images = product.images && product.images.length > 0 ? product.images : product.image_url ? [product.image_url] : [];
  const image = images[selected] || images[0];

  const waMessage = `السلام عليكم، عايز أطلب ${product.name_ar}${model ? ` (${model})` : ''}${
    product.price ? ` بسعر ${formatPrice(product.price)}` : ''
  }${quantity > 1 ? ` - عدد ${quantity}` : ''}\n${SITE_URL}${productPath(product)}`;

  const handleCompare = () => {
    if (inCompare) return removeFromCompare(product.id);
    if (!canAddMore()) return alert(ar ? 'تقدر تقارن لحد 4 منتجات. شيل منتج الأول.' : 'You can compare up to 4 products.');
    if (compareItems.length === 0) {
      addToCompare(product);
      alert(ar ? 'اتضاف للمقارنة. اختار منتج تاني علشان تقارن.' : 'Added. Pick another product to compare.');
    } else if (addToCompare(product)) router.push('/compare');
  };

  const handleAddToCart = () => {
    if (isSoldOut) return;
    addToCart(product, quantity);
    setQuantity(1);
  };

  const specs: [string, string][] = [
    brandName ? [ar ? 'الماركة' : 'Brand', brandName] : null,
    model ? [ar ? 'الموديل' : 'Model', model] : null,
    product.power_hp ? [ar ? 'القدرة' : 'Capacity', `${product.power_hp} ${ar ? 'حصان' : 'HP'}`] : null,
    [ar ? 'التشغيل' : 'Mode', product.hot ? (ar ? 'بارد ساخن' : 'Cool / Heat') : ar ? 'بارد فقط' : 'Cool only'],
    [ar ? 'النوع' : 'Type', product.inverter ? (ar ? 'إنفرتر' : 'Inverter') : ar ? 'عادي (ثابت السرعة)' : 'Fixed speed'],
    product.warranty_years ? [ar ? 'الضمان' : 'Warranty', `${product.warranty_years} ${ar ? 'سنوات' : 'years'}`] : null,
    product.color ? [ar ? 'اللون' : 'Color', product.color] : null,
    room ? [ar ? 'المساحة المناسبة' : 'Room size', ar ? `لحد حوالي ${room.to} متر مربع` : `Up to about ${room.to} m²`] : null,
  ].filter(Boolean) as [string, string][];

  const extras = [
    product.smart && (ar ? 'واي فاي / سمارت' : 'Smart / Wi-Fi'),
    product.digital_screen && (ar ? 'شاشة ديجيتال' : 'Digital display'),
    product.plasma && (ar ? 'بلازما لتنقية الهوا' : 'Plasma air purifier'),
    product.ai && (ar ? 'ذكاء اصطناعي AI' : 'AI'),
  ].filter(Boolean) as string[];

  return (
    <div>
      {crumbs.length > 0 && (
        <nav className="mb-3 flex flex-wrap items-center gap-1 text-sm text-slate-500" aria-label="Breadcrumb">
          {crumbs.map((c, i) => (
            <span key={c.path} className="flex items-center gap-1">
              {i > 0 && <span>/</span>}
              {i < crumbs.length - 1 ? (
                <Link href={c.path} className="hover:text-slate-900">{c.name}</Link>
              ) : (
                <span className="line-clamp-1 font-semibold text-slate-800">{c.name}</span>
              )}
            </span>
          ))}
        </nav>
      )}

      <div className="grid gap-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-2 md:gap-10 md:p-8">
        <div>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-gradient-to-b from-slate-50 to-white">
            {image && !imgFailed ? (
              <Image src={image} alt={name} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-contain" onError={() => setImgFailed(true)} />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-slate-300">
                <ImageOff className="h-16 w-16" />
              </div>
            )}
            {discount && discount >= 3 && !isSoldOut && (
              <span className="absolute right-3 top-3 rounded-full bg-red-600 px-3 py-1 text-sm font-bold text-white">
                {ar ? `خصم ${discount}%` : `-${discount}%`}
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {images.map((img, i) => (
                <button
                  key={img + i}
                  onClick={() => {
                    setSelected(i);
                    setImgFailed(false);
                  }}
                  className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-slate-50 ${selected === i ? 'border-primary' : 'border-transparent hover:border-slate-300'}`}
                  aria-label={`${name} ${i + 1}`}
                >
                  <Image src={img} alt={`${name} ${i + 1}`} fill sizes="80px" className="object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          {brandName && <p className="mb-1 text-sm font-bold text-primary-dark">{brandName}</p>}
          <h1 className="mb-1 text-2xl font-extrabold leading-tight text-slate-900 md:text-3xl">{name}</h1>
          {model && (
            <p className="mb-3 text-sm text-slate-500">
              <span className="font-mono" dir="ltr">{model}</span>
            </p>
          )}

          <div className="mb-4 rounded-2xl bg-slate-50 p-4">
            {product.price ? (
              <>
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span className="text-3xl font-extrabold text-slate-900">{formatPrice(product.price, language)}</span>
                  {saving > 0 && <span className="text-base text-slate-400 line-through">{formatPrice(product.price_before!, language)}</span>}
                </div>
                {saving > 0 && (
                  <p className="mt-1 text-sm font-bold text-emerald-700">
                    {ar ? `هتوفّر ${formatPrice(saving)}` : `You save ${formatPrice(saving, 'en')}`}
                  </p>
                )}
              </>
            ) : (
              <span className="text-lg font-bold text-slate-700">{ar ? 'اسأل عن السعر' : 'Ask for price'}</span>
            )}
            <p className="mt-2 text-xs text-slate-500">
              {ar ? 'السعر للتكييف بس، والتوصيل والتركيب علينا بسعر معقول: من 700 لـ 2,000 جنيه حسب الحصانية والمكان.' : 'Price is for the unit only. Delivery and installation cost EGP 700–2,000 depending on capacity and location.'}
            </p>
            {isSoldOut && <p className="mt-2 font-bold text-red-600">{ar ? 'غير متوفر حالياً — كلمنا نبلغك أول ما يوصل' : 'Currently out of stock'}</p>}
          </div>

          <div className="mb-4 hidden flex-col gap-2 md:flex">
            <a
              href={whatsappLink(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-lg font-bold text-white transition hover:bg-[#1ebe5a]"
            >
              <WhatsAppIcon className="h-6 w-6" /> {ar ? 'اطلب على واتساب' : 'Order on WhatsApp'}
            </a>
            {!isSoldOut && (
              <div className="flex gap-2">
                <div className="flex items-center rounded-xl border border-slate-200">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-3 text-slate-600 disabled:opacity-40" disabled={quantity <= 1} aria-label="-">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center font-bold text-slate-900">{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))} className="p-3 text-slate-600" aria-label="+">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <button
                  onClick={handleAddToCart}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3 font-bold text-white transition ${inCart ? 'bg-emerald-600' : 'bg-slate-900 hover:bg-primary-dark'}`}
                >
                  {inCart ? <Check className="h-5 w-5" /> : <ShoppingCart className="h-5 w-5" />}
                  {inCart ? (ar ? 'في السلة — أضف تاني' : 'In cart — add more') : ar ? 'أضف للسلة' : 'Add to cart'}
                </button>
              </div>
            )}
            <a href={`tel:${BUSINESS.phone}`} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-bold text-slate-800 hover:bg-slate-50">
              <Phone className="h-5 w-5" /> {ar ? 'اتصل بينا' : 'Call us'} <span dir="ltr">{BUSINESS.phoneDisplay}</span>
            </a>
          </div>

          <div className="mb-4 flex gap-2">
            <button onClick={() => (inFavorites ? removeFromFavorites(product.id) : addToFavorites(product))} className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold ${inFavorites ? 'border-red-200 bg-red-50 text-red-600' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              <Heart className={`h-4 w-4 ${inFavorites ? 'fill-current' : ''}`} /> {ar ? 'المفضلة' : 'Favorite'}
            </button>
            <button onClick={handleCompare} className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold ${inCompare ? 'border-primary/30 bg-primary-lighter text-primary-dark' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
              <Scale className="h-4 w-4" /> {ar ? 'قارن' : 'Compare'}
            </button>
          </div>

          <ul className="mb-5 grid gap-2 text-sm text-slate-700">
            <li className="flex items-center gap-2"><BadgeCheck className="h-5 w-5 text-emerald-600" /> {ar ? 'جهاز أصلي جديد من الموزع المعتمد' : 'New, original unit from the authorized distributor'}</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-emerald-600" /> {ar ? 'ضمان الوكيل الرسمي' : 'Official agent warranty'}</li>
            <li className="flex items-center gap-2"><Truck className="h-5 w-5 text-emerald-600" /> {ar ? 'توصيل وتركيب في القاهرة الكبرى' : 'Delivery & installation in Greater Cairo'}</li>
          </ul>

          <h2 className="mb-2 font-extrabold text-slate-900">{ar ? 'المواصفات' : 'Specifications'}</h2>
          <dl className="mb-4 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 text-sm">
            {specs.map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 gap-2 px-3 py-2">
                <dt className="text-slate-500">{k}</dt>
                <dd className="col-span-2 font-semibold text-slate-900">{v}</dd>
              </div>
            ))}
          </dl>
          {extras.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1.5">
              {extras.map((e) => (
                <span key={e} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> {e}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {(description || additionalSpecs) && (
        <section className="mt-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-8">
          <h2 className="mb-3 text-xl font-extrabold text-slate-900">{ar ? 'تفاصيل المنتج' : 'Product details'}</h2>
          {description &&
            (/<[a-z][^>]*>/i.test(description) ? (
              <div className="prose max-w-none leading-relaxed prose-headings:text-slate-900" dangerouslySetInnerHTML={{ __html: description }} />
            ) : (
              // Most descriptions are plain text with line breaks; keep the lines.
              <div className="whitespace-pre-line leading-loose text-slate-700">{description.trim()}</div>
            ))}
          {additionalSpecs && <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-700">{additionalSpecs}</p>}
        </section>
      )}

      {children}

      <div className="pb-24 md:pb-8">
        {product.brand_id && <SimilarProducts productId={product.id} brandId={product.brand_id} powerHp={product.power_hp} filterType="brand" limit={4} />}
        {product.power_hp !== null && <SimilarProducts productId={product.id} brandId={product.brand_id} powerHp={product.power_hp} filterType="horsepower" limit={4} />}
      </div>

      {/* Mobile sticky order bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur md:hidden">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            {product.price ? (
              <>
                <div className="text-lg font-extrabold leading-tight text-slate-900">{formatPrice(product.price, language)}</div>
                {saving > 0 && <div className="text-xs text-slate-400 line-through">{formatPrice(product.price_before!, language)}</div>}
              </>
            ) : (
              <div className="text-sm font-bold text-slate-700">{ar ? 'اسأل عن السعر' : 'Ask for price'}</div>
            )}
          </div>
          {!isSoldOut && (
            <button onClick={handleAddToCart} aria-label={ar ? 'أضف للسلة' : 'Add to cart'} className={`rounded-xl p-3 text-white ${inCart ? 'bg-emerald-600' : 'bg-slate-900'}`}>
              {inCart ? <Check className="h-5 w-5" /> : <ShoppingCart className="h-5 w-5" />}
            </button>
          )}
          <a href={whatsappLink(waMessage)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 font-bold text-white">
            <WhatsAppIcon className="h-5 w-5" /> {ar ? 'اطلب واتساب' : 'WhatsApp'}
          </a>
        </div>
      </div>
    </div>
  );
}
