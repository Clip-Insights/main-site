import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Camera, Download, FileText, Plus, Sparkles, Star } from "lucide-react";
import { HeroLive } from "@/components/hero/hero-live";
import { timestamp } from "@/components/hero/lesson";
import { NOTE_SECONDS } from "@/components/hero/saturn-chat";
import { ChromeLogo } from "@/components/icons";
import { SendLinkButton } from "@/components/send-link-button";
import { signupUrl, storeUrl } from "@/lib/site";
import { CHROME_STORE_PROOF } from "@/lib/site.config";
import { Bulb, Plane, Underline } from "./sketches";
import s from "@/app/landing.module.css";

function Stars({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 80 76" fill="var(--starlight)" stroke="var(--foreground)" strokeWidth="3" strokeLinejoin="round">
    <path d="M26 15c2 19 5 23 22 26-17 2-20 6-22 26-3-20-6-23-23-26 17-3 20-7 23-26Z"/>
    <path d="M58 3q1 14 14 16-13 2-14 16-3-14-14-16Q56 17 58 3Z" fill="var(--card)"/>
  </svg>;
}

function Burst({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 55 50" stroke="currentColor" fill="none" strokeWidth="5.5" strokeLinecap="round">
    <path d="M8 28 46 19M18 5l15 39M42 7 11 42M5 13l42 23"/>
  </svg>;
}

function Sketches() {
  return <div className={s.sketches} aria-hidden="true">
    <Plane className={s.plane}/>
    <Bulb className={s.bulb}/>
    <Stars className={s.stars}/>
    <Burst className={s.burst}/>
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

function Proof() {
  const { rating, ratingCount } = CHROME_STORE_PROOF;
  return <div className={s.proof}>
    <div className="install-desktop">
      {ratingCount > 0 && <>
        <a href={storeUrl("hero")}>
          <span aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <Star key={i}/>)}</span>
          <b>{rating.toFixed(1)}</b><span className="sr-only"> out of 5</span> on Chrome Web Store
        </a>
        <i aria-hidden="true"/>
      </>}
      No sign-up needed for notes
    </div>
    <div className="install-mobile">
      Install the extension on desktop Chrome. <SendLinkButton variant="outline" label="Send install link" className={s.sendLink}/>
    </div>
  </div>;
}

// Two columns from 1024px: the pitch on the left, the live demo on the right. Below that they
// stack. The sketches sit in each column's margins, so they move with the content they frame.
export function Hero() {
  return <section className={s.hero} aria-labelledby="hero-title">
    <div className={s.heroGrid}>
      <div className={s.heroCopy}>
        <div className={s.heroSketches} aria-hidden="true">
          <Plane className={s.plane}/>
          <Stars className={s.stars}/>
        </div>
        <h1 id="hero-title">Turn YouTube videos into <em>study notes.<Underline/></em></h1>
        <p className={s.intro}>Take timestamped notes, capture screenshots, and ask AI questions as you watch. Export it all as one PDF.</p>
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
    <h2 id="how-title">From play to <em>PDF.</em></h2>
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
        <Link href="/guides/ai-and-transcripts">How video chat works <ArrowRight/></Link>
      </li>
      <li id="keep">
        <div className={s.art} aria-hidden="true">
          <div className={s.file}><FileText/><div>Saturn<small>Study notes.pdf</small></div><Download/></div>
        </div>
        <h3>Save your study notes</h3>
        <p>Download a PDF with your notes, screenshots, summary, and key points. It’s ready to read offline or share with a classmate.</p>
        <Link href="/guides/notes-and-pdf-export">See how to export <ArrowRight/></Link>
      </li>
    </ol>
  </section>;
}

export function LibrarySection() {
  return <section className={s.example} aria-labelledby="example-title">
    <div className={s.wrap}>
      <div className={s.paperStack}>
        <Image src="/product/sample-export-page-2.png" width={1191} height={1684} alt="" sizes="(max-width: 760px) 65vw, 400px"/>
        <Image src="/product/study-export.png" width={990} height={1400} sizes="(max-width: 760px) 65vw, 400px" alt="First page of an exported PDF with a summary, key points, and a slide from a Saturn lesson"/>
      </div>
      <div>
        <p className={s.label}>Sample study notes</p>
        <h2 id="example-title">What you’ll <em>take away.</em></h2>
        <p>See how a lesson on Saturn becomes a set of study notes. The slide, your explanation, and the timestamp all stay together.</p>
        <a href="/sample-notes.pdf" target="_blank" rel="noreferrer" className={s.pdfLink}><FileText/>Open sample PDF <ArrowUpRight/></a>
        <div className={s.library}>
          <h3>Want your notes on another device?</h3>
          <p>Upload finished PDFs to your web library and organize them by subject. Local notes clear after five days, so export anything you want to keep.</p>
          <a href={signupUrl("library")}>Create a free account <ArrowRight/></a>
        </div>
      </div>
    </div>
  </section>;
}

const questions: [string, ReactNode][] = [
  ["Can I use Clip Insights for free?", <>Yes. You can take notes, capture screenshots, and download PDFs as a guest. A free account adds AI tools and space to store PDFs. <Link href="/pricing">Compare plans and limits</Link>.</>],
  ["Where does the extension work?", <>Install the extension in Chrome on a computer and open a YouTube video. You’ll find the study panel beside the player. You can read uploaded PDFs on other devices using the web app.</>],
  ["Can I take notes without signing in?", "Yes. Your notes and screenshots stay in this browser. Guest mode includes timestamped notes, screenshots, and PDF downloads, with per-video limits."],
  ["What happens to my notes after five days?", "The extension clears local study material after five days. Download your PDF before then to keep it. You can also sign in and upload the PDF to your web library. Uploads are manual."],
  ["Does AI work with every video?", "Summaries, key points, and chat need a transcript, an internet connection, sign-in, and remaining usage on your plan. Long videos may be covered only in part. Check important details against the original video."],
  ["What can Clip Insights access?", <>On YouTube, the extension reads the video’s URL, title, playback time, and available transcript. It captures a frame when you request a screenshot. Using AI sends the transcript and any question you ask to our services. <Link href="/privacy">Read the privacy policy</Link>.</>],
];

export function FaqSection() {
  return <section id="faq" className={`${s.faq} ${s.wrap}`} aria-labelledby="faq-title">
    <div>
      <p className={s.label}>FAQ</p>
      <h2 id="faq-title">Questions <em>answered.</em></h2>
      <Link href="/guides">Browse all guides <ArrowRight/></Link>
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
    <div className="install-mobile"><SendLinkButton variant="outline" className={s.sendLink}/></div>
  </section>;
}
