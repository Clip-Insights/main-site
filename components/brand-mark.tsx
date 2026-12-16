import Image from "next/image";

// Used inside the home links in the header and footer. Screen readers hear
// "Clip Insights home" from the sr-only text instead of an aria-label, because an
// aria-label that differs from the visible "clipinsights." trips up voice control.
export function BrandMark() {
  return <><Image src="/logo-light.svg" width={32} height={32} alt="" className="brand-logo"/><span aria-hidden="true">clip<span className="wordmark-light">insights</span><span className="brand-dot">.</span></span><span className="sr-only">Clip Insights home</span></>;
}
