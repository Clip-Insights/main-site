import { posts, tags } from "#site/content";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";

import { PostList } from "@/components/post-list";
import { getPostsByTag } from "@/lib/content";

interface TagPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return tags.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tag = tags.find((candidate) => candidate.slug === slug);
  if (!tag) notFound();

  const metadata = pageMetadata(tag.name, tag.description ?? `Study articles about ${tag.name} from Clip Insights.`, `/blog/tag/${tag.slug}`);
  return getPostsByTag(posts, tag.slug).length ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

export default async function TagPage({ params }: TagPageProps) {
  const { slug } = await params;
  const tag = tags.find((candidate) => candidate.slug === slug);
  if (!tag) notFound();

  const taggedPosts = getPostsByTag(posts, tag.slug);

  return (
    <>
      <header className="page-heading">
        <p className="eyebrow">
          STUDY COLLECTION
        </p>
        <h1 >
          {tag.name}
        </h1>
        {tag.description ? (
          <p >
            {tag.description}
          </p>
        ) : null}
      </header>
      <PostList
        posts={taggedPosts}
        emptyMessage={`No published posts tagged ${tag.name}.`}
      />
    </>
  );
}
