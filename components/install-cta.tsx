import { Button } from "@/components/ui/button";
import { CHROME_STORE_PROOF } from "@/lib/site.config";
import { STORE_URL } from "@/lib/site";
import { Arrow, ChromeIcon } from "./icons";

export const INSTALL_LABEL = "Add to Chrome, it’s free";

// The primary install call to action, used wherever the site asks for an install.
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
