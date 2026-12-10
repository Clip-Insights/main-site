// Public social proof. Use only real, checked figures; update `lastVerified`
// whenever these numbers are re-checked against the Chrome Web Store listing.
export const CHROME_STORE_PROOF = {
  rating: 5.0,
  ratingCount: 5,
  users: 40,
  lastVerified: "2026-12-08",
} as const;

export interface Testimonial {
  quote: string;
  name: string;
  /** e.g. "Computer science student". Only with the person's permission. */
  context?: string;
}

// Real testimonials only, each with permission to publish. The section renders
// nothing while this list is empty; never add placeholder quotes.
export const TESTIMONIALS: Testimonial[] = [];

// Optional founder block. Currently unused: /about presents the whole team of five
// student developers (lib/contacts.ts) instead. It renders nothing until `name` is set,
// so no placeholder can ship. Only use it if the public story changes to a single founder.
export const FOUNDER: { name: string; photo?: string; story: string } = {
  name: "",
  photo: undefined,
  story: "",
};
