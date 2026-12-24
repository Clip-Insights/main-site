import Image from "next/image";

export function BrandMark() {
  return <><Image src="/logo-light.svg" width={32} height={32} alt="" className="brand-logo"/><span aria-hidden="true">clip<span className="wordmark-light">insights</span><span className="brand-dot">.</span></span><span className="sr-only">Clip Insights home</span></>;
}
