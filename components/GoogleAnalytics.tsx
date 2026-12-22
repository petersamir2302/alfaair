import Script from 'next/script';

const GA4_MEASUREMENT_ID = 'G-L62Q4G46RP';

export function GoogleAnalytics() {
  return (
    <>
      {/* Events queue up in dataLayer from the start; Google's script reads them when it arrives. */}
      <Script
        id="google-analytics"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA4_MEASUREMENT_ID}');
          `,
        }}
      />
      {/* 300 KB of tracking code must not compete with the photos and prices, so it loads last. */}
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA4_MEASUREMENT_ID}`} strategy="lazyOnload" />
    </>
  );
}
