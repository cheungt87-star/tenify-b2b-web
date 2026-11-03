export type GuideMeta = {
  slug: string;
  title: string;
  description: string;
  /** Short hub blurb. */
  summary: string;
  datePublished: string;
  dateModified: string;
  pillar?: boolean;
};

/** Published guides only — hub and sitemap list these. */
export const PUBLISHED_GUIDES: readonly GuideMeta[] = [
  {
    slug: "move-in-inspection-checklist-uae",
    title: "Move-in inspection checklist for UAE rentals",
    description:
      "A practical room-by-room move-in inspection checklist for Dubai and UAE tenants. What to record, photograph and keep before you settle in.",
    summary:
      "Room-by-room checklist for tenants documenting a rental on day one.",
    datePublished: "2026-11-03",
    dateModified: "2026-11-03",
    pillar: true,
  },
] as const;

export function getGuideBySlug(slug: string): GuideMeta | undefined {
  return PUBLISHED_GUIDES.find((guide) => guide.slug === slug);
}

export function guidePath(slug: string): string {
  return `/guides/${slug}`;
}
