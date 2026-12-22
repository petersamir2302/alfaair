'use client';

import Image from 'next/image';
import Link from './LocalLink';
import { useEffect, useState } from 'react';

// 24 px copies of the two photos, shown for the moment before the real ones arrive.
const BLUR = {
  a: 'data:image/webp;base64,UklGRmgAAABXRUJQVlA4IFwAAAAwAwCdASoYAA4APu1iqU2ppaOiMAgBMB2JQBOgAtfuq8rQAP20kevVegQwjakv89zHKV2q2CEyPbGBdXbS1ozWy2DPWJ/01zgRKUdP7Wa0dnmoHUFdryR4MT0QAA==',
  b: 'data:image/webp;base64,UklGRmQAAABXRUJQVlA4IFgAAACQAwCdASoYAA4APu1iqU2ppaOpMAgBMB2JYwCxF78A0KatAOMAAP6tgWmOWzk55EhGw4FaKyzAUnJbmW4pUW5c3mXlh7si+X5/9W0Nj4IqkOAr4FUK+rgA',
};

/**
 * Hero picture: two real-looking rooms with the exact product photos on the wall (Carrier XCool, Midea EcoMaster),
 * cross-fading slowly. The cold air is a short fluid-simulation loop laid over the photo with "screen" blending;
 * it is added only after the page has loaded, and never for visitors who save data or reduce motion.
 */
export function HeroScene({ ar }: { ar: boolean }) {
  const [air, setAir] = useState(false);

  useEffect(() => {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = () => window.setTimeout(() => setAir(true), 400);
    if (document.readyState === 'complete') { start(); return; }
    window.addEventListener('load', start, { once: true });
    return () => window.removeEventListener('load', start);
  }, []);

  const rooms = [
    { src: '/brand/hero-room-carrier.webp', cls: 'hero-room-a', blur: BLUR.a, alt: ar ? 'تكييف كاريير إكس كول إنفرتر على حيطة أوضة معيشة' : 'Carrier XCool Inverter AC on a living room wall' },
    { src: '/brand/hero-room-midea.webp', cls: 'hero-room-b', blur: BLUR.b, alt: ar ? 'تكييف ميديا إيكو ماستر على حيطة أوضة نوم' : 'Midea EcoMaster AC on a bedroom wall' },
  ];

  return (
    <div className="hero-frame">
      <div className="hero-stage">
        {rooms.map((r, i) => (
          <div key={r.src} className={`hero-room ${r.cls}`}>
            <Image src={r.src} alt={r.alt} fill sizes="(max-width: 767px) 170vw, (max-width: 1300px) 125vw, 1600px" placeholder="blur" blurDataURL={r.blur} priority={i === 0} fetchPriority={i === 0 ? 'high' : 'auto'} loading={i === 0 ? undefined : 'lazy'} className="object-cover" />
            {air && <video className="hero-air" src="/brand/cold-air.mp4" autoPlay muted loop playsInline aria-hidden tabIndex={-1} />}
          </div>
        ))}
      </div>
      <div aria-hidden className="hero-shade" />
      <div className="hero-brands">
        <Link href="/ac/carrier">{ar ? 'أسعار كاريير' : 'Carrier prices'}</Link>
        <Link href="/ac/midea">{ar ? 'أسعار ميديا' : 'Midea prices'}</Link>
      </div>
    </div>
  );
}
