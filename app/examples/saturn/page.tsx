import Link from "next/link";
import { CallToAction } from "@/components/call-to-action";
import { panelTime, Slide } from "@/components/hero/lesson";
import { NOTE, NOTE_SECONDS } from "@/components/hero/saturn-chat";
import { StructuredData } from "@/components/structured-data";
import { StudyExample } from "@/components/study-example";
import { RelatedReading } from "@/components/related-reading";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { storeUrl } from "@/lib/site";
import { Button } from "@/components/ui/button";

export const metadata = pageMetadata("YouTube study notes example: a Saturn lesson to PDF", "Inspect a worked Clip Insights example: a captured Saturn slide, timestamped notes, AI context and a downloadable three-page study PDF. No account needed.", "/examples/saturn");

export default function SaturnExample() {
  return <><div className="content-page">
    <StructuredData data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "YouTube notes", path: "/youtube-notes" }, { name: "Saturn example", path: "/examples/saturn" }])}/>
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/youtube-notes">YouTube notes</Link><span>/</span><span aria-current="page">Study example</span></nav>
    <header className="article-header"><h1>From a useful slide<br/>to <em>notes you can keep.</em></h1><p>Follow a lesson on Saturn through capture, explanation and PDF export. Inspect the result before installing the extension.</p></header>
    <div className="reading-layout"><div className="prose">
      <p>This example uses illustrative lesson material based on <a href="https://science.nasa.gov/saturn/facts/">NASA’s Saturn facts</a> and sample AI responses. The PDF was generated with the extension’s export renderer. It shows the shape of a study session; it does not claim to document a real learner’s results.</p>
      <p><a href="/sample-notes.pdf">Open the complete three-page study PDF</a>. No account is required to view or download it.</p>
      <h2>1. Start with a specific question</h2>
      <p>The question for this session is: “Are Saturn’s rings solid?” It gives the note a purpose. We want to keep what the slide shows next to what it means: from far away the rings look like solid bands, but they are made of separate pieces.</p>
      <h2>2. Keep the frame and its timestamp</h2>
      <figure className="study-example"><Slide seconds={31}/><figcaption>The lesson slide, captured at 31 seconds.</figcaption></figure>
      <p>At the useful moment, select <strong>Snapshot</strong>. The frame is kept with its playback time. Capture it while the slide is readable, then inspect the timeline to make sure the right frame was saved.</p>
      <h2>3. Write the connection in your own words</h2>
      <blockquote>{panelTime(NOTE_SECONDS)} — {NOTE}</blockquote>
      <p>This short sample note records what the slide means. A useful follow-up is: “How big are the pieces?” Add that as a question rather than treating an untested answer as a conclusion.</p>
      <p>For a programming lesson, the same structure might be a code screenshot, the reason for a change and the input you still need to test. The timestamp preserves the route back to the explanation.</p>
      <h2>4. Use AI as a separate source of help</h2>
      <p>The sample export also includes a summary and key points. In the product, these tools use the available transcript and require sign-in. A detail shown only on a slide may be absent from the transcript, so retain your visual note and check important explanations against the lesson.</p>
      <p>You can still take notes, capture frames and download a PDF without using AI. <Link href="/guides/ai-and-transcripts">Read what transcript-based AI can and cannot use</Link>.</p>
      <h2>5. Review the finished document</h2>
      <StudyExample/>
      <p>Open the PDF and check that the explanation, source context and images you need are present. Decide what you will try next: explain the slide without looking, check how big the ring pieces are, or revisit the unresolved question.</p>
      <p>Download a copy before relying on the browser timeline for long-term storage: local material is cleared after five days. Uploading the PDF to an account gives the document a library location, but does not sync the editable timeline.</p>
      <h2>Use the workflow for your own lesson</h2>
      <p>Open a YouTube watch page in desktop Chrome and begin with one note and one frame. Keep your own wording and respect the creator’s rights before sharing captured material.</p>
      <RelatedReading items={[
        { href: "/guides/getting-started", title: "Start your first session", excerpt: "Install, capture a moment, add a note and download your PDF." },
        { href: "/blog/youtube-notes-to-pdf", title: "Build a useful PDF from video notes", excerpt: "A practical export workflow, including local downloads versus account uploads." },
      ]}/>
    </div><aside className="reading-aside"><h2>Inspect the result.</h2><p>A three-page PDF from the extension’s export renderer, with illustrative study material.</p><a className="text-link" href="/sample-notes.pdf">Open the sample PDF →</a><Button asChild size="sm" className="mt-3.5"><a href={storeUrl("example")}>Try on your next lesson</a></Button><Link href="/pricing">Compare access and allowances →</Link></aside></div>
  </div><CallToAction/></>;
}
