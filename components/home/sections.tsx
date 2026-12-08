import Image from "next/image";
import Link from "next/link";
import { LibraryVisual } from "@/components/library-visual";
import { ProductDemo } from "@/components/product-demo";
import { CaptureVisual, PdfPages } from "@/components/product-visuals";
import { HeroLive } from "@/components/hero/hero-live";
import { Arrow, ChromeIcon } from "@/components/icons";
import { APP_URL, STORE_URL } from "@/lib/site";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import styles from "@/app/landing.module.css";

// Homepage sections, split out so the page (and design-lab variants) can compose them.
// The FAQ uses an Accordion with forceMount so closed answers stay in the HTML, like
// <details>, for search engines. With forceMount Radix stops hiding closed content
// itself; the AccordionItem class hides it instead. Radix renders each question
// inside an <h3>, so the trigger resets the global heading spacing.
const questions = [
  ["Can I start without an account?", "Yes. Capture screenshots, write notes, and download PDFs locally without signing in, within guest limits. Sign in for AI features and PDF uploads. Your account’s usage and storage allowances apply."],
  ["Where does Clip Insights work?", "The extension works beside YouTube videos in desktop Chrome. The web app gives your uploaded PDFs a library you can access from another device."],
  ["Does AI work with every video?", "Summaries, key points, and chat require an available transcript and an internet connection. They may use only part of a longer video. AI can make mistakes, so check important details against the original lesson."],
  ["How do I keep my notes?", "Local study material is cleared after five days and is not automatically backed up. Download a PDF to keep your work, or sign in and upload the PDF to your account. Local notes do not automatically sync to the web app."],
  ["Where can I compare plans?", "Visit Pricing to compare current prices and allowances without logging in. Sign in to the web app when you want to manage your plan or view personal usage."],
] as const;
export function InstallLink() { return <Button asChild><a href={STORE_URL}><ChromeIcon/>Add to Chrome<Arrow/></a></Button>; }

export function Hero() {
  return <section className={`${styles.hero} ${styles.wrap}`} aria-labelledby="hero-title">
      <div className={styles.heroCopy}><h1 id="hero-title">Stop rewatching lectures to find <span>the one slide you need.</span></h1><p className={styles.intro}>For students who learn from YouTube: snap the slide, write your note at the exact timestamp, ask AI about the part you didn’t get, and export it all as one PDF for revision.</p><div className={styles.heroAction}><InstallLink/></div><p className={styles.guestNote}>Start with notes, screenshots, and PDF export.<br/>No account required, within guest limits.</p><Link className="text-link" href="/youtube-notes">Explore YouTube note-taking <Arrow/></Link></div>
      <HeroLive/>
    </section>;
}
export function WorkflowNav() {
  return <nav className={`${styles.workflow} ${styles.wrap}`} aria-label="Explore your study workflow"><a href="#capture"><span>01</span>Capture the moment</a><span aria-hidden="true">→</span><a href="#understand"><span>02</span>Understand the idea</a><span aria-hidden="true">→</span><a href="#keep"><span>03</span>Keep what you learned</a></nav>;
}

// Copy and visuals are exported separately so a layout can place them differently.
export function CaptureCopy() {
  return <div className={styles.sectionCopy}><h2 id="capture-title">Keep the frame.<br/>Add your <br className={styles.desktopBreak}/>understanding.</h2><p>A diagram can make an idea click. Save it, then write down what it means to you while the lesson is still fresh.</p><p>Notes and screenshots keep their video timestamps, so the original explanation is easy to find again.</p><Link className="text-link" href="/guides/notes-and-pdf-export">See how capture and notes work <Arrow/></Link><div className={styles.facts}><span>Timestamped notes</span><span>Video screenshots</span></div></div>;
}
export function UnderstandCopy() {
  return <div className={styles.sectionCopy}><h2 id="ai-title">The main ideas.<br/>And the question<br/>that comes next.</h2><p>Get an overview from the video’s transcript. Then ask about the part you want to understand better.</p><p>Why does the learning rate matter? What happens if the steps are too large? Keep the explanation next to the lesson as you work it out.</p><Link className="text-link" href="/guides/ai-and-transcripts">Explore summaries and video chat <Arrow/></Link><small>AI requires sign-in and an available transcript. Check important details against the video.</small></div>;
}
export function UnderstandVisual() {
  return <figure className={styles.aiVisual}><Image className={styles.summaryImage} src="/product/summary.png" width={720} height={900} sizes="(max-width: 600px) 60vw, 300px" alt="Summary of how gradient descent works and how to choose a step size"/><Image className={styles.chatImage} src="/product/chat.png" width={720} height={900} sizes="(max-width: 600px) 80vw, 360px" alt="Clip Bot explains why a large learning rate can overshoot the minimum"/><figcaption>Current interface · illustrative summary and conversation</figcaption></figure>;
}
export function KeepCopy() {
  return <div className={styles.sectionCopy}><h2 id="export-title">Close the tab.<br/>Keep the lesson.</h2><p>Your screenshots, notes, summaries, and key points come together in one PDF. Review it away from YouTube, share it with a study partner, or keep it for your next revision session.</p><a className={styles.download} href="/sample-notes.pdf" download><span className={styles.pdfLabel}>PDF</span><span>Open the finished example<small>Gradient descent · 3 pages</small></span><Arrow/></a><p className={styles.outputNote}>An actual PDF export from the extension.</p><Link className="text-link" href="/examples/gradient-descent">Follow the worked study example <Arrow/></Link></div>;
}
export { CaptureVisual, PdfPages as KeepVisual };

export function CaptureSection() {
  return <section className={`${styles.section} ${styles.wrap} ${styles.captureLayout}`} id="capture" aria-labelledby="capture-title"><CaptureVisual/><CaptureCopy/></section>;
}
export function UnderstandSection() {
  return <section className={styles.aiSection} id="understand" aria-labelledby="ai-title"><div className={`${styles.wrap} ${styles.aiLayout}`}><UnderstandCopy/><UnderstandVisual/></div></section>;
}
export function KeepSection() {
  return <section className={`${styles.section} ${styles.wrap} ${styles.exportLayout}`} id="keep" aria-labelledby="export-title"><KeepCopy/><PdfPages/></section>;
}
export function LibrarySection() {
  return <section className={`${styles.librarySection} ${styles.wrap}`} aria-labelledby="library-title"><LibraryVisual/><div className={styles.sectionCopy}><h2 id="library-title">A library for<br/>what you’ve learned.</h2><p>Sign in to upload your finished PDFs to Clip Insights. Organize them into folders and return to your study documents from the web app.</p><ol className={styles.librarySteps}><li>Export your study PDF.</li><li>Upload it to your account.</li><li>Keep your files organized.</li></ol><a className="text-link" href={APP_URL}>Open your library <Arrow/></a><small>PDF uploads require an account. Local notes do not automatically sync.</small></div></section>;
}
export function WalkthroughSection({ id = "how-it-works", className }: { id?: string; className?: string }) {
  return <section className={className ?? `${styles.section} ${styles.wrap}`} id={id} aria-labelledby="walkthrough-title"><div className={styles.walkthroughHeading}><div><h2 id="walkthrough-title">One video.<br/>Something worth keeping.</h2></div><p>Explore the steps of a study session, from the first useful frame to your finished notes.</p></div><ProductDemo/></section>;
}
export function FaqSection() {
  return <section className={`${styles.faqSection} ${styles.wrap}`} aria-labelledby="faq-title"><div><h2 id="faq-title">Before your<br/>next video.</h2><Link className="text-link" href="/guides">Visit the guides <Arrow/></Link></div><div><Accordion type="multiple">{questions.map(([question,answer])=><AccordionItem key={question} value={question} className="border-b py-5 [&>[data-slot=accordion-content][data-state=closed]]:hidden">
        <AccordionTrigger className="min-h-8 items-center border-0 leading-[1.65] tracking-normal gap-4 rounded-none py-0 text-sm font-semibold hover:no-underline focus-visible:border-transparent focus-visible:outline-3 focus-visible:outline-offset-[5px] focus-visible:outline-ring focus-visible:ring-0 max-[600px]:text-[13px] **:data-[slot=accordion-trigger-icon]:hidden">{question}<span aria-hidden="true" className="text-2xl/[1.65] font-normal text-primary-hover transition-transform group-aria-expanded/accordion-trigger:rotate-45">+</span></AccordionTrigger>
        <AccordionContent forceMount className="pt-4 pb-0 text-[13px] leading-[1.9] text-muted-foreground"><p>{answer}</p></AccordionContent>
      </AccordionItem>)}</Accordion><Link className={styles.planLink} href="/pricing">Compare prices and allowances <Arrow/></Link></div></section>;
}
export function ClosingSection() {
  return <section className={`${styles.closing} ${styles.wrap}`} aria-labelledby="closing-title"><div><h2 id="closing-title">Keep the part<br/>that clicks.</h2><p>A useful frame. A clearer idea. Notes you can return to.</p></div><div><InstallLink/><p className={styles.guestNote}>For YouTube on desktop Chrome.</p></div></section>;
}
