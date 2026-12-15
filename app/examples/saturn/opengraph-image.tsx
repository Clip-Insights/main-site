import { ImageResponse } from "next/og";
import { SocialCard } from "@/components/social-card";
export const alt = "A worked Saturn study-notes example with a downloadable PDF";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() { return new ImageResponse(<SocialCard title="One slide. Your explanation. A PDF worth keeping." label="A worked study example"/>, size); }
