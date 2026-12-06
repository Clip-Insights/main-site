import Image from "next/image";
import Link from "next/link";
import { StructuredData } from "@/components/structured-data";
import { RelatedReading } from "@/components/related-reading";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { STORE_URL } from "@/lib/site";
import styles from "./youtube-notes.module.css";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/notice";

export const metadata = pageMetadata("YouTube notes for Chrome: screenshots & PDFs", "Take timestamped YouTube notes, capture diagrams and export a study PDF with Clip Insights for Chrome. Try local notes without an account.", "/youtube-notes");

const workflows = [
  { title: "Lecture notes", text: "Keep a definition, the diagram that explains it and the question you still need to answer. Use the timestamp to revisit the original explanation.", href: "/blog/youtube-lecture-notes", label: "How to take notes from YouTube lectures" },
  { title: "Programming tutorials", text: "Capture the important code change and explain why it was made. Finish with a small task you can try in your own project.", href: "/blog/learn-from-programming-tutorials", label: "A programming tutorial note-taking workflow" },
  { title: "Revision material", text: "Review your notes and screenshots, then export a PDF. Keep the document with your coursework so it is useful after the browser tab closes.", href: "/blog/youtube-notes-to-pdf", label: "Export YouTube notes and screenshots to PDF" },
];

export default function YouTubeNotesPage() {
  return <div className="content-page">
    <StructuredData data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "YouTube notes", path: "/youtube-notes" }])}/>
    <header className={styles.hero}>
      <div><p className="eyebrow">YOUTUBE NOTE-TAKING FOR CHROME</p><h1>Take notes beside<br/>the lesson.</h1><p className={styles.intro}>Save the useful frame, add your explanation and keep its timestamp. Clip Insights turns a YouTube study session into notes you can download as a PDF.</p><Button asChild className="mt-6"><a href={STORE_URL}>Add to Chrome <span aria-hidden="true">→</span></a></Button><p className={styles.small}>For YouTube watch pages on desktop Chrome. Local notes, screenshots and PDF downloads work without an account, within guest limits.</p><Link className="text-link" href="/examples/gradient-descent">See a finished study-notes example →</Link></div>
      <figure className={styles.preview}><Image src="/product/extension.png" width={720} height={900} sizes="(max-width: 760px) 85vw, 380px" priority alt="Clip Insights study panel with a timestamped note and a captured gradient descent diagram"/><figcaption>Current interface with illustrative study content.</figcaption></figure>
    </header>
    <section className={styles.section} aria-labelledby="workflow-heading"><p className="eyebrow">FROM WATCHING TO WORKING NOTES</p><h2 id="workflow-heading">A place for the explanation<br/>and your own thinking.</h2><ol className={styles.steps}>
      <li><span>01</span><div><h3>Keep a timestamped note.</h3><p>Write in the panel while watching. Your note stays associated with the playback time so you can return to the relevant part of the video.</p></div></li>
      <li><span>02</span><div><h3>Capture a useful visual.</h3><p>Select Snapshot for a diagram, slide or code example. Add a separate note explaining why you kept it. A screenshot records the frame; your words record the reasoning.</p></div></li>
      <li><span>03</span><div><h3>Download something you can revisit.</h3><p>Select Download to create your PDF. Open the file and check its contents. Signed-in users can also upload the PDF to their web library.</p></div></li>
    </ol><Link className="text-link" href="/guides/getting-started">Follow the first-session instructions →</Link></section>
    <section className={styles.section} aria-labelledby="study-heading"><h2 id="study-heading">Use it for the lesson<br/>in front of you.</h2><div className={styles.workflows}>{workflows.map(item => <article key={item.href}><h3>{item.title}</h3><p>{item.text}</p><Link className="text-link" href={item.href}>{item.label} →</Link></article>)}</div></section>
    <section className={styles.section} aria-labelledby="access-heading"><h2 id="access-heading">Start locally. Add AI when it helps.</h2><div className={styles.access}><div><h3>Without an account</h3><p>Try timestamped notes, video screenshots and PDF downloads. <Link href="/pricing">Compare current guest and account limits</Link> before choosing a plan.</p></div><div><h3>With an account</h3><p>Use transcript-based summaries, key points and video chat within your allowance. Upload finished PDFs to your library. AI requires a usable transcript and can miss information shown only in the video’s visuals.</p></div></div><Notice><p>Your editable timeline stays in this browser and is cleared after five days. Download a PDF to keep your work. Uploading the PDF does not automatically sync editable notes between devices.</p></Notice></section>
    <section className={styles.section} aria-labelledby="questions-heading"><h2 id="questions-heading">Before you start.</h2><div className={styles.access}><div><h3>Does it work on my phone?</h3><p>The extension is for desktop Chrome. You can access uploaded PDFs through the web app on another device; that does not install the study panel in a mobile YouTube app.</p></div><div><h3>Do I need a transcript to take notes?</h3><p>Your own notes, screenshots and PDF downloads do not depend on a transcript. The transcript is needed for the AI tools. You can keep studying manually when captions are unavailable.</p></div></div></section>
    <section className={styles.section} aria-labelledby="next-heading"><h2 id="next-heading">Choose your next step.</h2><RelatedReading items={[
      { href: "/examples/gradient-descent", title: "Inspect a complete study example", excerpt: "Follow a captured diagram into a timestamped explanation and a three-page PDF." },
      { href: "/guides/notes-and-pdf-export", title: "Learn the capture and export controls", excerpt: "Notes, screenshots, local downloads and optional PDF uploads." },
      { href: "/pricing", title: "Compare prices and allowances", excerpt: "Guest access and account plans, visible without logging in." },
    ]}/></section>
  </div>;
}
