import Image from "next/image";
import { FOUNDER } from "@/lib/site.config";

// Shown on /about once FOUNDER.name is filled in (lib/site.config.ts).
export function FounderBlock() {
  const { name, photo, story } = FOUNDER;
  if (!name.trim()) return null;
  const initials = name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("");
  return <figure className="founder not-prose">
    {photo ? <Image src={photo} alt={`Portrait of ${name}`} width={80} height={80} className="founder-photo"/> : <span className="founder-photo founder-initials" aria-hidden="true">{initials}</span>}
    <figcaption><strong>{name}</strong><span>Founder, Clip Insights</span><p>{story}</p></figcaption>
  </figure>;
}
