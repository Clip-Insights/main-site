import { ImageResponse } from "next/og";
import { SocialCard } from "@/components/social-card";
export const alt = "Take YouTube notes with timestamps, screenshots and PDF export";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() { return new ImageResponse(<SocialCard title="Keep the frame. Add your understanding." label="YouTube note-taking for Chrome"/>, size); }
