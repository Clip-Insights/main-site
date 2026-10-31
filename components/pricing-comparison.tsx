import { annualSaving, comparisonRows, formatStorage, formatUsd, planPrice, planSignupHref, type BillingCycle, type Plan, type Purchase } from "@/lib/pricing";
import styles from "./pricing-comparison.module.css";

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
        <div className={styles.planLabel}><h2 id={`plan-${plan.slug}`}>{plan.name}</h2>{plan.slug === "pro" && <span>For regular study</span>}</div>
        <p className={styles.description}>{planUse[plan.slug] ?? plan.description}</p>
        <p className={styles.price}>{annual ? formatUsd(purchase.annual_price_usd / 12) : price.label}<span>{price.label === "Not available" ? "" : " / month"}</span></p>
        <p className={styles.billingNote}>{annual ? `${formatUsd(purchase.annual_price_usd)} billed yearly${saving > 0 ? ` · Save ${saving}%` : ""}` : plan.monthly_price_usd === 0 ? "Free account. No card required." : cycle === "annual" ? "Annual billing is not available." : "Billed monthly."}</p>
        {price.available
          ? <a className={`button ${plan.slug === "pro" ? "" : "button-outline"}`} href={planSignupHref(plan, cycle)}>{plan.monthly_price_usd === 0 ? "Start free" : `Get ${plan.name}`}<span aria-hidden="true">→</span></a>
          : <p className={styles.availability}>{billingAvailable ? "This billing option is not open yet." : "Billing availability could not be checked."}</p>}
        <ul className={styles.benefits}>
          <li><strong>{plan.daily_summaries.toLocaleString("en-US")}</strong> summaries + key points / 24 hours</li>
          <li><strong>{plan.daily_chat_messages.toLocaleString("en-US")}</strong> AI chat messages / 24 hours</li>
          <li><strong>{formatStorage(plan.storage_limit_mb)}</strong> for uploaded study PDFs</li>
          <li><strong>{plan.max_notes_per_video.toLocaleString("en-US")}</strong> notes per video</li>
        </ul>
      </section>;
    })}
  </div>;
}

export function PricingComparison({ plans }: { plans: Plan[] }) {
  return <>
    <div className={styles.desktop}>
      <table className={styles.table}>
        <caption>All account allowances, side by side</caption>
        <thead><tr><th scope="col">Study tools & limits</th>{plans.map(plan => <th scope="col" key={plan.slug}>{plan.name}</th>)}</tr></thead>
        <tbody>{comparisonRows.map(row => <tr key={row.label}><th scope="row">{row.label}</th>{plans.map(plan => <td key={plan.slug}>{row.value(plan)}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <div className={styles.mobile}>
      {plans.map(plan => <section key={plan.slug} className={styles.mobilePlan}>
        <h3>{plan.name} allowances</h3>
        <dl>{comparisonRows.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.value(plan)}</dd></div>)}</dl>
      </section>)}
    </div>
  </>;
}
