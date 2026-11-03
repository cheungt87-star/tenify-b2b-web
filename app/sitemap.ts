import type { MetadataRoute } from "next";
import { PUBLISHED_GUIDES, guidePath } from "@/content/guides";
import { SITE_URL } from "@/lib/site-config";

/** Indexable canonical URLs only. Excludes /for-businesses and /api/*. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/help`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    {
      url: `${SITE_URL}/sample-report`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/guides`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const guideRoutes: MetadataRoute.Sitemap = PUBLISHED_GUIDES.map((guide) => ({
    url: `${SITE_URL}${guidePath(guide.slug)}`,
    lastModified: new Date(guide.dateModified),
    changeFrequency: "monthly" as const,
    priority: guide.pillar ? 0.85 : 0.7,
  }));

  return [...staticRoutes, ...guideRoutes];
}
