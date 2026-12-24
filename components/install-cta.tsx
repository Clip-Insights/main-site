import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { CHROME_STORE_PROOF } from "@/lib/site.config";
import { signupUrl, storeUrl, type StoreCta } from "@/lib/site";
import { Arrow, ChromeLogo } from "./icons";
import { SendLinkButton } from "./send-link-button";
import styles from "./install-cta.module.css";

const INSTALL_LABEL = "Add to Chrome — It’s free";
const MOBILE_NEXT_STEP = "A free account adds AI and a PDF library. Notes need no account: add it to Chrome on a computer.";

export function InstallButton({ size, className, label = INSTALL_LABEL, icons = true, cta = "mid", variant }: { size?: "default" | "sm"; className?: string; label?: string; icons?: boolean; cta?: StoreCta; variant?: "default" | "outline" }) {
  return <Button asChild size={size} variant={variant} className={cn("rounded-full", className)}><a href={storeUrl(cta)}>{icons && <ChromeLogo/>}{label}</a></Button>;
}

export function ProofLine({ className, cta = "mid", signupNote = true }: { className?: string; cta?: StoreCta; signupNote?: boolean }) {
  const { rating, users } = CHROME_STORE_PROOF;
  const ratingCount: number = CHROME_STORE_PROOF.ratingCount;
  const reviews = `${ratingCount} ${ratingCount === 1 ? "review" : "reviews"}`;
  return <p className={className}>
    <a href={storeUrl(cta)} className={styles.proofLink}>
      <span aria-hidden="true">★ </span>{rating.toFixed(1)}<span className="sr-only"> out of 5,</span>
      <span aria-hidden="true"> · </span>{reviews}<span className="sr-only">,</span>
      <span aria-hidden="true"> · </span>{users}+ users<span className="sr-only"> on the Chrome Web Store</span>
    </a>
    {signupNote && <><span aria-hidden="true"> · </span><span className="sr-only">. </span>No sign-up needed for notes</>}
  </p>;
}

export function CompactCta({ cta = "header", className }: { cta?: StoreCta; className?: string }) {
  return <div className={className}>
    <div className="install-desktop"><Button asChild size="sm" className="rounded-full"><a href={storeUrl(cta)}><ChromeLogo/>Add to Chrome</a></Button></div>
    <div className="install-mobile"><Button asChild size="sm" className="rounded-full"><a href={signupUrl("mobile-header")}>Sign up free</a></Button></div>
  </div>;
}

export function InstallCta({ size, className, noteClassName, proof = false, caveat = false, icons = true, label, mobileLabel, laptopNote = true, cta = "mid" }: {
  size?: "default" | "sm"; className?: string; noteClassName?: string; proof?: boolean; caveat?: boolean; icons?: boolean; label?: string; mobileLabel?: string; laptopNote?: boolean; cta?: StoreCta;
}) {
  return <div className={className}>
    <div className="install-desktop">
      <InstallButton size={size} icons={icons} label={label} cta={cta}/>
      {proof && <ProofLine className={noteClassName} cta={cta}/>}
      {caveat && <p className={noteClassName}>For YouTube on desktop Chrome.</p>}
    </div>
    <div className="install-mobile">
      <Button asChild size={size} className="rounded-full"><a href={signupUrl(cta === "hero" ? "mobile-hero" : "mobile")}>Sign up free{icons && <Arrow/>}</a></Button>
      {laptopNote && <p className={noteClassName}>{MOBILE_NEXT_STEP}</p>}
      <SendLinkButton size={size} variant="outline" label={mobileLabel} className={styles.secondary}/>
      {proof && <ProofLine className={noteClassName} cta={cta} signupNote={false}/>}
    </div>
  </div>;
}
