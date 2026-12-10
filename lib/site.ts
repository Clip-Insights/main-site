export const SITE_NAME = "Clip Insights";
export const SITE_DESCRIPTION =
  "Turn YouTube videos into useful study notes. Capture screenshots, add timestamped notes, explore AI insights and export a PDF with Clip Insights.";
export const SITE_URL = "https://clipinsights.org";
export const APP_URL = "https://app.clipinsights.org";
export const SIGNUP_URL = `${APP_URL}/signup`;
export const LOGIN_URL = `${APP_URL}/login`;

/** Which marketing CTA sent the visitor, so sign-ups can be attributed per link. */
export type SignupCta = "pricing" | "nav" | "library";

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
export const CONTACT_EMAIL = "zubayrahmad0308@gmail.com";
