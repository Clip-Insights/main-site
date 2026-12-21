import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { FeatureSteps } from "@/components/feature-steps";
import { CallToAction } from "@/components/call-to-action";
import { Notice } from "@/components/notice";
export const metadata = pageMetadata("YouTube study tools", "Explore timestamped notes, video screenshots, transcript-based AI summaries and chat, PDF downloads and your cloud PDF library.", "/features");
export default function FeaturesPage() { return <><div className="content-page"><header className="page-heading"><h1>Everything you want<br/>to <em>keep</em> from a video.</h1><p>Capture the explanation, add your perspective, and leave with something useful. Built for YouTube watch pages on desktop Chrome.</p></header><FeatureSteps/><Notice><Link href="/youtube-notes" className="inline-link">Explore the YouTube note-taking workflow</Link> or <Link href="/examples/saturn" className="inline-link">inspect a complete study example</Link>. Start with notes and captures, then explore the account tools that fit your routine. <Link href="/pricing" className="text-link">Explore plans & access →</Link></Notice></div><CallToAction/></>; }
