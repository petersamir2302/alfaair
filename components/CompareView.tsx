'use client';

import { productPath } from '@/lib/catalog';

import Link from './LocalLink';
import { productText } from '@/lib/descriptions';
import { cleanDescription, roomSizeFor } from '@/lib/rooms';
import { Product } from '@/lib/supabase/types';
import { useLanguage } from './LanguageProvider';
import { getTranslation } from '@/lib/i18n';
import { useCompare } from './CompareProvider';
import { X, Check, ArrowLeft, Trash2, ShoppingCart, Scale } from 'lucide-react';
import { ProductImage } from './ProductImage';
import { BackButton } from './BackButton';
import { Breadcrumbs } from './Breadcrumbs';
import { useCart } from './CartProvider';
import { useEffect, useRef } from 'react';

export function CompareView() {
  const { language } = useLanguage();
  const t = (key: keyof typeof import('@/lib/i18n').translations.ar) => getTranslation(language, key);
  const { compareItems, removeFromCompare, clearCompare } = useCompare();
  const { addToCart, isInCart } = useCart();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);

  // Fade on the far edge while there are more columns to scroll to.
  // Stays above the empty-list return: hooks must run on every render, or React stops the page.
  useEffect(() => {
    const box = scrollContainerRef.current;
    if (!box) return;
    const update = () => {
      const left = box.scrollWidth - box.clientWidth - Math.abs(box.scrollLeft);
      if (moreRef.current) moreRef.current.style.opacity = left > 10 ? '1' : '0';
    };
    update();
    box.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      box.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [compareItems.length]);

  if (compareItems.length === 0) {
    return (
      <div>
        <Breadcrumbs />
        <BackButton />
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-12 md:p-16 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-20 h-20 mx-auto mb-6 bg-slate-100 rounded-full flex items-center justify-center">
              <Scale className="w-10 h-10 text-slate-500" />
            </div>
            <h1 className="mb-2 text-2xl font-black text-[#12355c]">{language === 'ar' ? 'مقارنة التكييفات' : 'Compare ACs'}</h1>
            <p className="text-slate-600 mb-6">
              {language === 'ar' ? 'دوس على علامة الميزان اللي على أي تكييف، ولحد 4 تكييفات هتلاقيهم هنا جنب بعض.' : 'Tap the scale icon on any AC; up to 4 will show up here side by side.'}
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors font-medium"
            >
              <span>{language === 'ar' ? 'شوف التكييفات' : 'Browse Products'}</span>
              <ArrowLeft className="h-5 w-5 ltr:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const features = [
    { key: 'cold', label: t('cold') },
    { key: 'hot', label: t('hot') },
    { key: 'inverter', label: t('inverter') },
    { key: 'smart', label: t('smart') },
    { key: 'digitalScreen', label: t('digitalScreen') },
    { key: 'plasma', label: t('plasma') },
    { key: 'ai', label: t('ai') },
  ];

  // Saved products carry no text, so the reviewed one is used; it is short enough for a table cell.
  const describe = (product: Product) =>
    productText(product, language)?.paragraphs[0] || cleanDescription(language === 'ar' ? product.description_ar : product.description_en);

  // Map feature keys to product properties
  const getFeatureValue = (product: Product, featureKey: string): boolean => {
    switch (featureKey) {
      case 'cold': return product.cold;
      case 'hot': return product.hot;
      case 'inverter': return product.inverter;
      case 'smart': return product.smart;
      case 'digitalScreen': return product.digital_screen;
      case 'plasma': return product.plasma;
      case 'ai': return product.ai;
      default: return false;
    }
  };

  return (
    <div>
      <Breadcrumbs />
      <BackButton />
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
            {language === 'ar' ? 'مقارنة المنتجات' : 'Compare Products'}
          </h1>
          <p className="text-slate-500 text-sm">
            {language === 'ar' 
              ? compareItems.length === 1 ? 'تكييف واحد. ضيف كمان واحد عشان تقارن.' : `عدد التكييفات: ${compareItems.length}`
              : `Comparing ${compareItems.length} product${compareItems.length > 1 ? 's' : ''}`
            }
          </p>
        </div>
        <button
          onClick={clearCompare}
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium"
        >
          <Trash2 className="w-4 h-4" />
          <span>{language === 'ar' ? 'مسح الكل' : 'Clear All'}</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden shadow-lg relative">
        <div
          ref={moreRef}
          aria-hidden
          className="pointer-events-none absolute inset-y-0 end-0 z-30 w-10 bg-gradient-to-l from-sky-900/20 to-transparent opacity-0 transition-opacity duration-300 rtl:bg-gradient-to-r"
        />
        <div 
          ref={scrollContainerRef}
          className="overflow-x-auto scroll-smooth"
          style={{ scrollbarWidth: 'thin' }}
        >
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-slate-200">
                <th className="px-2 md:px-6 py-5 text-start text-white font-bold sticky start-0 bg-gradient-to-br from-[#0b1e36] to-[#1f5f99] z-20 min-w-[96px] md:min-w-[200px] text-sm md:text-base">
                  {language === 'ar' ? 'المميزات' : 'Features'}
                </th>
                {compareItems.map((product) => (
                  <th key={product.id} className="px-3 md:px-6 py-5 text-center min-w-[150px] md:min-w-[280px] relative bg-slate-50">
                    <button
                      onClick={() => removeFromCompare(product.id)}
                      className="absolute top-3 left-3 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full transition-colors shadow-lg z-10"
                      title={language === 'ar' ? 'إزالة' : 'Remove'}
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <Link href={productPath(product)} className="block hover:opacity-90 transition-opacity group">
                      <div className="product-stage relative mb-3 h-24 w-full overflow-hidden rounded-xl ring-1 ring-sky-100 md:h-36">
                        <ProductImage
                          src={product.images && product.images.length > 0 ? product.images[0] : product.image_url}
                          alt={language === 'ar' ? product.name_ar : product.name_en}
                          fill
                          sizes="(max-width: 768px) 150px, 280px"
                          className="product-img object-contain p-2"
                        />
                      </div>
                      <h3 className="text-slate-900 font-bold text-sm md:text-lg mb-2 line-clamp-3 min-h-[3.5rem]">
                        {language === 'ar' ? product.name_ar : product.name_en}
                      </h3>
                      {product.price && product.price_before ? (
                        <div className="mb-3">
                          <div className="text-slate-400 line-through text-sm">
                            {product.price_before.toLocaleString()}
                          </div>
                          <p className="text-emerald-700 font-bold text-lg md:text-xl">
                            {product.price.toLocaleString()} {language === 'ar' ? 'ج.م' : 'EGP'}
                          </p>
                        </div>
                      ) : product.price ? (
                        <p className="text-primary font-bold text-lg md:text-xl mb-3">
                          {product.price.toLocaleString()} {language === 'ar' ? 'ج.م' : 'EGP'}
                        </p>
                      ) : null}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Price */}
              <tr className="border-b border-slate-200/50 hover:bg-slate-100/30 transition-colors">
                <td className="px-2 md:px-6 py-4 text-slate-600 font-semibold sticky start-0 bg-white border border-slate-200 shadow-sm z-10 text-sm md:text-base">
                  {t('price')}
                </td>
                {compareItems.map((product) => (
                  <td key={product.id} className="px-3 md:px-6 py-4 text-center">
                    {product.price && product.price_before ? (
                      <div>
                        <div className="text-slate-400 line-through text-sm">
                          {product.price_before.toLocaleString()}
                        </div>
                        <span className="text-emerald-700 font-bold text-lg md:text-xl">
                          {product.price.toLocaleString()} {language === 'ar' ? 'ج.م' : 'EGP'}
                        </span>
                      </div>
                    ) : product.price ? (
                      <span className="text-slate-900 font-bold text-lg md:text-xl">
                        {product.price.toLocaleString()} {language === 'ar' ? 'ج.م' : 'EGP'}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Power */}
              <tr className="border-b border-slate-200/50 hover:bg-slate-100/30 transition-colors">
                <td className="px-2 md:px-6 py-4 text-slate-600 font-semibold sticky start-0 bg-white border border-slate-200 shadow-sm z-10 text-sm md:text-base">
                  {t('power')}
                </td>
                {compareItems.map((product) => (
                  <td key={product.id} className="px-3 md:px-6 py-4 text-center">
                    {product.power_hp ? (
                      <span className="inline-flex items-center justify-center px-3 py-1.5 bg-primary/20 text-primary font-semibold rounded-lg">
                        {product.power_hp} {language === 'ar' ? 'حصان' : 'HP'}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Color */}
              <tr className="border-b border-slate-200/50 hover:bg-slate-100/30 transition-colors">
                <td className="px-2 md:px-6 py-4 text-slate-600 font-semibold sticky start-0 bg-white border border-slate-200 shadow-sm z-10 text-sm md:text-base">
                  {t('color')}
                </td>
                {compareItems.map((product) => (
                  <td key={product.id} className="px-3 md:px-6 py-4 text-center">
                    {product.color ? (
                      <span className="inline-flex items-center gap-2">
                        <span className={`w-4 h-4 rounded-full border-2 border-gray-600 ${
                          /white|[اأ]بيض/i.test(product.color) ? 'bg-white' : 'bg-gray-900'
                        }`}></span>
                        <span className="text-slate-900 capitalize">{product.color}</span>
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Warranty */}
              <tr className="border-b border-slate-200/50 hover:bg-slate-100/30 transition-colors">
                <td className="px-2 md:px-6 py-4 text-slate-600 font-semibold sticky start-0 bg-white border border-slate-200 shadow-sm z-10 text-sm md:text-base">
                  {t('warranty')}
                </td>
                {compareItems.map((product) => (
                  <td key={product.id} className="px-3 md:px-6 py-4 text-center">
                    {product.warranty_years ? (
                      <span className="inline-flex items-center justify-center px-3 py-1.5 bg-emerald-50 text-emerald-700 font-semibold rounded-lg">
                        {product.warranty_years} {language === 'ar' ? (product.warranty_years >= 3 && product.warranty_years <= 10 ? 'سنين' : 'سنة') : 'years'}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Coverage Area */}
              <tr className="border-b border-slate-200/50 hover:bg-slate-100/30 transition-colors">
                <td className="px-2 md:px-6 py-4 text-slate-600 font-semibold sticky start-0 bg-white border border-slate-200 shadow-sm z-10 text-sm md:text-base">
                  {t('coverageArea')}
                </td>
                {compareItems.map((product) => (
                  <td key={product.id} className="px-3 md:px-6 py-4 text-center">
                    {roomSizeFor(product) ? (
                      <span className="text-slate-900 font-medium">
                        {language === 'ar' ? 'لحد حوالي' : 'Up to about'} {roomSizeFor(product)!.to} {language === 'ar' ? 'م²' : 'm²'}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Features Section Header */}
              <tr className="border-b-2 border-slate-200 bg-sky-50">
                <td colSpan={compareItems.length + 1} className="px-3 md:px-6 py-3">
                  <h3 className="text-[#12355c] font-bold text-sm">
                    {language === 'ar' ? 'المميزات' : 'Features'}
                  </h3>
                </td>
              </tr>

              {/* Features */}
              {features.map(({ key, label }) => (
                <tr key={key} className="border-b border-slate-200/50 hover:bg-slate-100/30 transition-colors">
                  <td className="px-2 md:px-6 py-3 text-slate-600 font-medium sticky start-0 bg-white border border-slate-200 shadow-sm z-10 text-sm md:text-base">
                    {label}
                  </td>
                  {compareItems.map((product) => (
                    <td key={product.id} className="px-3 md:px-6 py-3 text-center">
                      {getFeatureValue(product, key) ? (
                        <div className="flex items-center justify-center">
                          <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
                            <Check className="w-5 h-5 text-emerald-600" />
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                            <X className="w-5 h-5 text-slate-400" />
                          </div>
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
              ))}

              {/* Description */}
              <tr className="border-b border-slate-200/50">
                <td className="px-2 md:px-6 py-4 text-slate-600 font-semibold sticky start-0 bg-white border border-slate-200 shadow-sm z-10 align-top pt-4 text-sm md:text-base">
                  {t('description')}
                </td>
                {compareItems.map((product) => (
                  <td key={product.id} className="px-3 md:px-6 py-4 text-center text-slate-900 text-sm leading-relaxed">
                    {describe(product) || (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Actions */}
              <tr className="bg-sky-50/60">
                <td className="px-2 md:px-6 py-6 sticky start-0 bg-sky-50 z-10"></td>
                {compareItems.map((product) => {
                  const inCart = isInCart(product.id);
                  const isSoldOut = product.inventory === 0;
                  
                  return (
                    <td key={product.id} className="px-3 md:px-6 py-6 text-center">
                      <div className="flex flex-col gap-2">
                        <Link
                          href={productPath(product)}
                          className="inline-flex items-center justify-center gap-2 px-2 md:px-4 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors font-medium text-sm"
                        >
                          <span>{language === 'ar' ? 'عرض التفاصيل' : 'View Details'}</span>
                          <ArrowLeft className="h-4 w-4 ltr:rotate-180" />
                        </Link>
                        {!isSoldOut && (
                          <button
                            onClick={() => addToCart(product, 1)}
                            disabled={inCart}
                            className={`inline-flex items-center justify-center gap-2 px-2 md:px-4 py-2.5 rounded-lg transition-colors font-medium text-sm ${
                              inCart
                                ? 'bg-green-600 text-white cursor-not-allowed'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-900'
                            }`}
                          >
                            <ShoppingCart className="w-4 h-4" />
                            <span>
                              {inCart
                                ? (language === 'ar' ? 'في السلة' : 'In Cart')
                                : (language === 'ar' ? 'إضافة للسلة' : 'Add to Cart')
                              }
                            </span>
                          </button>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

