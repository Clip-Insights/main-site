import { authors, posts } from "#site/content";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";

import { PostList } from "@/components/post-list";
import { getPostsByAuthor } from "@/lib/content";

interface AuthorPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return authors.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: AuthorPageProps): Promise<Metadata> {
  const { slug } = await params;
  const author = authors.find((candidate) => candidate.slug === slug);
  if (!author) notFound();

  return pageMetadata(author.name, author.bio ?? `Posts by ${author.name}.`, `/blog/author/${author.slug}`);
}

export default async function AuthorPage({ params }: AuthorPageProps) {
  const { slug } = await params;
  const author = authors.find((candidate) => candidate.slug === slug);
  if (!author) notFound();

  const authorPosts = getPostsByAuthor(posts, author.slug);

  return (
    <>
      <header className="page-heading">
        <h1>{author.name}</h1>
        {author.bio ? <p>{author.bio}</p> : null}
      </header>
      <PostList
        posts={authorPosts}
        emptyMessage={`No published posts by ${author.name}.`}
      />
    </>
  );
}
