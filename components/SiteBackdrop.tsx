// Page-wide frosty backdrop: soft cold glows + falling snow, fixed behind all content.
const FLAKES = [
  { l: '2%', s: '11px', d: '16s', delay: '-3s', drift: '30px', o: 0.7 },
  { l: '7%', s: '15px', d: '19s', delay: '-11s', drift: '-24px', o: 0.8 },
  { l: '12%', s: '9px', d: '14s', delay: '-6s', drift: '26px', o: 0.6 },
  { l: '17%', s: '13px', d: '18s', delay: '-15s', drift: '-30px', o: 0.75 },
  { l: '22%', s: '10px', d: '15s', delay: '-1s', drift: '20px', o: 0.6 },
  { l: '27%', s: '16px', d: '21s', delay: '-9s', drift: '-18px', o: 0.8 },
  { l: '32%', s: '8px', d: '13s', delay: '-4s', drift: '24px', o: 0.55 },
  { l: '37%', s: '12px', d: '17s', delay: '-13s', drift: '-26px', o: 0.7 },
  { l: '42%', s: '14px', d: '20s', delay: '-7s', drift: '22px', o: 0.75 },
  { l: '47%', s: '9px', d: '14s', delay: '-2s', drift: '-20px', o: 0.6 },
  { l: '52%', s: '13px', d: '18s', delay: '-16s', drift: '28px', o: 0.75 },
  { l: '57%', s: '10px', d: '15s', delay: '-8s', drift: '-22px', o: 0.6 },
  { l: '62%', s: '16px', d: '22s', delay: '-12s', drift: '18px', o: 0.8 },
  { l: '67%', s: '8px', d: '13s', delay: '-5s', drift: '-24px', o: 0.55 },
  { l: '72%', s: '12px', d: '17s', delay: '-14s', drift: '26px', o: 0.7 },
  { l: '77%', s: '14px', d: '19s', delay: '-10s', drift: '-28px', o: 0.75 },
  { l: '82%', s: '9px', d: '14s', delay: '-3.5s', drift: '20px', o: 0.6 },
  { l: '87%', s: '13px', d: '18s', delay: '-17s', drift: '-18px', o: 0.75 },
  { l: '92%', s: '11px', d: '16s', delay: '-6.5s', drift: '24px', o: 0.65 },
  { l: '97%', s: '15px', d: '20s', delay: '-12.5s', drift: '-26px', o: 0.8 },
];

export function SiteBackdrop() {
  return (
    <div aria-hidden className="site-snow">
      <div className="site-glow" style={{ top: '-10%', right: '-10%', width: '55vw', height: '55vw', background: 'radial-gradient(circle, rgba(155,224,255,.28), transparent 65%)' }} />
      <div className="site-glow" style={{ bottom: '-15%', left: '-15%', width: '50vw', height: '50vw', background: 'radial-gradient(circle, rgba(59,155,232,.22), transparent 65%)', animationDelay: '-7s' }} />
      {FLAKES.map((f, i) => (
        <span
          key={i}
          style={{ left: f.l, ['--s' as string]: f.s, ['--d' as string]: f.d, ['--delay' as string]: f.delay, ['--drift' as string]: f.drift, ['--o' as string]: f.o } as React.CSSProperties}
        >
          ❄
        </span>
      ))}
    </div>
  );
}
