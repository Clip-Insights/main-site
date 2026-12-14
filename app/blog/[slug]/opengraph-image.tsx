import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { posts } from "#site/content";
import { getPublishedPost } from "@/lib/content";
import { SocialCard } from "@/components/social-card";

export const alt = "A practical study guide from Clip Insights";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPublishedPost(posts, (await params).slug);
  if (!post) notFound();
  return new ImageResponse(<SocialCard title={post.title} label="Clip Insights blog"/>, size);
}
