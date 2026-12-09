'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Scroll-reveal for elements marked with `data-reveal` (and the children of `data-reveal-grid`).
 * Content is only hidden once this script runs (html.reveal-ready), so it stays visible
 * without JS, for crawlers and for people who prefer reduced motion.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = document.documentElement;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );

    const scan = () => {
      document
        .querySelectorAll<HTMLElement>('[data-reveal]:not(.is-visible), [data-reveal-grid] > *:not(.is-visible)')
        .forEach((el) => io.observe(el));
    };

    scan();
    root.classList.add('reveal-ready');

    // Product lists render on the client; watch for new cards.
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
