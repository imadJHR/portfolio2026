import path from "node:path";

const isDevelopment = process.env.NODE_ENV === "development";

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.resolve(process.cwd()),
  webpack: (config) => {
    config.resolve.alias["@"] = path.resolve(process.cwd());
    return config;
  },
  async headers() {
    return [
      {
        source: "/fr/:path*",
        headers: [{ key: "Content-Language", value: "fr-MA" }],
      },
      {
        source: "/en/:path*",
        headers: [{ key: "Content-Language", value: "en" }],
      },
      {
        source: "/boutique",
        headers: [{ key: "Content-Language", value: "fr-MA" }],
      },
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net`,
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https: blob:",
              "font-src 'self' data:",
              "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://stats.g.doubleclick.net https://www.google.com https://wa.me https://*.facebook.com https://*.facebook.net https://mpc2-prod-23-is5qnl632q-ue.a.run.app https://e5-cce25cf3b4a5476fbb3aaa2312efbe1a.ecs.us-east-2.on.aws",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "object-src 'none'",
            ].join("; "),
          },
        ],
      },
    ]
  },
  async rewrites() {
    return {
      beforeFiles: [
        // Démo interactive « La boutique » (fichier statique public/boutique/index.html)
        { source: "/boutique", destination: "/boutique/index.html" },
      ],
    };
  },
  async redirects() {
    return [
      {
        source: "/boutique/index.html",
        destination: "/boutique",
        permanent: true,
      },
      ...["fr", "en"].map((lang) => ({
        source: `/${lang}/boutique`,
        destination: "/boutique",
        permanent: false,
      })),
      {
        source: "/projet",
        destination: "/fr",
        permanent: false,
      },
      {
        source: "/projets",
        destination: "/fr",
        permanent: false,
      },
      {
        source: "/projets/:path*",
        destination: "/fr",
        permanent: false,
      },
      ...["fr", "en"].flatMap((lang) => [
        {
          source: `/${lang}/projets`,
          destination: `/${lang}`,
          permanent: false,
        },
        {
          source: `/${lang}/projets/:path*`,
          destination: `/${lang}`,
          permanent: false,
        },
      ]),
      {
        source: "/ar/insights/seo-maroc-2025",
        destination: "/en/insights/seo-maroc-2026",
        permanent: true,
      },
      ...["fr", "en"].map((lang) => ({
        source: `/${lang}/insights/seo-maroc-2025`,
        destination: `/${lang}/insights/seo-maroc-2026`,
        permanent: true,
      })),
    ]
  },
};

export default nextConfig;
