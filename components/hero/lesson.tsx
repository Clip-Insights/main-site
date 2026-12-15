import Image from "next/image";
import s from "./hero-live.module.css";

export const DURATION = 60;
export const LESSON = [
  { start: 0, title: "Saturn", caption: "The ringed planet" },
  { start: 10, title: "Planet six", caption: "Sixth from the Sun, second in size after Jupiter." },
  { start: 20, title: "A gas giant", caption: "Mostly hydrogen and helium, just like the Sun." },
  { start: 30, title: "The rings", caption: "Billions of pieces of ice and rock orbit Saturn." },
  { start: 40, title: "Short days", caption: "One spin takes about 10.7 Earth hours." },
  { start: 50, title: "Long years", caption: "One trip around the Sun takes 29.4 Earth years." },
];

export function timestamp(seconds: number) {
  return `0${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

// How the extension's panel and PDF print a timestamp (chrome-extension/src/core/time.ts):
// seconds alone under a minute, then MM:SS.
export function panelTime(seconds: number) {
  const m = Math.floor(seconds / 60), sec = String(seconds % 60).padStart(2, "0");
  return m ? `${String(m).padStart(2, "0")}:${sec}` : sec;
}

// A snapshot uses the same slide as the player, without the playback controls. Every copy
// shares one `sizes`, so the player, the flying frame and the thumbnail load the same file.
export function Slide({ seconds, thumbnail = false }: { seconds: number; thumbnail?: boolean }) {
  const slide = LESSON.findLast(item => item.start <= seconds) ?? LESSON[0];
  return <div className={s.slide}>
    <Image src="/product/saturn.webp" width={1672} height={941} alt=""
      sizes="(max-width: 760px) 92vw, 768px" loading="eager" fetchPriority={thumbnail ? "auto" : "high"}/>
    <div key={slide.start} className={slide.start === 0 ? s.titleSlide : s.factSlide}>
      <span>The Solar System</span>
      <strong>{slide.title}</strong>
      <span>{slide.caption}</span>
    </div>
  </div>;
}
