'use client';

import { useEffect, useRef } from 'react';

/**
 * Snow like a camera sees it: small sharp flakes far away, a few large out-of-focus ones close to the lens,
 * all carried by the same slow wind. One canvas, about 30 frames a second, stopped whenever it is off screen.
 */
export function Snowfall({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Two soft sprites: a near-sharp flake and an out-of-focus disc.
    const sprite = (stops: [number, number][]) => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d')!;
      const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      for (const [at, a] of stops) r.addColorStop(at, `rgba(236,246,255,${a})`);
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
      return c;
    };
    const sharp = sprite([[0, 1], [0.35, 0.9], [0.7, 0.25], [1, 0]]);
    const soft = sprite([[0, 0.55], [0.6, 0.45], [0.85, 0.2], [1, 0]]);

    let w = 0, h = 0, raf = 0, last = 0, visible = true;
    type Flake = { x: number; y: number; z: number; r: number; v: number; a: number; p: number };
    let flakes: Flake[] = [];

    const size = () => {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = box.width; h = box.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(150, (w * h) / 8500));
      flakes = Array.from({ length: count }, () => {
        const z = Math.random() ** 2.6; // most flakes are far away
        const near = z > 0.6;
        return { x: Math.random() * w, y: Math.random() * h, z, r: near ? 5 + z * 9 : 0.9 + z * 2.6, v: 16 + z * 62, a: near ? 0.16 : 0.45 + z * 0.5, p: Math.random() * 6.28 };
      });
    };

    const draw = (now: number) => {
      raf = still || !visible ? 0 : requestAnimationFrame(draw);
      if (now - last < 30 && last) return;
      const dt = Math.min(0.06, (now - last) / 1000 || 0.03);
      last = now;
      const t = now / 1000;
      const wind = 10 * Math.sin(t * 0.21) + 6 * Math.sin(t * 0.53 + 1.7);
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v * dt;
        f.x += (wind * (0.4 + f.z) + 5 * Math.sin(t * 0.7 + f.p)) * dt;
        if (f.y - f.r > h) { f.y = -f.r; f.x = Math.random() * w; }
        if (f.x < -20) f.x = w + 20; else if (f.x > w + 20) f.x = -20;
        ctx.globalAlpha = f.a;
        ctx.drawImage(f.z > 0.6 ? soft : sharp, f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
      }
    };

    size();
    raf = requestAnimationFrame(draw);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf && !still) { last = 0; raf = requestAnimationFrame(draw); }
    });
    seen.observe(canvas);
    // Phones change the window height while scrolling: only a new width is a real resize.
    let lastW = window.innerWidth;
    const onResize = () => { if (window.innerWidth !== lastW) { lastW = window.innerWidth; size(); if (still) requestAnimationFrame(draw); } };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); seen.disconnect(); window.removeEventListener('resize', onResize); };
  }, []);

  return <canvas ref={ref} aria-hidden className={className} />;
}
