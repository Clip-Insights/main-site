"use client";

import { type MouseEvent, type ReactNode, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { PricingPlans } from "@/components/pricing-comparison";
import type { BillingCycle, Plan, Purchase } from "@/lib/pricing";
import styles from "@/app/pricing/pricing.module.css";

const subscribe = () => () => {};
const CYCLES = [
  { value: "monthly", label: "Monthly", href: "/pricing" },
  { value: "annual", label: "Annual", href: "/pricing?billing=annual" },
] as const;

// The billing toggle and the cards it controls. Both cycles come from the same loaded plans,
// so switching is local state. The server renders links, which work without JavaScript;
// after hydration they become toggle buttons.
export function BillingPlans({ initialCycle, saveLabel, notice, ...props }: {
  initialCycle: BillingCycle; saveLabel?: string; notice?: ReactNode;
  plans: Plan[]; catalog: Purchase[]; billingAvailable: boolean; guest?: Plan;
}) {
  const [cycle, setCycle] = useState(initialCycle);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);

  function select(event: MouseEvent, next: BillingCycle) {
    event.preventDefault();
    setCycle(next);
    const url = new URL(window.location.href);
    if (next === "annual") url.searchParams.set("billing", "annual");
    else url.searchParams.delete("billing");
    window.history.replaceState(null, "", url);
  }

  return <>
    <div className={styles.toolbar}>
      <p>Plans<span className={styles.sep}> · </span><span className={styles.currency}>prices in USD</span></p>
      <div className={styles.billing} role="group" aria-label="Billing period">
        {CYCLES.map(({ value, label, href }) => {
          const content = <>{label}{value === "annual" && saveLabel && <>{" "}<span className={styles.save}>{saveLabel}</span></>}</>;
          return hydrated
            ? <button key={value} type="button" aria-pressed={cycle === value} disabled={value === "annual" && !props.billingAvailable} onClick={event => select(event, value)}>{content}</button>
            : <Link key={value} href={href} scroll={false} aria-current={cycle === value ? "true" : undefined}>{content}</Link>;
        })}
      </div>
    </div>
    <a className={styles.jump} href="#compare-heading">Compare all details <span aria-hidden="true">↓</span></a>
    {notice}
    <PricingPlans {...props} cycle={cycle}/>
  </>;
}
