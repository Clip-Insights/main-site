import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: false } };
export default function NotFound() { return <div className="content-page"><div className="page-heading"><h1>Let’s get back<br/>to the <em>useful part.</em></h1><p>The link may have changed, or this page does not exist. The guides are a good place to start.</p></div><div className="hero-actions"><Button asChild><Link href="/">Back to home</Link></Button><Link className="text-link" href="/guides">Browse the guides →</Link></div></div>; }
