import type { ReactNode } from "react";
import Link from "next/link";
import { LibraryVisual } from "@/components/library-visual";
import { CaptureVisual, PdfPages } from "@/components/product-visuals";
import { HeroLive } from "@/components/hero/hero-live";
import { Arrow } from "@/components/icons";
import { InstallCta } from "@/components/install-cta";
import { TeamStrip } from "@/components/home/team-strip";
import { StepRail } from "@/components/home/step-rail";
import { AiChatLive } from "@/components/home/ai-chat-live";
import { signupUrl } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import styles from "@/app/landing.module.css";

// Homepage sections, split out so the page (and design-lab variants) can compose them.
// The FAQ uses an Accordion with forceMount so closed answers stay in the HTML, like
// <details>, for search engines. With forceMount Radix stops hiding closed content
// itself; the AccordionItem class hides it instead. Radix renders each question
// inside an <h3>, so the trigger resets the global heading spacing.
// Figures match the plan seed data (backend/plans/migrations/0002_seed_plans.py):
// Guest 10 notes and 10 screenshots per video; Free 100 notes, 40 screenshots, 100 MB storage; Pro $5/month.
// The privacy answer only restates facts from content/pages/privacy.mdx.
const questions: readonly (readonly [string, ReactNode])[] = [
  ["What does the extension access?", <>It runs only on YouTube pages. There it reads the video’s URL, title, playback time and available transcript to power your notes, and it captures a frame only when you take a screenshot. Notes and screenshots are stored in your browser. When you ask the AI, the transcript and your question are sent to our services to answer it. Extension data is not used for advertising. <Link className="underline underline-offset-[3px] hover:text-primary-hover" href="/privacy">Read the privacy page</Link>.</>],
  ["Is Clip Insights free?", "Yes. Notes, screenshots and PDF downloads work without an account. A free account adds AI summaries, chat and 100 MB of PDF storage. Paid plans start at $5/month for more AI usage."],
  ["Can I start without an account?", "Yes. Capture screenshots, write notes, and download PDFs locally without signing in. As a guest you can save 10 notes and 10 screenshots per video. A free account raises that to 100 notes and 40 screenshots per video and adds AI features and PDF uploads."],
  ["Where does Clip Insights work?", "The extension works beside YouTube videos in desktop Chrome. The web app gives your uploaded PDFs a library you can access from another device."],
  ["Does AI work with every video?", "Summaries, key points, and chat require an available transcript and an internet connection. They may use only part of a longer video. AI can make mistakes, so check important details against the original lesson."],
  ["How do I keep my notes?", "Your notes stay in your browser and local material is cleared after five days. Download a PDF to keep your work, or sign in and upload the PDF to your account. Local notes do not automatically sync to the web app."],
  ["Where can I compare plans?", "Visit Pricing to compare current prices and allowances without logging in. Sign in to the web app when you want to manage your plan or view personal usage."],
] as const;

export function Hero() {
  return <section className={`${styles.hero} ${styles.wrap}`} aria-labelledby="hero-title">
      <div className={styles.heroCopy}><h1 id="hero-title">Stop rewatching lectures to find <span>the one slide you need.</span></h1><p className={styles.intro}>For students who learn from YouTube: snap the slide, write your note at the exact timestamp, ask AI about the part you didn’t get, and export it all as one PDF for revision.</p><InstallCta cta="hero" className={styles.heroAction} noteClassName={styles.guestNote} proof/><a className="quiet-link" href="#team">Built by 5 student developers →</a></div>
      <HeroLive/>
    </section>;
}
export function ProblemSection() {
  return <section className={`${styles.problem} ${styles.wrap}`} aria-labelledby="problem-title">
    <h2 id="problem-title">You understood it at minute 12. By exam week, it’s gone.</h2>
    <div>
      <p>Forty-minute lecture. One slide you need. Twenty minutes of scrubbing to find it again, and a folder of screenshots with no idea what they meant.</p>
      <p className={styles.problemAnswer}>Clip Insights keeps your own explanation pinned to the exact frame and timestamp. Not just an AI summary: your notes.</p>
    </div>
  </section>;
}

// Copy and visuals are exported separately so a layout can place them differently.
export function CaptureCopy() {
  return <div className={styles.sectionCopy}><h2 id="capture-title">Keep the frame.<br/>Add your <br className={styles.desktopBreak}/>understanding.</h2><p>A diagram can make an idea click. Save it, then write down what it means to you while the lesson is still fresh.</p><p>Notes and screenshots keep their video timestamps, so the original explanation is easy to find again.</p><Link className="quiet-link" href="/guides/notes-and-pdf-export">See how capture and notes work</Link><div className={styles.facts}><span>Timestamped notes</span><span>Video screenshots</span></div></div>;
}
export function UnderstandCopy() {
  return <div className={styles.sectionCopy}><h2 id="ai-title">The main ideas.<br/>And the question<br/>that comes next.</h2><p>Get an overview from the video’s transcript. Then ask about the part you want to understand better.</p><p>Why does the learning rate matter? What happens if the steps are too large? Keep the explanation next to the lesson as you work it out.</p><Link className="quiet-link" href="/guides/ai-and-transcripts">Explore summaries and video chat</Link><small>AI requires sign-in and an available transcript. Check important details against the video.</small></div>;
}
export function KeepCopy() {
  return <div className={styles.sectionCopy}><h2 id="export-title">Close the tab.<br/>Keep the lesson.</h2><p>Your screenshots, notes, summaries, and key points come together in one PDF. Review it away from YouTube, share it with a study partner, or keep it for your next revision session.</p><a className={styles.download} href="/sample-notes.pdf" download><span className={styles.pdfLabel}>PDF</span><span>Open the finished example<small>Gradient descent · 3 pages</small></span><Arrow/></a><p className={styles.outputNote}>An actual PDF export from the extension.</p><Link className="quiet-link" href="/examples/gradient-descent">Follow the worked study example</Link></div>;
}
export { CaptureVisual, PdfPages as KeepVisual };

export function CaptureSection() {
  return <section className={`${styles.section} ${styles.wrap} ${styles.captureLayout}`} id="capture" aria-labelledby="capture-title"><CaptureVisual/><CaptureCopy/></section>;
}
export function UnderstandSection() {
  return <section className={styles.aiSection} id="understand" aria-labelledby="ai-title"><div className={`${styles.wrap} ${styles.aiLayout}`}><UnderstandCopy/><AiChatLive/></div></section>;
}
export function KeepSection() {
  return <section className={`${styles.section} ${styles.wrap} ${styles.exportLayout}`} id="keep" aria-labelledby="export-title"><KeepCopy/><PdfPages/></section>;
}
// "How it works": the three steps as one chapter, with a sticky rail that marks the step on screen.
export function HowItWorks() {
  return <div className={`${styles.chapter} ${styles.wrap}`} id="how-it-works">
    <StepRail/>
    <div className={styles.steps}><CaptureSection/><UnderstandSection/><KeepSection/></div>
  </div>;
}
export function MidCta() {
  return <section className={`${styles.midCta} ${styles.wrap}`} aria-label="Install Clip Insights">
    <p>Try it on your next lecture.</p>
    <InstallCta cta="mid" noteClassName={styles.guestNote} proof/>
  </section>;
}
export function LibrarySection() {
  return <section className={`${styles.librarySection} ${styles.wrap}`} aria-labelledby="library-title"><LibraryVisual/><div className={styles.sectionCopy}><h2 id="library-title">A library for<br/>what you’ve learned.</h2><p>Sign in to upload your finished PDFs to Clip Insights. Organize them into folders and return to your study documents from the web app.</p><ol className={styles.librarySteps}><li>Export your study PDF.</li><li>Upload it to your account.</li><li>Keep your files organized.</li></ol><p className={styles.signupReason}>Private by default: your notes live in your browser and local material clears after five days. Download a PDF, or upload it to your library to keep it.</p><p>A free account raises the limit from 10 to 100 notes and from 10 to 40 screenshots per video. It also adds AI summaries, chat and 100 MB of PDF storage.</p><Button asChild variant="outline" className={styles.signupButton}><a href={signupUrl("library")}>Sign up free to save your PDFs</a></Button></div></section>;
}
// The FAQ questions and the pricing link.
export function FaqAccordion() {
  return <><Accordion type="multiple">{questions.map(([question,answer])=><AccordionItem key={question} value={question} className="border-b py-5 [&>[data-slot=accordion-content][data-state=closed]]:hidden">
        <AccordionTrigger className="min-h-8 max-[600px]:min-h-11 items-center border-0 leading-[1.65] tracking-normal gap-4 rounded-none py-0 text-base font-semibold hover:no-underline focus-visible:border-transparent focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-offset-[5px] focus-visible:outline-ring focus-visible:ring-0 max-[600px]:text-[15px] **:data-[slot=accordion-trigger-icon]:hidden">{question}<span aria-hidden="true" className="text-2xl/[1.65] font-normal text-primary-hover transition-transform group-aria-expanded/accordion-trigger:rotate-45">+</span></AccordionTrigger>
        <AccordionContent forceMount className="pt-4 pb-0 text-[15px] leading-[1.8] text-muted-foreground max-[600px]:text-sm"><p>{answer}</p></AccordionContent>
      </AccordionItem>)}</Accordion><Link className={`quiet-link ${styles.planLink}`} href="/pricing">Compare prices and allowances</Link></>;
}
export function FaqSection() {
  return <section className={`${styles.faqSection} ${styles.wrap}`} id="faq" aria-labelledby="faq-title"><div><h2 id="faq-title">Before your<br/>next video.</h2><Link className="quiet-link" href="/guides">Visit the guides</Link></div><div><FaqAccordion/></div></section>;
}
// The team strip sits between the FAQ and the closing CTA: the FAQ's privacy answer
// raises the trust question, and the people behind the product answer it just before the ask.
export function TeamSection() {
  return <TeamStrip/>;
}
export function ClosingSection() {
  return <section className={`${styles.closing} ${styles.wrap}`} aria-labelledby="closing-title"><div><h2 id="closing-title">Keep the part<br/>that clicks.</h2><p>A useful frame. A clearer idea. Notes you can return to.</p></div><InstallCta cta="closing" noteClassName={styles.guestNote} proof caveat/></section>;
}
