import { authors, posts, tags, guides, pages } from "#site/content";
import type { MetadataRoute } from "next";

import { getPublishedPosts, getReferencedSlugs } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const publishedPosts = getPublishedPosts(posts);
  const authorSlugs = getReferencedSlugs(
    publishedPosts.map(({ author }) => author),
    authors.map(({ slug }) => slug),
  );
  const tagSlugs = getReferencedSlugs(
    publishedPosts.flatMap(({ tags }) => tags),
    tags.map(({ slug }) => slug),
  );

  return [
    {
      url: SITE_URL,
    },
    {
      url: `${SITE_URL}/blog`,
    },
    ...["/features", "/guides", "/pricing", "/youtube-notes", "/examples/gradient-descent", ...guides.map(({ permalink }) => permalink), ...pages.map(({ permalink }) => permalink)].map((route) => ({ url: `${SITE_URL}${route}` })),
    ...publishedPosts.map((post) => ({
      url: `${SITE_URL}${post.permalink}`,
      lastModified: post.updatedDate ?? post.publishedDate,
    })),
    ...Array.from(authorSlugs, (slug) => ({
      url: `${SITE_URL}/blog/author/${slug}`,
    })),
    ...Array.from(tagSlugs, (slug) => ({
      url: `${SITE_URL}/blog/tag/${slug}`,
    })),
  ];
}
