import { InstallCta } from "@/components/install-cta";
import { posts } from "#site/content";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RelatedReading } from "@/components/related-reading";
import { ArticleBody } from "@/components/article-body";
import { getPublishedPost, getPublishedPosts, getRelatedPosts } from "@/lib/content";
import { authorBySlug, tagBySlug } from "@/lib/content-index";
import { readingMinutes } from "@/lib/article";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { StructuredData } from "@/components/structured-data";
import { AccentTitle } from "@/components/accent-title";
type Props = { params: Promise<{ slug: string }> };
const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });
export const dynamicParams = false;
export function generateStaticParams() { return getPublishedPosts(posts).map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPublishedPost(posts, (await params).slug); if (!post) notFound();
  const title = post.seoTitle ?? post.title; const description = post.seoDescription ?? post.excerpt;
  const metadata = pageMetadata(title, description, post.permalink, post.canonicalUrl);
  return { ...metadata, openGraph: { ...metadata.openGraph, type: "article", publishedTime: post.publishedDate, modifiedTime: post.updatedDate ?? post.publishedDate } };
}
export default async function PostPage({ params }: Props) {
  const post = getPublishedPost(posts, (await params).slug); if (!post) notFound();
  const author = authorBySlug.get(post.author);
  const related = getRelatedPosts(post, posts);
  const schema = { "@context": "https://schema.org", "@type": "Article", headline: post.title, description: post.excerpt, datePublished: post.publishedDate, dateModified: post.updatedDate ?? post.publishedDate, mainEntityOfPage: `${SITE_URL}${post.permalink}`, image: `${SITE_URL}${post.permalink}/opengraph-image`, author: { "@type": "Organization", name: author?.name ?? SITE_NAME, url: `${SITE_URL}/about` }, publisher: { "@id": `${SITE_URL}/#organization`, "@type": "Organization", name: SITE_NAME, url: SITE_URL } };
  return <article>
    <StructuredData data={schema}/>
    <StructuredData data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: post.title, path: post.permalink }])}/>
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/blog">Blog</Link><span>/</span><span aria-current="page">{post.title}</span></nav>
    <header className="article-header"><div className="article-meta">{author ? <Link href={`/blog/author/${author.slug}`}>{author.name}</Link> : <span>{SITE_NAME}</span>}<span>·</span><time dateTime={post.publishedDate}>{dateFormatter.format(new Date(post.publishedDate))}</time><span>·</span><span>{readingMinutes(post.metadata.wordCount)} min read</span>{post.updatedDate && <><span>·</span><span>Updated {dateFormatter.format(new Date(post.updatedDate))}</span></>}</div><h1><AccentTitle text={post.title}/></h1><p>{post.excerpt}</p>{post.coverImage && <Image src={post.coverImage.src} width={post.coverImage.width} height={post.coverImage.height} placeholder={post.coverImage.blurDataURL ? "blur" : "empty"} blurDataURL={post.coverImage.blurDataURL} alt={post.coverImageAlt ?? ""} loading="eager" style={{ width: "100%", height: "auto" }}/>}</header>
    <div className="reading-layout"><div><ArticleBody code={post.content}/><div className="article-bottom"><h2 style={{ fontSize:28 }}>For your next session.</h2><RelatedReading items={related.map(item => ({ href: item.permalink, title: item.title, excerpt: item.excerpt }))}/><ul className="article-tags" aria-label="Article tags">{post.tags.map((slug) => { const tag = tagBySlug.get(slug); return tag ? <li key={slug}><Link href={`/blog/tag/${slug}`}>{tag.name}</Link></li> : null; })}</ul></div></div><aside className="reading-aside"><h2>In this article</h2><nav aria-label="Article contents">{post.toc.map((entry) => <a key={entry.url} href={entry.url}>{entry.title}</a>)}</nav><div className="article-bottom"><p>Try the ideas on your next YouTube video.</p><InstallCta size="sm" className="mt-3.5" icons={false} noteClassName="small-note" cta="article"/></div></aside></div>
  </article>;
}
