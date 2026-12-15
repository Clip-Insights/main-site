import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pages } from "#site/content";
import { MDXContent } from "@/components/mdx-content";
import { ContactPage } from "@/components/contact-page";
import { ReadingAside } from "@/components/reading-aside";
import { pageMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import { CallToAction } from "@/components/call-to-action";
import { AccentTitle } from "@/components/accent-title";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return pages.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const match = pages.find((candidate) => candidate.slug === slug);
  if (!match) notFound();
  const metadata = pageMetadata(match.title, match.excerpt, match.permalink);
  // A title that already names the brand skips the "| Clip Insights" template, so it isn't repeated.
  return match.title.includes(SITE_NAME) ? { ...metadata, title: { absolute: match.title } } : metadata;
}
export default async function InformationPage({ params }: Props) {
  const { slug } = await params;
  const page = pages.find((candidate) => candidate.slug === slug);
  if (!page) notFound();
  if (slug === "contact") return <><ContactPage title={page.title} description={page.excerpt}/><CallToAction/></>;
  return <><div className="content-page"><header className="page-heading"><h1><AccentTitle text={page.title}/></h1><p>{page.excerpt}</p></header><div className="reading-layout"><div className="prose"><MDXContent code={page.content}/></div><ReadingAside/></div></div>{slug === "about" && <CallToAction/>}</>;
}
