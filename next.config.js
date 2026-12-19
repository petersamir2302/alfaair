/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'vegnmkhjmuxinqgeaqkk.supabase.co',
      },
      // Brand logo hostnames
      {
        protocol: 'https',
        hostname: 'www.beko.com',
      },
      {
        protocol: 'https',
        hostname: 'www.carrier.com',
      },
      {
        protocol: 'https',
        hostname: 'www.haier.com',
      },
      {
        protocol: 'https',
        hostname: 'www.gree.com',
      },
      {
        protocol: 'https',
        hostname: 'www.midea.com',
      },
      {
        protocol: 'https',
        hostname: 'www.york.com',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
      },
    ],
    // Disable image optimization caching in development to see image updates immediately
    ...(process.env.NODE_ENV === 'development' && {
      unoptimized: false,
      minimumCacheTTL: 0,
    }),
  },
  // Articles are Markdown files read at runtime (sitemap revalidates on the server),
  // so ship them with every server function.
  outputFileTracingIncludes: {
    '/**/*': ['./content/blog/**/*'],
  },
  // Old English blog posts now live as Arabic articles.
  async redirects() {
    return [
      // Old domain: every alfaair.shop page moves to the same page on alfaair.net (alfaair.shop expires 2026-12-29).
      { source: '/:path*', has: [{ type: 'host', value: '(www\\.)?alfaair\\.shop' }], destination: 'https://www.alfaair.net/:path*', permanent: true },
      { source: '/blog/choosing-right-ac-size', destination: '/blog/ac-size-for-room-area', permanent: true },
      { source: '/blog/energy-saving-tips-ac', destination: '/blog/inverter-vs-normal-ac', permanent: true },
      { source: '/blog/ac-maintenance-tips-egypt', destination: '/blog/ac-maintenance-guide', permanent: true },
      { source: '/blog/best-ac-units-egypt-2024', destination: '/blog/carrier-vs-midea', permanent: true },
      // QR on the printed shop card. Keep permanent:false so the target can change without reprinting.
      // Now: Facebook reviews. When Google verifies the Business Profile, switch to the Google review link.
      { source: '/review', destination: 'https://www.facebook.com/Alfa.Air.EG/reviews', permanent: false },
    ];
  },
};

module.exports = nextConfig;


