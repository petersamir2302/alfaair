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
      { source: '/blog/choosing-right-ac-size', destination: '/blog/ac-size-for-room-area', permanent: true },
      { source: '/blog/energy-saving-tips-ac', destination: '/blog/inverter-vs-normal-ac', permanent: true },
      { source: '/blog/ac-maintenance-tips-egypt', destination: '/blog/ac-maintenance-guide', permanent: true },
      { source: '/blog/best-ac-units-egypt-2024', destination: '/blog/carrier-vs-midea', permanent: true },
    ];
  },
};

module.exports = nextConfig;


