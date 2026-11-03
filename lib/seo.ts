import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site-config";

export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Tenify — property condition reports for UAE rentals",
} as const;

type PageSeoInput = {
  title: string;
  description: string;
  path: string;
  /** Absolute title; skip site name suffix when true. */
  absoluteTitle?: boolean;
  noIndex?: boolean;
  ogType?: "website" | "article";
  image?: {
    url: string;
    width?: number;
    height?: number;
    alt?: string;
  };
};

/** Build Next Metadata with canonical, Open Graph and Twitter tags. */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  noIndex = false,
  ogType = "website",
  image = DEFAULT_OG_IMAGE,
}: PageSeoInput): Metadata {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const canonical = normalized === "/" ? SITE_URL : `${SITE_URL}${normalized}`;
  const resolvedTitle = absoluteTitle
    ? title
    : title.includes(SITE_NAME)
      ? title
      : `${title} | ${SITE_NAME}`;

  return {
    title: absoluteTitle || title.includes("|") ? { absolute: resolvedTitle } : resolvedTitle,
    description,
    alternates: {
      canonical,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: resolvedTitle,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: "en_AE",
      type: ogType,
      images: [
        {
          url: image.url,
          width: image.width ?? 1200,
          height: image.height ?? 630,
          alt: image.alt ?? DEFAULT_OG_IMAGE.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description,
      images: [image.url],
    },
  };
}
