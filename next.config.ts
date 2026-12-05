import type { NextConfig } from "next";
import { SITE_HOST, SITE_URL } from "./lib/site-config";

const nextConfig: NextConfig = {
  // Tokens live in packages/tokens (vendored). Do not set turbopack.root to the
  // parent folder — on Vercel that nests the app under path0 and serves platform 404s.
  // The gated sample PDF is read from disk by its route, so make sure Vercel bundles it.
  outputFileTracingIncludes: {
    "/api/sample-report/download": ["./private/sample/**"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // 85 is reserved for the full-bleed hero photo; everything else stays at the 75 default.
    qualities: [75, 85],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async redirects() {
    return [
      {
        // Old public location of the sample PDF. It is now gated.
        source: "/sample/tenify-sample-report.pdf",
        destination: "/#sample-report",
        permanent: false,
      },
      {
        // One canonical host. Also set in Vercel domain settings; this is the fallback.
        source: "/:path*",
        has: [{ type: "host", value: `www.${SITE_HOST}` }],
        destination: `${SITE_URL}/:path*`,
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // Any host other than the canonical one (vercel.app alias, previews) stays out of search.
        source: "/:path*",
        has: [{ type: "host", value: `(?!${SITE_HOST.replace(".", "\\.")}$).*` }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/join/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default nextConfig;
