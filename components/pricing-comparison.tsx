import { annualSaving, comparisonRows, formatStorage, formatUsd, planPrice, planSignupHref, type BillingCycle, type Plan, type Purchase } from "@/lib/pricing";
import { tagSignupUrl } from "@/lib/site";
import styles from "./pricing-comparison.module.css";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

type Props = { plans: Plan[]; catalog: Purchase[]; cycle: BillingCycle; billingAvailable: boolean };
const planUse: Record<string, string> = {
  free: "For your first lessons and occasional study.",
  pro: "For a regular study routine, with room to keep more.",
  premium: "For longer transcripts and a larger personal library.",
};

export function PricingPlans({ plans, catalog, cycle, billingAvailable }: Props) {
  return <div className={styles.plans}>
    {plans.map(plan => {
      const purchase = catalog.find(item => item.plan_slug === plan.slug);
      const price = planPrice(plan, purchase, cycle);
      const annual = cycle === "annual" && plan.monthly_price_usd > 0 && purchase && purchase.annual_price_usd > 0;
      const saving = annualSaving(plan, purchase);
      return <section key={plan.slug} className={`${styles.plan} ${plan.slug === "pro" ? styles.regular : ""}`} aria-labelledby={`plan-${plan.slug}`}>
        <div className={styles.planLabel}><h2 id={`plan-${plan.slug}`}>{plan.name}</h2>{plan.slug === "pro" && <Badge variant="secondary" className="h-6 shrink-0 px-2.5 text-xs font-semibold">For regular study</Badge>}</div>
        <p className={styles.description}>{planUse[plan.slug] ?? plan.description}</p>
        <p className={styles.price}>{annual ? formatUsd(purchase.annual_price_usd / 12) : price.label}<span>{price.label === "Not available" ? "" : " / month"}</span></p>
        <p className={styles.billingNote}>{annual ? `${formatUsd(purchase.annual_price_usd)} billed yearly${saving > 0 ? ` · Save ${saving}%` : ""}` : plan.monthly_price_usd === 0 ? "Free account. No card required." : cycle === "annual" ? "Annual billing is not available." : "Billed monthly."}</p>
        {price.available
          ? <Button asChild variant={plan.slug === "pro" ? "default" : "outline"}><a href={tagSignupUrl(planSignupHref(plan, cycle), "pricing")}>{plan.monthly_price_usd === 0 ? "Start free" : `Get ${plan.name}`}<span aria-hidden="true">→</span></a></Button>
          : <p className={styles.availability}>{billingAvailable ? "This billing option is not open yet." : "Billing availability could not be checked."}</p>}
        <ul className={styles.benefits}>
          <li><strong>{plan.daily_summaries.toLocaleString("en-US")}</strong> summaries + key points / 24 hours</li>
          <li><strong>{plan.daily_chat_messages.toLocaleString("en-US")}</strong> AI chat messages / 24 hours</li>
          <li><strong>{formatStorage(plan.storage_limit_mb)}</strong> cloud storage for PDFs</li>
          <li><strong>{plan.max_notes_per_video.toLocaleString("en-US")}</strong> notes per video</li>
        </ul>
      </section>;
    })}
  </div>;
}

// "16,000 tokens" wraps in a third of a phone screen, so the unit moves into the label there.
const compact = (row: (typeof comparisonRows)[number]) => row.label.startsWith("Transcript context")
  ? { label: `${row.label} (tokens)`, value: (plan: Plan) => row.value(plan).replace(" tokens", "") } : row;

export function PricingComparison({ plans }: { plans: Plan[] }) {
  return <>
    <div className={styles.desktop}>
      {/* Row headers and cells wrap (shadcn's default is nowrap) and top-align like the rest of the page. */}
      <Table className="table-fixed leading-[1.65]">
        <TableCaption className="mt-0 mb-6 caption-top text-left text-sm">All account allowances, side by side</TableCaption>
        <TableHeader><TableRow className="hover:bg-transparent"><TableHead scope="col" className="px-6 py-5 align-top whitespace-normal max-[1100px]:px-4 h-auto w-2/5 bg-muted font-semibold">Study tools & limits</TableHead>{plans.map(plan => <TableHead scope="col" key={plan.slug} className="px-6 py-5 align-top whitespace-normal max-[1100px]:px-4 h-auto bg-muted font-semibold">{plan.name}</TableHead>)}</TableRow></TableHeader>
        <TableBody className="[&_tr:last-child]:border-b">{comparisonRows.map(row => <TableRow key={row.label} className="hover:bg-transparent"><TableHead scope="row" className="px-6 py-5 align-top whitespace-normal max-[1100px]:px-4 h-auto font-normal text-muted-foreground">{row.label}</TableHead>{plans.map(plan => <TableCell key={plan.slug} className="px-6 py-5 align-top whitespace-normal max-[1100px]:px-4 font-semibold tabular-nums">{row.value(plan)}</TableCell>)}</TableRow>)}</TableBody>
      </Table>
    </div>
    {/* Phones: one table with the plan names pinned under the header. Each limit's label sits on
        its own line above the three values. Explicit ARIA roles keep table semantics despite display:grid. */}
    <div role="table" aria-label="All account allowances, side by side" className={styles.mobile}>
      <div role="rowgroup" className={styles.mobileHead}><div role="row" className={styles.mobileRow}><span role="columnheader" className="sr-only">Study tools & limits</span>{plans.map(plan => <span role="columnheader" key={plan.slug}>{plan.name}</span>)}</div></div>
      <div role="rowgroup">{comparisonRows.map(compact).map(row => <div role="row" key={row.label} className={styles.mobileRow}>
        <span role="rowheader" className={styles.mobileLabel}>{row.label}</span>
        {plans.map(plan => <span role="cell" key={plan.slug}>{row.value(plan)}</span>)}
      </div>)}</div>
    </div>
  </>;
}
