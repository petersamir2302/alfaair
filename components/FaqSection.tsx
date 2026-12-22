import { SectionHeading } from './SectionHeading';
import type { FaqItem } from '@/lib/faq';

export function FaqSection({ items, title, lang = 'ar' }: { items: FaqItem[]; title?: string; lang?: 'ar' | 'en' }) {
  const ar = lang === 'ar';
  return (
    <section data-reveal id="faq" className="mb-10 md:mb-16">
      <SectionHeading eyebrow={ar ? 'قبل ما تشتري' : 'Before you buy'} title={title ?? (ar ? 'أسئلة بتتسأل كتير' : 'Frequently asked questions')} />
      <div className="mx-auto grid max-w-4xl gap-3">
        {items.map((f) => (
          <details key={f.q} className="glass-light group rounded-2xl px-4 py-3 transition open:ring-2 open:ring-sky-300 md:px-6 md:py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold text-[#12355c]">
              {f.q}
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1f5f99] to-[#3b9be8] text-lg leading-none text-white shadow transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 leading-relaxed text-slate-600">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function faqJsonLd(items: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}
