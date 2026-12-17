const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://portal.umbb.dz";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/fr/admin", "/ar/admin", "/en/admin", "/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
