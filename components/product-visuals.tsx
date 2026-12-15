import Image from "next/image";
import { SampleNote } from "@/components/hero/ext-panel";
import { panelTime, Slide } from "@/components/hero/lesson";
import styles from "./product-visuals.module.css";

export function CaptureVisual() {
  return <figure className={styles.captureVisual}>
    <div className={styles.savedFrame}><div className={styles.frameLabel}><span>CAPTURED FROM YOUR VIDEO</span><span>{panelTime(31)}</span></div><Slide seconds={31} thumbnail/></div>
    <div className={styles.noteDetail}><span>IN YOUR OWN WORDS</span><SampleNote/></div>
    <figcaption>A useful frame. Your explanation. The moment they clicked.</figcaption>
  </figure>;
}

export function PdfPages() {
  return <figure className={styles.pdfViewer}>
    <div className={styles.pdfToolbar} aria-hidden="true"><span>Saturn · study notes.pdf</span><span>1 / 3</span></div>
    <div className={styles.pdfPaper}><Image src="/product/study-export.png" width={990} height={1400} sizes="(max-width: 600px) 75vw, 420px" alt="First page of the exported PDF, with a Saturn summary, key points and a captured slide"/></div>
    <figcaption>One lesson. Your notes, together.</figcaption>
  </figure>;
}
