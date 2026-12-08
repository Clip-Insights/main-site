import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "./site.ts";

// `canonicalUrl` overrides the page's own path as the canonical URL (e.g. a post republished from elsewhere).
export function pageMetadata(title: string, description: string, path: string, canonicalUrl?: string): Metadata {
  const image = /^\/blog\/[^/?]+$/.test(path) || path === "/youtube-notes" || path === "/examples/gradient-descent"
    ? `${path}/opengraph-image` : "/opengraph-image";
  return {
    title,
    description,
    alternates: { canonical: canonicalUrl ?? path },
    openGraph: {
      type: "website", siteName: SITE_NAME, title, description,
      url: new URL(canonicalUrl ?? path, SITE_URL).href,
      images: [{ url: image, width: 1200, height: 630, alt: `${SITE_NAME} — ${title}` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem", position: index + 1, name: item.name,
      item: new URL(item.path, SITE_URL).href,
    })),
  };
}

export function serializeSchema(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
