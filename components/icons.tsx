import type { SVGProps } from "react";
export function Arrow(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" {...props}><path d="M5 12h14m-6-6 6 6-6 6" /></svg>;
}
export function ChromeIcon(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" {...props}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.8"/><path d="M12 8.2h8M8.7 14 4.5 6.8M14 15.3l-4.3 7"/></svg>;
}
export function CaptureIcon(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" {...props}><path d="M8 5H5v3m11-3h3v3M5 16v3h3m8 0h3v-3"/><rect x="8" y="8" width="8" height="8" rx="2"/></svg>;
}
export function Check(props: SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}><path d="m5 12 4 4L19 6"/></svg>;
}

export function ChromeLogo() {
  return <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="12" fill="white"/>
    <path fill="#ea4335" d="M21.35 6.6H12a5.4 5.4 0 0 0-4.68 8.1l-4.67-8.1a10.8 10.8 0 0 1 18.7 0Z"/>
    <path fill="#fbbc04" d="M21.35 6.6A10.8 10.8 0 0 1 12 22.8l4.68-8.1A5.4 5.4 0 0 0 12 6.6Z"/>
    <path fill="#34a853" d="M12 22.8A10.8 10.8 0 0 1 2.65 6.6l4.67 8.1a5.4 5.4 0 0 0 9.36 0Z"/>
    <circle cx="12" cy="12" r="4.15" fill="#4285f4"/>
  </svg>;
}
