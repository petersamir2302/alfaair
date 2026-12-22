'use client';

import { useEffect } from 'react';
import { whatsappLink } from '@/lib/site';

/** Shown instead of a blank page if a page breaks, so a customer can still reach us. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16 text-center">
      <div className="glass-light max-w-md rounded-[2rem] p-8">
        <p className="mb-3 text-4xl" aria-hidden>❄</p>
        <h1 className="mb-2 text-2xl font-black text-[#12355c]">الصفحة دي وقفت لحظة</h1>
        <p className="mb-6 text-slate-600">جرّب تفتحها تاني، ولو فضلت كده ابعتلنا على الواتساب ونرد عليك.</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          <button onClick={reset} className="rounded-xl bg-[#12355c] px-5 py-3 font-bold text-white hover:bg-[#1f5f99]">جرّب تاني</button>
          <a href={whatsappLink('السلام عليكم، عايز أسأل عن سعر تكييف')} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#25D366] px-5 py-3 font-bold text-white">كلمنا واتساب</a>
          {/* a full load, so a broken page state is not carried along */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="rounded-xl border border-sky-200 bg-white px-5 py-3 font-bold text-[#12355c]">الرئيسية</a>
        </div>
      </div>
    </main>
  );
}
