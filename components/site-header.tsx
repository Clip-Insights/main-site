"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LOGIN_URL, signupUrl } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CompactCta, InstallCta } from "./install-cta";
import { BrandMark } from "./brand-mark";
import { ThemeMenu, ThemeOptions } from "./theme-switch";
import styles from "./site-header.module.css";

const links = [
  { href: "/features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/guides", label: "Guides" },
  { href: "/#faq", label: "FAQ" },
];

// The sign-up link says what an account adds: notes work without one, AI needs one.
const SIGNUP_LABEL = "Sign up free for AI";

// Desktop shows the navigation inline. At 920px and below it moves into a Sheet,
// which traps focus while open, closes on Escape and returns focus to "Menu";
// a compact call to action stays beside "Menu" ("Add to Chrome" on computers,
// "Sign up free" on touch devices).
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const current = (href: string) => (pathname === href ? "page" : undefined);
  return <header className={styles.header}>
    <div className={`container ${styles.inner}`}>
      <Link href="/" className="wordmark"><BrandMark/></Link>
      <nav className={styles.nav} aria-label="Main navigation">
        {links.map(({ href, label }) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}
      </nav>
      <div className={styles.actions}>
        <ThemeMenu/>
        <a href={LOGIN_URL}>Log in</a>
        <CompactCta cta="header" className={styles.compact}/>
      </div>
      <div className={styles.phoneActions}>
        <CompactCta cta="header" className={styles.compact}/>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm" className={`gap-2.5 px-2.5 text-[13px] ${styles.menuButton}`}><span className={styles.menuLabel}>Menu</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[min(20rem,85vw)] gap-0 bg-background outline-none" onOpenAutoFocus={(event) => { event.preventDefault(); (event.currentTarget as HTMLElement | null)?.focus({ preventScroll: true }); }}>
            <SheetHeader className="px-5 pt-5 pb-2">
              <SheetTitle className="text-base font-semibold tracking-tight">Menu</SheetTitle>
              <SheetDescription className="sr-only">Pages on the Clip Insights site.</SheetDescription>
            </SheetHeader>
            <nav aria-label="Main navigation" className="flex flex-col px-5 pb-6 text-[15px] font-semibold">
              {links.map(({ href, label }) => <Link key={href} href={href} aria-current={current(href)} onClick={() => setOpen(false)} className="flex min-h-12 items-center border-b hover:text-primary aria-[current=page]:text-primary">{label}</Link>)}
              <a href={signupUrl("nav")} className={`flex min-h-12 items-center border-b text-primary-hover hover:text-primary ${styles.hoverOnly}`}>{SIGNUP_LABEL}</a>
              <a href={LOGIN_URL} className="flex min-h-12 items-center border-b font-medium text-muted-foreground hover:text-primary">Log in</a>
              <InstallCta className="mt-5" icons={false} noteClassName="small-note" cta="header"/>
            </nav>
            <ThemeOptions name="theme-menu" className="px-5 pb-8"/>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  </header>;
}
