import { annualSaving, comparisonRows, formatStorage, formatUsd, planPrice, planSignupHref, type BillingCycle, type Plan, type Purchase } from "@/lib/pricing";
import { signupUrl, tagSignupUrl } from "@/lib/site";
import styles from "./pricing-comparison.module.css";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { InstallButton, MOBILE_NEXT_STEP } from "./install-cta";
import { SendLinkButton } from "./send-link-button";

type Props = { plans: Plan[]; catalog: Purchase[]; cycle: BillingCycle; billingAvailable: boolean; guest?: Plan };
const planUse: Record<string, string> = {
  free: "For your first lessons and occasional study.",
  pro: "For a regular study routine, with room to keep more.",
  premium: "For longer transcripts and a larger personal library.",
};

// Verified against the web app and backend: subscribers cancel from the app's billing
// page, and Paddle cancels at the end of the paid period, so access runs until then.
// There is no published refund policy, so none is promised here.
const CANCEL_NOTE = "Cancel anytime. Your plan runs to the end of the paid period.";

// The extension needs desktop Chrome, so touch devices (globals.css `.install-desktop` /
// `.install-mobile`) get an action they can finish on the phone.
function GuestCard({ guest }: { guest: Plan }) {
  return <section className={styles.plan} aria-labelledby="plan-guest">
    <div className={styles.planLabel}><h2 id="plan-guest">Guest</h2></div>
    <p className={styles.description}>Try the essentials in Chrome, with no account.</p>
    <p className={styles.price}>{formatUsd(0)}</p>
    <p className={styles.billingNote}>No account or card needed.</p>
    <div className={styles.action}>
      <div className="install-desktop"><InstallButton variant="outline" icons={false} label="Add to Chrome" cta="pricing"/></div>
      <div className="install-mobile"><SendLinkButton variant="outline"/></div>
    </div>
    <p className={styles.afterAction}>For YouTube on desktop Chrome.</p>
    <ul className={styles.benefits}>
      <li><strong>{guest.max_notes_per_video.toLocaleString("en-US")}</strong> notes per video</li>
      <li><strong>{guest.max_screenshots_per_video.toLocaleString("en-US")}</strong> screenshots per video</li>
      <li><strong>{guest.max_note_chars.toLocaleString("en-US")}</strong> characters per note</li>
      <li><strong>PDF</strong> downloads</li>
      <li>AI and cloud uploads need an account</li>
    </ul>
  </section>;
}

function FreeAction() {
  return <>
    <div className={styles.action}>
      <div className="install-desktop"><InstallButton variant="outline" icons={false} label="Add to Chrome, free" cta="pricing-free"/></div>
      <div className="install-mobile"><Button asChild variant="outline"><a href={signupUrl("pricing-free")}>Sign up free<span aria-hidden="true">→</span></a></Button></div>
    </div>
    <p className={`${styles.afterAction} install-desktop`}><a className={styles.altLink} href={signupUrl("pricing-free")}>or create an account</a></p>
    <p className={`${styles.afterAction} install-mobile`}>{MOBILE_NEXT_STEP}</p>
  </>;
}

export function PricingPlans({ plans, catalog, cycle, billingAvailable, guest }: Props) {
  return <div className={`${styles.plans} ${guest ? styles.withGuest : ""}`}>
    {guest && <GuestCard guest={guest}/>}
    {plans.map(plan => {
      const purchase = catalog.find(item => item.plan_slug === plan.slug);
      const price = planPrice(plan, purchase, cycle);
      const annual = cycle === "annual" && plan.monthly_price_usd > 0 && purchase && purchase.annual_price_usd > 0;
      const saving = annualSaving(plan, purchase);
      const free = plan.monthly_price_usd === 0;
      return <section key={plan.slug} className={`${styles.plan} ${plan.slug === "pro" ? styles.regular : ""}`} aria-labelledby={`plan-${plan.slug}`}>
        <div className={styles.planLabel}><h2 id={`plan-${plan.slug}`}>{plan.name}</h2>{plan.slug === "pro" && <Badge variant="secondary" className="h-6 shrink-0 px-2.5 text-xs font-semibold">For regular study</Badge>}</div>
        <p className={styles.description}>{planUse[plan.slug] ?? plan.description}</p>
        <p className={styles.price}>{annual ? formatUsd(purchase.annual_price_usd / 12) : price.label}<span>{price.label === "Not available" ? "" : " / month"}</span></p>
        <p className={styles.billingNote}>{annual ? `${formatUsd(purchase.annual_price_usd)} billed yearly${saving > 0 ? ` · Save ${saving}%` : ""}` : free ? "Free account. No card required." : cycle === "annual" ? "Annual billing is not available." : "Billed monthly."}</p>
        {free ? <FreeAction/> : price.available
          ? <><div className={styles.action}><Button asChild variant={plan.slug === "pro" ? "default" : "outline"}><a href={tagSignupUrl(planSignupHref(plan, cycle), "pricing")}>{`Get ${plan.name}`}<span aria-hidden="true">→</span></a></Button></div><p className={styles.afterAction}>{CANCEL_NOTE}</p></>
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
