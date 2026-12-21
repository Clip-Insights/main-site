import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { guides } from "#site/content";
import { Arrow } from "@/components/icons";
import { Notice } from "@/components/notice";
import { CallToAction } from "@/components/call-to-action";
export const metadata = pageMetadata("Guides & help", "Get started with Clip Insights. Learn about video notes, screenshots, AI, PDF exports and your study routine.", "/guides");
export default function GuidesPage() {
  return <><div className="content-page"><header className="page-heading"><h1>From your first note<br/>to your <em>next insight.</em></h1><p>Practical instructions for getting more out of a video, with clear answers when something gets in the way.</p></header><div className="guide-grid">{guides.toSorted((a,b) => a.order - b.order).map((guide) => <Link className="guide-link" href={guide.permalink} key={guide.slug}><h2>{guide.title}<Arrow/></h2><p>{guide.excerpt}</p>{guide.order === 1 && <p className="guide-start">Start here</p>}</Link>)}</div><Notice>Want to see the result first? <Link href="/examples/saturn" className="inline-link">Inspect a worked study example</Link>. Still stuck? <Link href="/contact" className="text-link">Get in touch →</Link></Notice></div><CallToAction/></>;
}
