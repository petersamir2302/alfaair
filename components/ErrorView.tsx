'use client';

import { useEffect } from 'react';
import { whatsappLink } from '@/lib/site';
import { useLanguage } from './LanguageProvider';

/** Shown instead of a blank page if a page breaks, so a customer can still reach us. */
export function ErrorView({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const ar = useLanguage().language === 'ar';
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16 text-center">
      <div className="glass-light max-w-md rounded-[2rem] p-8">
        <p className="mb-3 text-4xl" aria-hidden>❄</p>
        <h1 className="mb-2 text-2xl font-black text-[#12355c]">{ar ? 'الصفحة دي وقفت لحظة' : 'This page stopped for a moment'}</h1>
        <p className="mb-6 text-slate-600">{ar ? 'جرّب تفتحها تاني، ولو فضلت كده ابعتلنا على الواتساب ونرد عليك.' : 'Try opening it again. If it keeps happening, message us on WhatsApp and we will reply.'}</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          <button onClick={reset} className="rounded-xl bg-[#12355c] px-5 py-3 font-bold text-white hover:bg-[#1f5f99]">{ar ? 'جرّب تاني' : 'Try again'}</button>
          <a href={whatsappLink(ar ? 'السلام عليكم، عايز أسأل عن سعر تكييف' : 'Hello, I would like to ask about an air conditioner price')} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#25D366] px-5 py-3 font-bold text-white">{ar ? 'كلمنا واتساب' : 'WhatsApp us'}</a>
          {/* a full load, so a broken page state is not carried along */}
          <a href={ar ? '/' : '/en'} className="rounded-xl border border-sky-200 bg-white px-5 py-3 font-bold text-[#12355c]">{ar ? 'الرئيسية' : 'Home'}</a>
        </div>
      </div>
    </main>
  );
}
