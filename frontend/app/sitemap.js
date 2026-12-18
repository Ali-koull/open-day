import { news, programs, departments } from "@/lib/mock-data";

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://fs.univ-boumerdes.dz"
).replace(/\/$/, "");
const lastUpdated = new Date();

export default function sitemap() {
  const locales = ["fr", "ar", "en"];
  const staticPaths = [
    "",
    "/faculty",
    "/departments",
    "/programs",
    "/orientation",
    "/compare",
    "/open-day",
    "/access",
    "/faq",
    "/news",
    "/resources",
    "/contact",
    "/legal",
    "/accessibility",
    "/privacy",
  ];

  const entries = [];

  for (const locale of locales) {
    for (const path of staticPaths) {
      entries.push({
        url: `${siteUrl}/${locale}${path}`,
        lastModified: lastUpdated,
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.7,
        alternates: {
          languages: Object.fromEntries(
            locales.map((item) => [item, `${siteUrl}/${item}${path}`]),
          ),
        },
      });
    }
    for (const department of departments) {
      entries.push({
        url: `${siteUrl}/${locale}/departments/${department.slug}`,
        lastModified: department.updatedAt ? new Date(department.updatedAt) : lastUpdated,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
    for (const program of programs.filter((item) => item.status === "published")) {
      entries.push({
        url: `${siteUrl}/${locale}/programs/${program.slug}`,
        lastModified: program.updatedAt ? new Date(program.updatedAt) : lastUpdated,
        changeFrequency: "monthly",
        priority: 0.5,
      });
    }
    for (const item of news.filter((entry) => entry.status === "published")) {
      entries.push({
        url: `${siteUrl}/${locale}/news/${item.slug}`,
        lastModified: item.publishDate ? new Date(item.publishDate) : lastUpdated,
        changeFrequency: "yearly",
        priority: 0.4,
      });
    }
  }

  return entries;
}
