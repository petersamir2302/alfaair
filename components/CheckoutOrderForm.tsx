'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from './LanguageProvider';
import { getTranslation } from '@/lib/i18n';
import { ShoppingCart, Send, X } from 'lucide-react';
import { useCart } from './CartProvider';
import Link from './LocalLink';
import { trackBeginCheckout, trackPurchase } from '@/lib/analytics';

interface CheckoutOrderFormProps {
  isOpen: boolean;
  onClose: () => void;
  /** The order reached us; the cart page shows the confirmation (the cart itself is emptied). */
  onSuccess: (order: { phone: string; message: string }) => void;
}

export function CheckoutOrderForm({ isOpen, onClose, onSuccess }: CheckoutOrderFormProps) {
  const { language } = useLanguage();
  const t = (key: keyof typeof import('@/lib/i18n').translations.ar) => getTranslation(language, key);
  const { cartItems, clearCart } = useCart();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    notes: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const hasSoldOutItems = cartItems.some(item => item.product.inventory === 0);

  // Track begin_checkout when form opens
  useEffect(() => {
    if (isOpen && cartItems.length > 0) {
      const items = cartItems.map((item) => ({
        id: item.product.id,
        name: language === 'ar' ? item.product.name_ar : item.product.name_en,
        price: item.product.price || undefined,
        quantity: item.quantity,
        brand: undefined,
        category: undefined,
      }));
      trackBeginCheckout(items);
    }
  }, [isOpen, cartItems.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Submit the whole cart in ONE request (one email for the whole order)
      const response = await fetch('/api/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: cartItems.map((item) => ({
            productId: item.product.id,
            productName: language === 'ar' ? item.product.name_ar : item.product.name_en,
            productNameAr: item.product.name_ar,
            productNameEn: item.product.name_en,
            quantity: item.quantity,
          })),
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          notes: formData.notes,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || t('orderError'));
      }

      const orders = [await response.json()];

      // Track purchase event
      const totalValue = cartItems.reduce(
        (sum, item) => sum + (item.product.price || 0) * item.quantity,
        0
      );
      const transactionId = orders[0]?.id || `order_${Date.now()}`;
      
      trackPurchase({
        transaction_id: transactionId,
        value: totalValue,
        items: cartItems.map((item) => ({
          id: item.product.id,
          name: language === 'ar' ? item.product.name_ar : item.product.name_en,
          price: item.product.price || undefined,
          quantity: item.quantity,
          brand: undefined,
          category: undefined,
        })),
      });

      // The full order as a WhatsApp message: it reaches the sales number even when the email notification fails.
      const phone = formData.phone;
      const message = [
        `السلام عليكم، أنا ${formData.name}. بعت طلب من الموقع وعايز أأكده:`,
        ...cartItems.map((i) => `- ${i.product.name_ar} × ${i.quantity}`),
        `الإجمالي: ${totalValue.toLocaleString('en-US')} ج.م`,
        `تليفوني: ${phone}`,
        ...(formData.notes ? [`ملاحظات: ${formData.notes}`] : []),
      ].join('\n');
      setFormData({
        name: '',
        phone: '',
        email: '',
        notes: '',
      });
      
      clearCart();
      onSuccess({ phone, message });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('orderError'));
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#071526]/70 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" className="bg-white border border-slate-200 shadow-sm rounded-3xl p-5 md:p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-slate-900" />
            <h2 className="text-2xl font-bold text-slate-900">{t('orderNow')}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-slate-900" />
          </button>
        </div>

        {/* Order Summary */}
        <div className="mb-6 bg-slate-100 rounded-lg p-4">
          <h3 className="text-lg font-bold text-slate-900 mb-3">
            {language === 'ar' ? 'ملخص الطلب' : 'Order Summary'}
          </h3>
          <div className="space-y-2">
            {cartItems.map((item) => {
              const name = language === 'ar' ? item.product.name_ar : item.product.name_en;
              const price = item.product.price ?? 0;
              const itemTotal = price * item.quantity;
              
              return (
                <div key={item.product.id} className="flex justify-between text-slate-600">
                  <span>
                    {name} x {item.quantity}
                  </span>
                  <span className="font-medium">
                    {itemTotal.toLocaleString()} {language === 'ar' ? 'ج.م' : 'EGP'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {hasSoldOutItems ? (
          <div className="bg-slate-100 rounded-lg p-6 text-center">
            <p className="text-lg font-semibold text-slate-900">{t('soldOut')}</p>
            <p className="text-sm text-slate-600 mt-2">
              {language === 'ar' 
                ? 'عذراً، بعض المنتجات غير متوفرة حالياً. يرجى إزالتها من السلة.'
                : 'Sorry, some products are currently out of stock. Please remove them from your cart.'}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="border-t border-slate-200 pt-4">
              <h3 className="text-lg font-bold text-slate-900 mb-4">{t('contactInfo')}</h3>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="order-name" className="block text-sm font-medium text-slate-600 mb-2">
                    {t('yourName')} *
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    autoComplete="name"
                    className="w-full rounded-xl border border-sky-200 bg-white px-4 py-3 text-base text-slate-900 shadow-inner shadow-sky-900/5 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label htmlFor="order-phone" className="block text-sm font-medium text-slate-600 mb-2">
                    {t('yourPhone')} *
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    minLength={8}
                    autoComplete="tel"
                    dir="ltr"
                    className="w-full rounded-xl border border-sky-200 bg-white px-4 py-3 text-base text-slate-900 shadow-inner shadow-sky-900/5 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label htmlFor="order-email" className="block text-sm font-medium text-slate-600 mb-2">
                    {t('yourEmail')} {language === 'ar' ? '(اختياري)' : '(optional)'}
                  </label>
                  <input
                    id="order-email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    autoComplete="email"
                    dir="ltr"
                    className="w-full rounded-xl border border-sky-200 bg-white px-4 py-3 text-base text-slate-900 shadow-inner shadow-sky-900/5 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label htmlFor="order-notes" className="block text-sm font-medium text-slate-600 mb-2">
                    {t('orderNotes')}
                  </label>
                  <textarea
                    id="order-notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={4}
                    className="w-full rounded-xl border border-sky-200 bg-white px-4 py-3 text-base text-slate-900 shadow-inner shadow-sky-900/5 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              <Send className="w-5 h-5" />
              <span>{loading ? t('sending') : t('placeOrder')}</span>
            </button>
            {/* Opens in a new tab so the filled form is not lost. */}
            <p className="mt-2 text-center text-xs text-slate-500">
              <Link href="/returns" target="_blank" className="hover:underline">{language === 'ar' ? 'سياسة الاسترجاع' : 'Return policy'}</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

