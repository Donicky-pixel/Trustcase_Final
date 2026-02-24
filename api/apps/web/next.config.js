/** @type {import('next').NextConfig} */
const nextConfig = {
  // ── Monorepo: transpile shared packages ───────────────────
  transpilePackages: ['@trustcase/types', '@trustcase/database'],

  // ── Experimental ──────────────────────────────────────────
  experimental: {
    serverActions: {
      bodySizeLimit: '5mb',
    },
  },

  // ── Headers ───────────────────────────────────────────────
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },

  // ── Redirects ─────────────────────────────────────────────
  async redirects() {
    return [
      {
        source: '/api/v1',
        destination: '/api/v1/health',
        permanent: false,
      },
    ];
  },
};

module.exports = nextConfig;
