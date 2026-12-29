import type { MetadataRoute } from "next";
import { canonicalSiteUrl } from "@/lib/server-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/studio/",
        "/editorial/",
        "/settings",
        "/signin",
        "/signup",
        "/verify-email",
        "/reset-password",
        "/forgot-password",
        "/notifications",
        "/reader/"
      ]
    },
    sitemap: `${canonicalSiteUrl}/sitemap.xml`
  };
}
