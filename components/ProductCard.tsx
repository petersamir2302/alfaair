'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { Product } from '@/lib/supabase/types';
import { useLanguage } from './LanguageProvider';
import { useCompare } from './CompareProvider';
import { useCart } from './CartProvider';
import { useFavorites } from './FavoriteProvider';
import { useRouter } from 'next/navigation';
import { Snowflake, Flame, Zap, Scale, ShoppingCart, Heart, Check, ImageOff } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { productPath, modelCode, discountPercent, formatPrice } from '@/lib/catalog';
import { SITE_URL, whatsappLink } from '@/lib/site';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { language } = useLanguage();
  const ar = language === 'ar';
  const { addToCompare, removeFromCompare, isInCompare, canAddMore, compareItems } = useCompare();
  const { addToCart, isInCart } = useCart();
  const { addToFavorites, removeFromFavorites, isInFavorites } = useFavorites();
  const router = useRouter();
  const [imgFailed, setImgFailed] = useState(false);

  const name = ar ? product.name_ar : product.name_en || product.name_ar;
  const href = productPath(product);
  const model = modelCode(product);
  const inCompare = isInCompare(product.id);
  const inCart = isInCart(product.id);
  const inFavorites = isInFavorites(product.id);
  const isSoldOut = product.inventory !== null && product.inventory !== undefined && product.inventory <= 0;
  const discount = discountPercent(product);
  const image = product.images && product.images.length > 0 ? product.images[0] : product.image_url;

  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    stop(e);
    if (inCompare) return removeFromCompare(product.id);
    if (!canAddMore()) {
      alert(ar ? 'تقدر تقارن لحد 4 منتجات. شيل منتج الأول.' : 'You can compare up to 4 products. Remove one first.');
      return;
    }
    if (compareItems.length === 0) {
      addToCompare(product);
      alert(ar ? 'اتضاف للمقارنة. اختار منتج تاني علشان تقارن.' : 'Added to compare. Pick another product to compare.');
    } else if (addToCompare(product)) {
      router.push('/compare');
    }
  };

  const handleCartClick = (e: React.MouseEvent) => {
    stop(e);
    if (!isSoldOut) addToCart(product, 1);
  };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    stop(e);
    if (inFavorites) removeFromFavorites(product.id);
    else addToFavorites(product);
  };

  const waMessage = `السلام عليكم، عايز أطلب ${product.name_ar}${model ? ` (${model})` : ''}${
    product.price ? ` بسعر ${formatPrice(product.price)}` : ''
  }\n${SITE_URL}${href}`;

  const tags = [
    product.cold && { key: 'cold', icon: Snowflake, label: ar ? 'بارد' : 'Cool', cls: 'bg-sky-100 text-sky-800' },
    product.hot && { key: 'hot', icon: Flame, label: ar ? 'ساخن' : 'Heat', cls: 'bg-orange-100 text-orange-800' },
    product.inverter && { key: 'inv', icon: Zap, label: ar ? 'إنفرتر' : 'Inverter', cls: 'bg-emerald-100 text-emerald-800' },
  ].filter(Boolean) as { key: string; icon: typeof Snowflake; label: string; cls: string }[];

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-sky-100 bg-white shadow-[0_12px_30px_-16px_rgba(18,53,92,0.35)] ring-1 ring-white transition duration-300 hover:-translate-y-1.5 hover:border-sky-300 hover:shadow-[0_26px_50px_-20px_rgba(31,95,153,0.55)]">
      <Link href={href} className="card-shine product-stage relative block aspect-square w-full overflow-hidden sm:aspect-[5/4]">
        {image && !imgFailed ? (
          <Image
            src={image}
            alt={name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`product-img object-contain p-4 transition-transform duration-500 group-hover:scale-[1.08] md:p-5 ${isSoldOut ? 'opacity-50 grayscale' : ''}`}
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-slate-300">
            <ImageOff className="h-10 w-10" />
          </div>
        )}

        <div className="absolute right-2 top-2 flex flex-col items-start gap-1">
          {isSoldOut ? (
            <span className="rounded-full bg-slate-700 px-2.5 py-0.5 text-[11px] font-bold text-white">{ar ? 'غير متوفر' : 'Out of stock'}</span>
          ) : (
            <>
              {discount && discount >= 3 && (
                <span className="rounded-full bg-gradient-to-l from-rose-600 to-orange-500 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-md shadow-rose-500/30">
                  {ar ? `خصم ${discount}%` : `-${discount}%`}
                </span>
              )}
              {product.best_seller && (
                <span className="rounded-full bg-gradient-to-l from-amber-300 to-yellow-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-900 shadow-md shadow-amber-400/30">
                  {ar ? 'الأكثر مبيعاً' : 'Best seller'}
                </span>
              )}
            </>
          )}
        </div>
      </Link>

      <div className="absolute left-2 top-2 flex flex-col gap-1.5">
          <button
            onClick={handleFavoriteClick}
            aria-label={ar ? 'المفضلة' : 'Favorite'}
            className={`rounded-full p-1.5 shadow-sm transition ${inFavorites ? 'bg-red-500 text-white' : 'bg-white text-slate-500 ring-1 ring-sky-100 hover:text-red-500'}`}
          >
            <Heart className={`h-4 w-4 ${inFavorites ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={handleCompareClick}
            aria-label={ar ? 'قارن' : 'Compare'}
            className={`rounded-full p-1.5 shadow-sm transition ${inCompare ? 'bg-primary text-white' : 'bg-white text-slate-500 ring-1 ring-sky-100 hover:text-primary'}`}
          >
            <Scale className="h-4 w-4" />
          </button>
        </div>

      <div className="flex flex-grow flex-col gap-2 border-t border-sky-100 p-3 md:p-4">
        <Link href={href} className="hover:text-primary-dark">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 md:text-base">{name}</h3>
        </Link>
        {model && <p className="text-[11px] text-slate-400"><span className="font-mono" dir="ltr">{model}</span></p>}

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.map(({ key, icon: Icon, label, cls }) => (
              <span key={key} className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${cls}`}>
                <Icon className="h-3 w-3" />
                {label}
              </span>
            ))}
            {product.power_hp && (
              <span className="inline-flex items-center rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-700">
                {product.power_hp} {ar ? 'حصان' : 'HP'}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-1">
          {product.price ? (
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-lg font-black text-[#12355c] md:text-2xl">{formatPrice(product.price, language)}</span>
              {product.price_before && product.price_before > product.price && (
                <span className="text-xs text-slate-400 line-through">{formatPrice(product.price_before, language)}</span>
              )}
            </div>
          ) : (
            <span className="text-sm font-semibold text-slate-600">{ar ? 'اسأل عن السعر' : 'Ask for price'}</span>
          )}
        </div>

        <div className="flex gap-1.5">
          <a
            href={whatsappLink(waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-l from-[#25D366] to-[#1ebe5a] px-2 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-500/25 transition hover:brightness-110 md:text-sm"
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">{ar ? 'اطلب' : 'Order'}<span className="hidden sm:inline">{ar ? ' واتساب' : ' on WhatsApp'}</span></span>
          </a>
          {!isSoldOut && (
            <button
              onClick={handleCartClick}
              aria-label={ar ? 'أضف للسلة' : 'Add to cart'}
              className={`flex items-center justify-center rounded-xl px-3 py-2.5 shadow-md transition ${
                inCart ? 'bg-emerald-600 text-white' : 'bg-gradient-to-br from-[#12355c] to-[#1f5f99] text-white hover:from-[#1f5f99] hover:to-[#3b9be8]'
              }`}
            >
              {inCart ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
