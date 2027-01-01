import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  output: "standalone",
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  async redirects() {
    return [
      { source: "/editorial-workflow", destination: "/publishing", permanent: true },
      { source: "/getting-started", destination: "/docs/getting-started", permanent: true },
      { source: "/legal/security-disclosure", destination: "/legal/security", permanent: true },
      { source: "/stories", destination: "/editorial", permanent: true },
      { source: "/stories/:slug", destination: "/articles/:slug", permanent: true },
      { source: "/stories/:slug/:storySlug", destination: "/article/:slug/:storySlug", permanent: true }
    ];
  },
  async rewrites() {
    const apiBase = process.env.NEXT_PUBLIC_API_URL?.startsWith("http")
      ? process.env.NEXT_PUBLIC_API_URL
      : process.env.FIELDNOTES_API_INTERNAL_URL || process.env.THANATOS_API_INTERNAL_URL;
    if (!apiBase) return [];
    return [{
      source: "/api/v1/:path*",
      destination: `${apiBase.replace(/\/+$/, "")}/:path*`
    }];
  }
};

export default config;
