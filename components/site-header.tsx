"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LOGIN_URL, signupUrl } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { InstallCta } from "./install-cta";
import { BrandMark } from "./brand-mark";

// "How it works" is the Features page itself (Capture, Understand, Keep), so there is no separate
// link that jumps back to a homepage anchor.
const links = [{ href: "/features", label: "Features" }, { href: "/guides", label: "Guides" }, { href: "/pricing", label: "Pricing" }];

// Desktop shows the navigation inline. At 850px and below it moves into a Sheet,
// which traps focus while open, closes on Escape and returns focus to "Menu".
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const current = (href: string) => (pathname === href ? "page" : undefined);
  return <header className="site-header">
    <div className="container header-inner">
      <Link href="/" className="wordmark"><BrandMark/></Link>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map(({ href, label }) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}
        <a className="nav-login" href={LOGIN_URL}>Log in</a>
        <a className="nav-signup" href={signupUrl("nav")}>Sign up free</a>
        <InstallCta size="sm" icons={false} label="Add to Chrome" mobileLabel="Send install link" laptopNote={false}/>
      </nav>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-2.5 px-2.5 text-[13px] min-[851px]:hidden">Menu<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></Button>
        </SheetTrigger>
        <SheetContent side="right" className="w-[min(20rem,85vw)] gap-0 bg-background">
          <SheetHeader className="px-5 pt-5 pb-2">
            <SheetTitle className="text-base font-semibold tracking-tight">Menu</SheetTitle>
            <SheetDescription className="sr-only">Pages on the Clip Insights site.</SheetDescription>
          </SheetHeader>
          <nav aria-label="Main navigation" className="flex flex-col px-5 pb-6 text-[15px] font-semibold">
            {links.map(({ href, label }) => <Link key={href} href={href} aria-current={current(href)} onClick={() => setOpen(false)} className="flex min-h-12 items-center border-b hover:text-primary aria-[current=page]:text-primary">{label}</Link>)}
            <a href={signupUrl("nav")} className="flex min-h-12 items-center border-b text-primary-hover hover:text-primary">Sign up free</a>
            <a href={LOGIN_URL} className="flex min-h-12 items-center border-b font-medium text-muted-foreground hover:text-primary">Log in</a>
            <InstallCta className="mt-5" icons={false} noteClassName="small-note"/>
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  </header>;
}
