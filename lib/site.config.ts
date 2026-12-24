export const CHROME_STORE_PROOF = {
  rating: 5.0,
  ratingCount: 5,
  users: 40,
  lastVerified: "2026-12-08",
} as const;

interface Testimonial {
  quote: string;
  name: string;
  context?: string;
}

export const TESTIMONIALS: Testimonial[] = [];

export const FOUNDER: { name: string; photo?: string; story: string } = {
  name: "",
  photo: undefined,
  story: "",
};
