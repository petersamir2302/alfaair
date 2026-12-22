'use client';

import Image from 'next/image';
import Link from 'next/link';

/**
 * Hero picture built from real product photos on 3D layers (CSS only, no 3D library).
 * TiltObserver turns the whole scene with the mouse; on phones it only floats.
 */
export function HeroScene({ ar }: { ar: boolean }) {
  return (
    <div data-tilt="scene" className="hero-scene hero-rise hero-rise-3">
      <div className="hero-scene-world">
        <div aria-hidden className="hero-crystal hero-crystal-back" />
        <div aria-hidden className="hero-floor" />
        <Link href="/ac/carrier" className="hero-unit hero-unit-a" aria-label={ar ? 'أسعار تكييفات كاريير' : 'Carrier prices'}>
          <span className="hero-float">
            <Image src="/brand/carrier-xcool-cutout.webp" alt={ar ? 'تكييف كاريير إكس كول إنفرتر' : 'Carrier XCool Inverter AC'} width={1100} height={370} sizes="(max-width: 768px) 80vw, 40vw" priority />
            <span aria-hidden className="hero-air" />
          </span>
        </Link>
        <Link href="/ac/midea" className="hero-unit hero-unit-b" aria-label={ar ? 'أسعار تكييفات ميديا' : 'Midea prices'}>
          <span className="hero-float hero-float-2">
            <Image src="/brand/midea-ecomaster-cutout.webp" alt={ar ? 'تكييف ميديا إيكو ماستر' : 'Midea EcoMaster AC'} width={1100} height={380} sizes="(max-width: 768px) 75vw, 36vw" priority />
            <span aria-hidden className="hero-air" />
          </span>
        </Link>
        <div aria-hidden className="hero-crystal hero-crystal-1" />
        <div aria-hidden className="hero-crystal hero-crystal-2" />
        <div aria-hidden className="hero-crystal hero-crystal-3" />
      </div>
    </div>
  );
}
