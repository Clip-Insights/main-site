import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ProductDemo } from "@/components/product-demo";
import { CallToAction } from "@/components/call-to-action";
import { Arrow } from "@/components/icons";
import { Notice } from "@/components/notice";
export const metadata = pageMetadata("YouTube study tools", "Explore timestamped notes, video screenshots, transcript-based AI summaries and chat, PDF downloads and your cloud PDF library.", "/features");
const features = [
  { title: "Notes with a place in the video.", category: "Timestamped notes", text: "Write your explanation beside the lesson and keep the playback time attached. Return to a timestamp whenever you want to revisit the explanation.", href: "/guides/notes-and-pdf-export" },
  { title: "The frame that explains it.", category: "Video screenshots", text: "Capture the current video frame when a diagram, slide or code example is worth keeping. Add your own explanation and include the image in your PDF.", href: "/guides/notes-and-pdf-export" },
  { title: "A starting point for understanding.", category: "AI summary & key points", text: "Find the main ideas in a transcript-based summary, then use key points to plan what to revisit. Sign in to bring AI into your study session.", href: "/guides/ai-and-transcripts" },
  { title: "Ask about the part that matters.", category: "Video chat", text: "Ask a focused question about the video and work through its transcript with AI. Questions grounded in a specific concept are more useful than a request to explain everything.", href: "/guides/ai-and-transcripts" },
  { title: "Study material you can take away.", category: "PDF downloads", text: "Export your screenshots and notes into a PDF. Review it offline, keep a backup, or use it as the starting point for your next study session.", href: "/guides/notes-and-pdf-export" },
  { title: "A home for your exported files.", category: "Web PDF library", text: "Sign in to upload a PDF from the extension and manage it in the web app. Keep your finished study documents together and return to them from another device.", href: "/guides/notes-and-pdf-export" },
];
export default function FeaturesPage() { return <><div className="content-page"><header className="page-heading"><h1>Everything you want<br/>to keep from a video.</h1><p>Capture the explanation, add your perspective, and leave with something useful. Built for YouTube watch pages on desktop Chrome.</p></header><ProductDemo headingLevel={2}/><div className="feature-details" style={{ marginTop: 56 }}>{features.map((feature) => <article key={feature.category}><p className="note-type">{feature.category}</p><h2>{feature.title}</h2><p>{feature.text}</p><Link className="text-link" href={feature.href}>Read the guide <Arrow/></Link></article>)}</div><Notice><Link href="/youtube-notes">Explore the YouTube note-taking workflow</Link> or <Link href="/examples/gradient-descent">inspect a complete study example</Link>. Start with notes and captures, then explore the account tools that fit your routine. <Link href="/pricing" className="text-link">Explore plans & access →</Link></Notice></div><CallToAction/></>; }
