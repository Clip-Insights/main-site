export const SITE_NAME = "Clip Insights";
export const SITE_DESCRIPTION =
  "Turn YouTube videos into useful study notes. Capture screenshots, add timestamped notes, explore AI insights and export a PDF with Clip Insights.";
export const SITE_URL = "https://clipinsights.org";
export const APP_URL = "https://app.clipinsights.org";
export const SIGNUP_URL = `${APP_URL}/signup`;
export const LOGIN_URL = `${APP_URL}/login`;

/** Which marketing CTA sent the visitor, so sign-ups can be attributed per link. */
export type SignupCta = "pricing" | "pricing-free" | "nav" | "library" | "mobile" | "mobile-header" | "mobile-hero";

/** Tags a web-app sign-up URL with UTM parameters naming this site and the CTA. */
export function tagSignupUrl(href: string, cta: SignupCta): string {
  const url = new URL(href);
  url.searchParams.set("utm_source", "main-site");
  url.searchParams.set("utm_content", cta);
  return url.toString();
}

/** The plain sign-up URL tagged with UTM parameters naming this site and the CTA. */
export function signupUrl(cta: SignupCta): string {
  return tagSignupUrl(SIGNUP_URL, cta);
}
export const STORE_URL = "https://chromewebstore.google.com/detail/ccgechmifoecebnimnccgahnoklklilj";

/** Which marketing CTA sent the visitor to the Chrome Web Store, so installs can be attributed per link. */
export type StoreCta = "hero" | "header" | "closing" | "mid" | "pricing" | "pricing-free" | "youtube-notes" | "article" | "example" | "footer" | "send-link" | "reading-aside";

/** The Chrome Web Store URL tagged with UTM parameters the store's developer dashboard reports by source. */
export function storeUrl(cta: StoreCta): string {
  const url = new URL(STORE_URL);
  url.searchParams.set("utm_source", "clipinsights.org");
  url.searchParams.set("utm_medium", "site");
  url.searchParams.set("utm_campaign", cta);
  return url.toString();
}
export const CONTACT_EMAIL = "zubayrahmad0308@gmail.com";

/** The analytics event for a click on a store or sign-up link, named by the CTA in its UTM tags; null for other links. */
export function ctaClickEvent(href: string): { name: "install_click" | "signup_click"; cta: string } | null {
  let url: URL;
  try { url = new URL(href); } catch { return null; }
  if (url.hostname === new URL(STORE_URL).hostname) return { name: "install_click", cta: url.searchParams.get("utm_campaign") ?? "untagged" };
  if (`${url.origin}${url.pathname}` === SIGNUP_URL) return { name: "signup_click", cta: url.searchParams.get("utm_content") ?? "untagged" };
  return null;
}
