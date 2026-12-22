'use client';

import { useEffect } from 'react';

const MAX = { scene: 11, card: 7 };

/**
 * One listener for the whole site: anything marked `data-tilt` turns in 3D towards the mouse.
 * Computers only (needs a real pointer) and off for people who prefer reduced motion.
 */
export function TiltObserver() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let active: HTMLElement | null = null;
    let frame = 0;
    let x = 0;
    let y = 0;

    const release = () => {
      if (!active) return;
      active.classList.remove('is-tilting');
      for (const v of ['--rx', '--ry', '--px', '--py']) active.style.removeProperty(v);
      active = null;
    };

    const paint = () => {
      frame = 0;
      if (!active) return;
      const box = active.getBoundingClientRect();
      const dx = Math.max(-0.5, Math.min(0.5, (x - box.left) / box.width - 0.5));
      const dy = Math.max(-0.5, Math.min(0.5, (y - box.top) / box.height - 0.5));
      const max = active.dataset.tilt === 'scene' ? MAX.scene : MAX.card;
      active.style.setProperty('--ry', `${(dx * 2 * max).toFixed(2)}deg`);
      active.style.setProperty('--rx', `${(-dy * 2 * max).toFixed(2)}deg`);
      active.style.setProperty('--px', `${(dx * 14).toFixed(1)}px`);
      active.style.setProperty('--py', `${(dy * 10).toFixed(1)}px`);
    };

    const move = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('[data-tilt]') ?? null;
      if (el !== active) {
        release();
        active = el;
        el?.classList.add('is-tilting');
      }
      if (!active) return;
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };

    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);
    return () => {
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', release);
      cancelAnimationFrame(frame);
      release();
    };
  }, []);

  return null;
}
