'use client';

import Image, { type ImageProps } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';

type Props = Omit<ImageProps, 'src' | 'alt' | 'onError' | 'onLoad' | 'ref'> & {
  src: string | null | undefined;
  alt: string;
  iconClassName?: string;
};

/**
 * Product photo that never leaves an empty box.
 * If the resized copy fails it loads the original file, and only then shows an icon.
 * A failure that happens before React starts sends no event, so the picture is also checked on mount.
 */
export function ProductImage({ src, alt, iconClassName = 'h-10 w-10', ...props }: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState<{ src: string; step: number }>({ src: '', step: 0 });
  const [loadedSrc, setLoadedSrc] = useState('');
  const step = src && failed.src === src ? failed.step : 0;

  // One failure can be reported twice (event + check on mount), so move on from the step on screen instead of counting.
  const failFrom = (shown: number) => src && setFailed((f) => (f.src === src && f.step > shown ? f : { src, step: shown + 1 }));

  useEffect(() => {
    const img = ref.current;
    if (!img || !src || !img.complete || !img.currentSrc) return;
    if (img.naturalWidth > 0) setLoadedSrc(src);
    else failFrom(step);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, step]);

  if (!src || step >= 2) {
    return (
      <div role="img" aria-label={alt} className="absolute inset-0 flex items-center justify-center text-slate-300">
        <ImageOff className={iconClassName} aria-hidden />
      </div>
    );
  }

  return (
    <>
      {loadedSrc !== src && (
        <svg aria-hidden viewBox="0 0 120 60" className="product-img-wait absolute inset-0 m-auto w-1/2">
          <rect x="4" y="8" width="112" height="38" rx="7" fill="none" stroke="currentColor" strokeWidth="2.5" />
          <path d="M14 38h92" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}
      <Image key={`${src}-${step}`} ref={ref} src={src} alt={alt} unoptimized={step === 1} onError={() => failFrom(step)} onLoad={() => setLoadedSrc(src)} {...props} />
    </>
  );
}
