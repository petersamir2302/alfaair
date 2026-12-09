import type { FaqItem } from '@/lib/faq';

export function FaqSection({ items, title = 'أسئلة بتتسأل كتير' }: { items: FaqItem[]; title?: string }) {
  return (
    <section data-reveal id="faq" className="mb-8 md:mb-12">
      <h2 className="mb-4 text-xl font-extrabold text-slate-900 md:text-3xl">{title}</h2>
      <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {items.map((f) => (
          <details key={f.q} className="group p-4 md:p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold text-slate-900">
              {f.q}
              <span className="text-xl leading-none text-slate-400 transition group-open:rotate-45">+</span>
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
