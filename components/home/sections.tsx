import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Camera, Check, Download, FileText, Laptop, Plus, ShieldCheck, Sparkles, Star } from "lucide-react";
import { HeroLive } from "@/components/hero/hero-live";
import { timestamp } from "@/components/hero/lesson";
import { NOTE_SECONDS } from "@/components/hero/saturn-chat";
import { ChromeLogo } from "@/components/icons";
import { ProofLine } from "@/components/install-cta";
import { SendLinkButton } from "@/components/send-link-button";
import { signupUrl, storeUrl } from "@/lib/site";
import { CHROME_STORE_PROOF } from "@/lib/site.config";
import { Bulb, Burst, Plane, Stars, Underline } from "./sketches";
import s from "@/app/landing.module.css";

function Sketches() {
  return <div className={s.sketches} aria-hidden="true">
    <Plane className={s.plane}/>
    <Bulb className={s.bulb}/>
  </div>;
}

function Install({ cta }: { cta: "hero" | "closing" }) {
  return <>
    <div className="install-desktop">
      <a className={s.install} href={storeUrl(cta)}>
        <ChromeLogo/>Add to Chrome<span> — It’s free</span>
      </a>
    </div>
    <div className="install-mobile">
      <a className={s.install} href={signupUrl(cta === "hero" ? "mobile-hero" : "mobile")}>
        Sign up free<ArrowRight/>
      </a>
    </div>
  </>;
}

// Phones can't install the extension, so their first step is a free account. Right under it, a
// second button sends the install link to a computer, the route that needs no account; then two
// short icon lines on what the account adds and what needs none, and the store rating.
function MobileNextSteps({ cta }: { cta: "hero" | "closing" }) {
  return <div className={`install-mobile ${s.nextSteps}`}>
    <SendLinkButton variant="outline" className={s.linkButton}/>
    <ul className={s.nextList}>
      <li><Sparkles aria-hidden="true"/>An account adds AI and a PDF library.</li>
      <li><Laptop aria-hidden="true"/>Notes on a computer need no account.</li>
    </ul>
    <ProofLine className={s.mobileRating} cta={cta} signupNote={false}/>
  </div>;
}

function Proof() {
  const { rating } = CHROME_STORE_PROOF;
  // Widened from the literal type so the singular form stays correct if the count changes.
  const ratingCount: number = CHROME_STORE_PROOF.ratingCount;
  return <div className={s.proof}>
    <div className="install-desktop">
      <div className={s.trust}>
        {ratingCount > 0 && <>
          <a href={storeUrl("hero")}>
            <span aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <Star key={i}/>)}</span>
            <b>{rating.toFixed(1)}</b><span className="sr-only"> out of 5,</span><span aria-hidden="true">·&nbsp;</span>{ratingCount} {ratingCount === 1 ? "review" : "reviews"} on Chrome Web Store
          </a>
        </>}
      </div>
      {/* What Chrome's install dialog will ask about: where the extension runs. */}
      <div className={s.trustNotes}>
        <span><Check aria-hidden="true"/>No sign-up needed for notes</span>
        <span><ShieldCheck aria-hidden="true"/>Runs only on YouTube<span aria-hidden="true">&nbsp;·&nbsp;</span><Link href="/privacy">Privacy</Link></span>
      </div>
    </div>
    <MobileNextSteps cta="hero"/>
  </div>;
}

// Two columns from 1024px: the pitch on the left, the live demo on the right. Below that they
// stack. From 1200px the sketches sit in the page margins beside each column, so they frame
// the content without touching it; below that only the plane shows, and only on wide layouts.
export function Hero() {
  return <section className={s.hero} aria-labelledby="hero-title">
    <div className={s.heroGrid}>
      <div className={s.heroCopy}>
        <div className={s.heroSketches} aria-hidden="true">
          <Plane className={s.plane}/>
          <Stars className={s.stars}/>
        </div>
        <p className={s.eyebrow}>Free Chrome extension for YouTube</p>
        <h1 id="hero-title">Turn YouTube videos into <em>study notes.<Underline/></em></h1>
        <p className={s.intro}>Take timestamped notes, capture screenshots, and ask AI questions. Save your notes, screenshots and summary as a PDF.</p>
        <div className={s.heroCta}><Install cta="hero"/></div>
        <Proof/>
      </div>
      <div className={s.heroDemo}>
        <div className={s.heroSketches} aria-hidden="true">
          <Bulb className={s.bulb}/>
          <Burst className={s.burst}/>
        </div>
        <HeroLive/>
      </div>
    </div>
  </section>;
}

export function HowItWorks() {
  return <section id="how-it-works" className={`${s.how} ${s.wrap}`} aria-labelledby="how-title">
    <p className={s.label}>How it works</p>
    <h2 id="how-title">From play to <mark className={s.highlight}>PDF.</mark></h2>
    <ol className={s.steps}>
      <li id="capture">
        <div className={s.art} aria-hidden="true">
          <div className={s.notePaper}><span><Camera/>{timestamp(NOTE_SECONDS)}</span>Saturn’s rings are made of <mark>ice and rock.</mark></div>
        </div>
        <h3>Capture the moment</h3>
        <p>Open Clip Insights beside a YouTube video. Save a frame or write a note, then click its timestamp to jump back.</p>
        <Link href="/guides/getting-started">Getting started <ArrowRight/></Link>
      </li>
      <li id="understand">
        <div className={s.art} aria-hidden="true">
          <div className={s.bubbles}>
            <span>Are the rings solid?</span>
            <span><Sparkles/>Up close, you’d see billions of separate pieces.</span>
          </div>
        </div>
        <h3>Ask about the video</h3>
        <p>Get a summary, pull out key points, or ask a follow-up question. AI uses the video transcript and requires sign-in.</p>
        <Link href="/guides/ai-and-transcripts">How chat works <ArrowRight/></Link>
      </li>
      <li id="keep">
        <div className={s.art} aria-hidden="true">
          <div className={s.file}><FileText/><div>Saturn<small>Study notes.pdf</small></div><Download/></div>
        </div>
        <h3>Save your study notes</h3>
        <p>Download a PDF of your notes, screenshots, summary and key points. The extension clears notes after five days, so save the PDF.</p>
        <Link href="/guides/notes-and-pdf-export">Export guide <ArrowRight/></Link>
      </li>
    </ol>
  </section>;
}

export function LibrarySection() {
  return <section className={s.example} aria-labelledby="example-title">
    <div className={s.wrap}>
      <div className={s.paperStack}>
        <Image src="/product/sample-export-page-2.png" width={1191} height={1684} alt="" sizes="(max-width: 760px) 75vw, 560px"/>
        <Image src="/product/study-export.png" width={990} height={1400} sizes="(max-width: 760px) 75vw, 560px" alt="First page of an exported PDF with a summary, key points, and a slide from a Saturn lesson"/>
      </div>
      <div>
        <p className={s.label}>Sample study notes</p>
        <h2 id="example-title">What you’ll take away.</h2>
        <p>See how a lesson on Saturn becomes a set of study notes. The slide, your explanation, and the timestamp all stay together.</p>
        <a href="/sample-notes.pdf" target="_blank" rel="noreferrer" className={s.pdfLink}><FileText/>Open sample PDF <ArrowUpRight/></a>
        <div className={s.library}>
          <p><b>Notes on another device?</b> Upload finished PDFs to your web library and sort them by subject.</p>
          <a href={signupUrl("library")}>Sign up free <ArrowRight/></a>
        </div>
      </div>
    </div>
  </section>;
}

const questions: [string, ReactNode][] = [
  ["Can I use Clip Insights for free?", <>Yes. You can take notes, capture screenshots, and download PDFs as a guest. A free account adds AI tools and space to store PDFs. <Link href="/pricing">Compare plans and limits</Link>.</>],
  ["Which browsers does it work in?", <>Clip Insights is made for Chrome on a computer: install it, open a YouTube video, and you’ll find the study panel beside the player. Edge, Brave and other Chromium browsers can usually add extensions from the Chrome Web Store too. Safari, Firefox and phone browsers can’t run it. You can read uploaded PDFs on any device in the web app.</>],
  ["Can I take notes without signing in?", "Yes. Your notes and screenshots stay in this browser. Guest mode includes timestamped notes, screenshots, and PDF downloads, with per-video limits."],
  ["What happens to my notes after five days?", "The extension clears local study material after five days. Download your PDF before then to keep it. You can also sign in and upload the PDF to your web library. Uploads are manual."],
  ["Does AI work with every video?", "Summaries, key points, and chat need a transcript, an internet connection, sign-in, and remaining usage on your plan. Long videos may be covered only in part. Check important details against the original video."],
  ["What can Clip Insights access?", <>On YouTube, the extension reads the video’s URL, title, playback time, and available transcript. It captures a frame when you request a screenshot. Using AI sends the transcript and any question you ask to our services. <Link href="/privacy">Read the privacy policy</Link>.</>],
];

export function FaqSection() {
  return <section id="faq" className={`${s.faq} ${s.wrap}`} aria-labelledby="faq-title">
    <div>
      <p className={s.label}>FAQ</p>
      <h2 id="faq-title">Questions answered.</h2>
      <Link href="/guides">All guides <ArrowRight/></Link>
    </div>
    <div>{questions.map(([question, answer]) => <details key={question}>
      <summary>{question}<Plus aria-hidden="true"/></summary>
      <p>{answer}</p>
    </details>)}</div>
  </section>;
}

export function ClosingSection() {
  return <section className={s.closing} aria-labelledby="closing-title">
    <Sketches/>
    <h2 id="closing-title">Keep the part that <em>clicks.<Underline/></em></h2>
    <p>Try Clip Insights on your next YouTube video.</p>
    <Install cta="closing"/>
    <p className={`install-desktop ${s.afterInstall}`}>Then open any YouTube video and find the study panel beside the player. <Link href="/guides/getting-started">Getting started</Link></p>
    <MobileNextSteps cta="closing"/>
  </section>;
}
