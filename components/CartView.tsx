'use client';

import { productPath } from '@/lib/catalog';

import Link from './LocalLink';
import { useCart } from './CartProvider';
import { useLanguage } from './LanguageProvider';
import { getTranslation } from '@/lib/i18n';
import { BackButton } from './BackButton';
import { Breadcrumbs } from './Breadcrumbs';
import { X, Plus, Minus, ShoppingCart, ArrowLeft, Trash2, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { ProductImage } from './ProductImage';
import { WhatsAppIcon } from './WhatsAppIcon';
import { DELIVERY_FEE, whatsappLink } from '@/lib/site';
import { CheckoutOrderForm } from './CheckoutOrderForm';

export function CartView() {
  const { language } = useLanguage();
  const t = (key: keyof typeof import('@/lib/i18n').translations.ar) => getTranslation(language, key);
  const {
    cartItems,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
  } = useCart();

  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [ordered, setOrdered] = useState<{ phone: string; message: string } | null>(null);

  // Sending an order empties the cart, so the confirmation has to come before the empty-cart message.
  if (ordered && cartItems.length === 0) {
    return (
      <div>
        <Breadcrumbs />
        <div role="status" className="glass-light mx-auto max-w-xl rounded-[2rem] p-8 text-center md:p-12">
          <CheckCircle2 className="mx-auto mb-4 h-16 w-16 text-emerald-600" aria-hidden />
          <h1 className="mb-2 text-2xl font-black text-[#12355c] md:text-3xl">{language === 'ar' ? 'طلبك وصلنا' : 'We received your order'}</h1>
          <p className="mb-6 text-slate-600">
            {language === 'ar' ? 'هنكلمك قريب على' : 'We will call you soon on'} <span dir="ltr" className="font-bold text-slate-900">{ordered.phone}</span>
            {language === 'ar' ? ' عشان نأكد التفاصيل وميعاد التوصيل. ولو عايز رد أسرع، ابعت الطلب على الواتساب دلوقتي.' : ' to confirm the details and delivery time. For a faster reply, send the order on WhatsApp now.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            <a href={whatsappLink(ordered.message)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 font-bold text-white hover:bg-[#1ebe5a]">
              <WhatsAppIcon className="h-5 w-5" /> {language === 'ar' ? 'أكّد على واتساب' : 'Confirm on WhatsApp'}
            </a>
            <Link href="/products" className="rounded-xl border border-sky-200 bg-white px-5 py-3 font-bold text-[#12355c] hover:bg-sky-50">{language === 'ar' ? 'كمّل تصفح' : 'Keep browsing'}</Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div>
        <Breadcrumbs />
        <BackButton />
        <div className="bg-white border border-slate-200 shadow-sm rounded-lg p-12 text-center">
          <ShoppingCart className="w-16 h-16 text-sky-300 mx-auto mb-4" />
          <h1 className="mb-1 text-2xl font-black text-[#12355c]">{language === 'ar' ? 'سلة التسوق' : 'Shopping Cart'}</h1>
          <p className="text-slate-600 text-lg mb-4">
            {language === 'ar' ? 'السلة لسه فاضية' : 'Your cart is empty'}
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors"
          >
            <span>{language === 'ar' ? 'شوف التكييفات' : 'Browse Products'}</span>
            <ArrowLeft className="h-5 w-5 ltr:rotate-180" />
          </Link>
        </div>
      </div>
    );
  }

  const handleCheckout = () => {
    setShowCheckoutForm(true); // the form itself reports begin_checkout
  };

  return (
    <div>
      <Breadcrumbs />
      <BackButton />
      
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-slate-900">
          {language === 'ar' ? 'سلة التسوق' : 'Shopping Cart'}
        </h1>
        <button
          onClick={clearCart}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm"
        >
          <Trash2 className="w-4 h-4" />
          <span>{language === 'ar' ? 'مسح الكل' : 'Clear All'}</span>
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="md:col-span-2 space-y-4">
          {cartItems.map((item) => {
            const name = language === 'ar' ? item.product.name_ar : item.product.name_en;
            const imageUrl = item.product.images && item.product.images.length > 0
              ? item.product.images[0]
              : item.product.image_url;
            const price = item.product.price ?? 0;
            const maxQuantity = item.product.inventory ?? Infinity;
            const isSoldOut = item.product.inventory === 0;
            const itemTotal = price * item.quantity;

            return (
              <div
                key={item.product.id}
                className="bg-white border border-slate-200 shadow-sm rounded-lg p-6 flex flex-col md:flex-row gap-4"
              >
                <Link
                  href={productPath(item.product)}
                  className="product-stage relative w-full md:w-40 h-36 flex-shrink-0 rounded-xl overflow-hidden ring-1 ring-sky-100"
                >
                  <ProductImage src={imageUrl} alt={name} fill sizes="(max-width: 768px) 90vw, 160px" className="product-img object-contain p-3" />
                </Link>
                <div className="flex-1">
                  <Link
                    href={productPath(item.product)}
                    className="block mb-2"
                  >
                    <h3 className="text-slate-900 font-bold text-lg hover:text-primary transition-colors">
                      {name}
                    </h3>
                  </Link>
                  <p className="text-primary font-bold text-xl mb-4">
                    {price.toLocaleString()} {language === 'ar' ? 'ج.م' : 'EGP'}
                  </p>
                  
                  {/* Quantity Controls */}
                  <div className="flex items-center gap-4 mb-4">
                    <label className="text-slate-600 text-sm">
                      {language === 'ar' ? 'الكمية' : 'Quantity'}:
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-slate-900 font-medium w-12 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        disabled={item.quantity >= maxQuantity || isSoldOut}
                        className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    {item.quantity >= maxQuantity && maxQuantity !== Infinity && (
                      <span className="text-amber-700 text-xs">
                        {language === 'ar' ? 'الحد الأقصى' : 'Max stock'}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">
                      {language === 'ar' ? 'الإجمالي' : 'Subtotal'}:
                    </span>
                    <span className="text-slate-900 font-bold text-lg">
                      {itemTotal.toLocaleString()} {language === 'ar' ? 'ج.م' : 'EGP'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors self-start"
                  title={language === 'ar' ? 'إزالة' : 'Remove'}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="md:col-span-1">
          <div className="bg-white border border-slate-200 shadow-sm rounded-lg p-6 sticky top-24">
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              {language === 'ar' ? 'ملخص الطلب' : 'Order Summary'}
            </h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between text-slate-600">
                <span>{language === 'ar' ? 'عدد المنتجات' : 'Items'}</span>
                <span>{getTotalItems()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>{language === 'ar' ? 'الإجمالي الفرعي' : 'Subtotal'}</span>
                <span>{getTotalPrice().toLocaleString()} {language === 'ar' ? 'ج.م' : 'EGP'}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>{language === 'ar' ? 'التوصيل (القاهرة الكبرى، من يوم لـ 3 أيام)' : 'Delivery (Greater Cairo, 1 to 3 days)'}</span>
                <span>{DELIVERY_FEE} {language === 'ar' ? 'ج.م' : 'EGP'}</span>
              </div>
              <p className="text-xs text-slate-500">
                {language === 'ar' ? 'لو هتركّب معانا: التوصيل والتركيب مع بعض من 700 لـ 2,000 جنيه.' : 'If we install it for you, delivery and installation together cost EGP 700–2,000.'}
              </p>
              <div className="border-t border-slate-200 pt-3">
                <div className="flex items-center justify-between text-slate-900 font-bold text-xl">
                  <span>{language === 'ar' ? 'إجمالي الأجهزة' : 'Units total'}</span>
                  <span>{getTotalPrice().toLocaleString()} {language === 'ar' ? 'ج.م' : 'EGP'}</span>
                </div>
              </div>
            </div>

            {/* Payment Method - COD */}
            <div className="mb-6 p-4 bg-primary/20 border border-primary/30 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-600 mb-1">{t('paymentMethod')}</p>
                  <p className="text-primary font-bold text-lg">{t('cod')}</p>
                </div>
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                  <ShoppingCart className="w-6 h-6 text-primary" />
                </div>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={cartItems.length === 0}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>{t('submitOrder')}</span>
            </button>

            <Link
              href="/products"
              className="block mt-4 text-center text-slate-600 hover:text-slate-900 transition-colors text-sm"
            >
              {language === 'ar' ? 'كمّل تصفح التكييفات' : 'Continue Shopping'}
            </Link>
          </div>
        </div>
      </div>

      {/* Checkout Order Form Popup */}
      <CheckoutOrderForm 
        isOpen={showCheckoutForm} 
        onClose={() => setShowCheckoutForm(false)}
        onSuccess={(order) => {
          setShowCheckoutForm(false);
          setOrdered(order);
          window.scrollTo({ top: 0 });
        }}
      />
    </div>
  );
}


