'use client';

import Link from './LocalLink';
import { useLanguage } from './LanguageProvider';
import { useFavorites } from './FavoriteProvider';
import { ArrowLeft, Trash2, Heart } from 'lucide-react';
import { BackButton } from './BackButton';
import { Breadcrumbs } from './Breadcrumbs';
import { ProductCard } from './ProductCard';

export function FavoritesView() {
  const { language } = useLanguage();
  const { favoriteItems, clearFavorites } = useFavorites();

  if (favoriteItems.length === 0) {
    return (
      <div>
        <Breadcrumbs />
        <BackButton />
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-12 md:p-16 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-20 h-20 mx-auto mb-6 bg-slate-100 rounded-full flex items-center justify-center">
              <Heart className="w-10 h-10 text-slate-500" />
            </div>
            <h1 className="mb-2 text-2xl font-black text-[#12355c]">{language === 'ar' ? 'المفضلة' : 'Favorites'}</h1>
            <p className="text-slate-600 mb-6">
              {language === 'ar' ? 'لسه ماحفظتش أي تكييف. دوس على القلب اللي على أي تكييف وهتلاقيه هنا.' : 'Nothing saved yet. Tap the heart on any AC and it will show up here.'}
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

  return (
    <div>
      <Breadcrumbs />
      <BackButton />
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
            {language === 'ar' ? 'المنتجات المفضلة' : 'Favorite Products'}
          </h1>
          <p className="text-slate-500 text-sm">
            {language === 'ar' 
              ? `عدد التكييفات المحفوظة: ${favoriteItems.length}`
              : `${favoriteItems.length} favorite product${favoriteItems.length > 1 ? 's' : ''}`
            }
          </p>
        </div>
        <button
          onClick={clearFavorites}
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors text-sm font-medium"
        >
          <Trash2 className="w-4 h-4" />
          <span>{language === 'ar' ? 'مسح الكل' : 'Clear All'}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-3 xl:grid-cols-4">
        {favoriteItems.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

