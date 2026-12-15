import { CallToAction } from "@/components/call-to-action";

export default function BlogLayout({ children }: { children: React.ReactNode }) { return <><div className="content-page">{children}</div><CallToAction/></>; }
