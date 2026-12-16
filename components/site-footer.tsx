import Link from "next/link";
import { APP_URL, storeUrl } from "@/lib/site";
import { BrandMark } from "./brand-mark";
import { ThemeOptions } from "./theme-switch";
export function SiteFooter() {
  return <footer className="site-footer"><div className="container"><div className="footer-top"><div><Link href="/" className="wordmark"><BrandMark/></Link><p>A little less replaying.<br/>A lot more understanding.</p><ThemeOptions name="theme-footer" className="mt-6"/></div>
      <div className="footer-links"><div><p className="footer-heading">Product</p><Link href="/features">Features</Link><Link href="/youtube-notes">YouTube notes</Link><a href={storeUrl("footer")}>Chrome extension</a><a href={APP_URL}>Web app</a><Link href="/pricing">Pricing</Link></div><div><p className="footer-heading">Learn</p><Link href="/guides">Getting started</Link><Link href="/blog">Blog</Link><Link href="/examples/saturn">Study example</Link><Link href="/guides/troubleshooting">Troubleshooting</Link><a href="/rss.xml">RSS feed</a></div><div><p className="footer-heading">Clip Insights</p><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div></div>
    </div><div className="footer-bottom"><span>© {new Date().getUTCFullYear()} Clip Insights</span><Link href="/contact">Contact the team</Link><span>Built for the curious.</span></div></div></footer>;
}
