// Page-wide backdrop: two soft cold glows, fixed behind all content. (Snow falls only on the dark band of the home page: Snowfall.)
export function SiteBackdrop() {
  return (
    <div aria-hidden className="site-snow">
      <div className="site-glow" style={{ top: '-10%', right: '-10%', width: '55vw', height: '55vw', background: 'radial-gradient(circle, rgba(155,224,255,.28), transparent 65%)' }} />
      <div className="site-glow" style={{ bottom: '-15%', left: '-15%', width: '50vw', height: '50vw', background: 'radial-gradient(circle, rgba(59,155,232,.22), transparent 65%)', animationDelay: '-7s' }} />
    </div>
  );
}
