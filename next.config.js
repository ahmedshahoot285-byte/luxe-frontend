/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Serve modern formats — AVIF/WebP are 60-80% smaller than JPEG for product photos
    formats: ["image/avif", "image/webp"],

    // Match the breakpoints used in ProductCard `sizes` prop
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes:  [64, 96, 128, 256, 384],

    // Cache optimised images for 1 year (URL includes a content hash so stale cache
    // is never served after a product image changes)
    minimumCacheTTL: 31_536_000,

    remotePatterns: [
      { protocol: "https", hostname: "**.sephora.com.tr" },
      { protocol: "https", hostname: "**.sephoracdn.com" },
      { protocol: "https", hostname: "placehold.co"      },
    ],
  },

  compress: true,
  poweredByHeader: false,

  // Aggressive cache headers for immutable static assets
  async headers() {
    return [
      {
        source: "/_next/static/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/fonts/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
