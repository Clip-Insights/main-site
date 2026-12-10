import { Button } from "@/components/ui/button";
import { CHROME_STORE_PROOF } from "@/lib/site.config";
import { STORE_URL } from "@/lib/site";
import { Arrow, ChromeIcon } from "./icons";
import { SendLinkButton } from "./send-link-button";

export const INSTALL_LABEL = "Add to Chrome, it’s free";

export function InstallButton({ size, className, label = INSTALL_LABEL, icons = true }: { size?: "default" | "sm"; className?: string; label?: string; icons?: boolean }) {
  return <Button asChild size={size} className={className}><a href={STORE_URL}>{icons && <ChromeIcon/>}{label}{icons && <Arrow/>}</a></Button>;
}

// Rating and "no sign-up" reassurance shown under install buttons. Values come
// from CHROME_STORE_PROOF; the rating links to the store listing.
export function ProofLine({ className }: { className?: string }) {
  const { rating, ratingCount } = CHROME_STORE_PROOF;
  return <p className={className}>
    <a href={STORE_URL} className="underline decoration-1 underline-offset-[3px] hover:text-primary-hover">
      <span aria-hidden="true">★ </span>{rating.toFixed(1)}<span className="sr-only"> out of 5 from {ratingCount} ratings</span> on the Chrome Web Store
    </a>
    <span aria-hidden="true"> · </span><span className="sr-only">. </span>No sign-up needed to start
  </p>;
}

// The install call to action. Both versions are in the HTML and CSS shows one
// (globals.css, `.install-desktop` / `.install-mobile`): touch devices without
// hover get "Send me the install link", because the extension needs desktop
// Chrome. Nothing is swapped after paint, so there is no layout shift.
export function InstallCta({ size, className, noteClassName, proof = false, caveat = false, icons = true, label, mobileLabel, laptopNote = true }: {
  size?: "default" | "sm"; className?: string; noteClassName?: string; proof?: boolean; caveat?: boolean; icons?: boolean; label?: string; mobileLabel?: string; laptopNote?: boolean;
}) {
  return <div className={className}>
    <div className="install-desktop">
      <InstallButton size={size} icons={icons} label={label}/>
      {proof && <ProofLine className={noteClassName}/>}
      {caveat && <p className={noteClassName}>For YouTube on desktop Chrome.</p>}
    </div>
    <div className="install-mobile">
      <SendLinkButton size={size} label={mobileLabel}/>
      {laptopNote && <p className={noteClassName}>Clip Insights works in Chrome on your laptop.</p>}
      {proof && <ProofLine className={noteClassName}/>}
    </div>
  </div>;
}
