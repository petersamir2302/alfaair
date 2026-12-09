import type { ReactNode } from 'react';

export function SectionHeading({
  eyebrow,
  title,
  sub,
  dark = false,
  align = 'center',
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: ReactNode;
  dark?: boolean;
  align?: 'center' | 'start';
  action?: ReactNode;
}) {
  const center = align === 'center';
  return (
    <div className={`mb-6 md:mb-10 ${center ? 'text-center' : 'flex flex-wrap items-end justify-between gap-3'}`}>
      <div className={center ? 'mx-auto max-w-2xl' : ''}>
        {eyebrow && <span className={`eyebrow ${dark ? 'eyebrow-dark' : ''} mb-3`}>❄ {eyebrow}</span>}
        <h2 className={`text-2xl font-black leading-tight md:text-4xl ${dark ? 'text-white' : 'text-navy-gradient'}`}>{title}</h2>
        {sub && <p className={`mt-2 text-sm md:text-base ${dark ? 'text-sky-100/80' : 'text-slate-600'}`}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}
