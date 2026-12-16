import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { guides } from "#site/content";
import { MDXContent } from "@/components/mdx-content";
import { RelatedReading } from "@/components/related-reading";
import { ReadingAside } from "@/components/reading-aside";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { StructuredData } from "@/components/structured-data";
import { CallToAction } from "@/components/call-to-action";
import { AccentTitle } from "@/components/accent-title";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return guides.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { slug } = await params; const guide = guides.find((item) => item.slug === slug); if (!guide) notFound(); return pageMetadata(guide.title, guide.excerpt, guide.permalink); }
export default async function GuidePage({ params }: Props) {
  const { slug } = await params; const guide = guides.find((item) => item.slug === slug); if (!guide) notFound();
  return <><div className="content-page"><StructuredData data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Guides", path: "/guides" }, { name: guide.title, path: guide.permalink }])}/><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/guides">Guides</Link><span>/</span><span aria-current="page">{guide.title}</span></nav><header className="article-header"><h1><AccentTitle text={guide.title}/></h1><p>{guide.excerpt}</p></header><div className="reading-layout"><div><div className="prose guide-prose"><MDXContent code={guide.content}/></div><div className="article-bottom related-section"><h2>Keep going</h2><p>A useful next step for your study session.</p><RelatedReading items={guides.filter((item) => item.slug !== slug).map(item => ({ href: item.permalink, title: item.title, excerpt: item.excerpt }))}/></div></div><ReadingAside/></div></div><CallToAction/></>;
}
