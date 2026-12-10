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

// Founder block on /about. It renders nothing until `name` is set, so no
// placeholder can ship.
// TODO(founder): set the founder's real name.
// TODO(founder): add a square photo (at least 160x160) under public/people/ and set `photo`, e.g. "/people/founder.jpg".
// TODO(founder): confirm or rewrite `story` in the founder's own words.
export const FOUNDER: { name: string; photo?: string; story: string } = {
  name: "",
  photo: undefined,
  story: "Built by a student who was tired of rewatching lectures.",
};
