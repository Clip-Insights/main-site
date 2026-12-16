import Link from "next/link";
import { PricingComparison, PricingPlans } from "@/components/pricing-comparison";
import { StructuredData } from "@/components/structured-data";
import { annualSaving, loadPublicPricing, type BillingCycle } from "@/lib/pricing";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { APP_URL, storeUrl } from "@/lib/site";
import styles from "./pricing.module.css";
import { Notice } from "@/components/notice";
import { Button } from "@/components/ui/button";
import { CallToAction } from "@/components/call-to-action";

export const metadata = pageMetadata("Pricing & plan comparison", "Compare Clip Insights prices, AI allowances, notes, screenshots and PDF storage. See guest and account options without logging in.", "/pricing");

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ billing?: string | string[] }> }) {
  const cycle: BillingCycle = (await searchParams).billing === "annual" ? "annual" : "monthly";
  const pricing = await loadPublicPricing();
  const plans = pricing.status === "ready" ? pricing.plans.filter(plan => plan.slug !== "guest") : [];
  const showPlans = pricing.status === "ready" && plans.length > 0;
  const shownCycle = pricing.status === "ready" && !pricing.billingAvailable ? "monthly" : cycle;
  const guest = pricing.status === "ready" ? pricing.plans.find(plan => plan.slug === "guest") : undefined;
  // The annual saving shown on the billing toggle, computed from the live catalogue.
  // It is hidden when annual prices are missing or save nothing.
  const savings = pricing.status === "ready" && pricing.billingAvailable
    ? plans.map(plan => annualSaving(plan, pricing.catalog.find(item => item.plan_slug === plan.slug))).filter(saving => saving > 0) : [];
  const saveLabel = savings.length === 0 ? undefined : Math.min(...savings) === Math.max(...savings) ? `Save ${savings[0]}%` : `Save up to ${Math.max(...savings)}%`;
  return <><div className="content-page">
    <StructuredData data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }])}/>
    <header className="page-heading"><h1>Simple plans.<br/>More room to <em>learn.</em></h1><p>Start with notes, screenshots and PDF exports. Choose more AI usage and storage when your study routine needs it.</p></header>

    {showPlans ? <>
      <div className={styles.toolbar}><p>Plans<span className={styles.sep}> · </span><span className={styles.currency}>prices in USD</span></p><nav className={styles.billing} aria-label="Billing period"><Link href="/pricing" scroll={false} aria-current={shownCycle === "monthly" ? "page" : undefined}>Monthly</Link><Link href="/pricing?billing=annual" scroll={false} aria-current={shownCycle === "annual" ? "page" : undefined}>Annual{saveLabel && <>{" "}<span className={styles.save}>{saveLabel}</span></>}</Link></nav></div>
      {!pricing.billingAvailable && <Notice role="status"><p>Billing availability and annual prices could not be loaded. Monthly plan prices and allowances are shown below.</p><div className={`${styles.fallbackActions} items-center`}><form action="/pricing"><Button type="submit" variant="link" className="min-h-11 px-0 py-0 text-[13px] text-foreground hover:text-primary hover:no-underline">Try again →</Button></form><a className="text-link" href={`${APP_URL}/pricing`}>Sign in to see plans →</a></div></Notice>}
      <PricingPlans plans={plans} catalog={pricing.catalog} cycle={shownCycle} billingAvailable={pricing.billingAvailable} guest={guest}/>
      <p className={styles.included}>Every account includes timestamped notes, video screenshots and PDF downloads. Allowances vary by plan. Paid plans increase usage limits; they do not add automatic note syncing.</p>
      <section className={styles.comparison} aria-labelledby="compare-heading"><h2 id="compare-heading">Compare the details.</h2><PricingComparison plans={plans} guest={guest}/></section>
      <p className={styles.footnote}>AI allowances use a rolling 24-hour window. For annual billing, the monthly equivalent is shown with the full yearly charge directly underneath. Review the final total, any applicable taxes and payment terms at checkout. Prices and allowances are fetched from the product catalog and may take a few minutes to reflect updates.</p>
    </> : <Notice role="region" aria-labelledby="pricing-unavailable">
      <h2 id="pricing-unavailable" className="text-[22px] leading-tight text-foreground">Plan details are temporarily unavailable.</h2>
      <p className="mt-2"><strong className="font-semibold text-foreground">Guest.</strong> Take notes, capture screenshots and download PDFs without an account. Your notes stay in your browser.</p>
      <p className="mt-2"><strong className="font-semibold text-foreground">Free account.</strong> Save PDFs to your library and get AI summaries when the video has a transcript.</p>
      <div className={`${styles.fallbackActions} items-center`}>
        <form action="/pricing"><Button type="submit" size="sm">Try again</Button></form>
        <a className="text-link" href={`${APP_URL}/pricing`}>Sign in to see plans →</a>
        <a className="text-link" href={storeUrl("pricing")}>Try the extension →</a>
      </div>
    </Notice>}
    <section className={styles.explainer} aria-labelledby="before-you-choose"><h2 id="before-you-choose">A few things to know.</h2><div className={styles.answers}>
      <div><h3>What needs an account?</h3><p>Start with local notes, screenshots and PDF downloads as a guest. Sign in for transcript-based AI and PDF uploads, within your plan’s allowances.</p></div>
      <div><h3>Where do my notes live?</h3><p>Your editable timeline stays in your browser and is cleared after five days. Download your PDF to keep a copy. Uploading a PDF does not automatically sync the timeline.</p></div>
      <div><h3>Will AI work on every video?</h3><p>AI needs an available transcript and an internet connection. Longer videos may exceed the context allowance. Check important answers against the lesson.</p></div>
      {showPlans && <div><h3>What happens when I choose a plan?</h3><p>When you choose a plan and sign in, your plan and billing period are kept for checkout review. Existing subscribers can manage their plan on the <a href={`${APP_URL}/pricing`}>billing page</a>.</p></div>}
    </div><Link className="text-link" href="/guides/getting-started">See your first study session →</Link></section>
  </div><CallToAction/></>;
}
