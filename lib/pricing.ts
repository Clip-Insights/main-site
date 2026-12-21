import { APP_URL } from "./site.ts";

export interface Plan {
  slug: string;
  name: string;
  description: string;
  monthly_price_usd: number;
  daily_summaries: number;
  daily_chat_messages: number;
  transcript_token_budget: number;
  storage_limit_mb: number;
  max_file_size_mb: number;
  max_note_chars: number;
  max_notes_per_video: number;
  max_screenshots_per_video: number;
}

export interface Purchase {
  plan_slug: string;
  annual_price_usd: number;
  paddle_price_id_monthly: string;
  paddle_price_id_annual: string;
}

type PricingResult =
  | { status: "unavailable" }
  | { status: "ready"; plans: Plan[]; catalog: Purchase[]; billingAvailable: boolean };

export type BillingCycle = "monthly" | "annual";
const DEFAULT_API_URL = "https://clipinsights-159611886407.europe-west1.run.app";
const LIMIT_KEYS = ["daily_summaries", "daily_chat_messages", "transcript_token_budget", "storage_limit_mb", "max_file_size_mb", "max_note_chars", "max_notes_per_video", "max_screenshots_per_video"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPrice(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isPlan(value: unknown): value is Plan {
  return isRecord(value) && typeof value.slug === "string" && /^[a-z0-9-]+$/.test(value.slug)
    && typeof value.name === "string" && value.name.trim().length > 0
    && typeof value.description === "string" && isPrice(value.monthly_price_usd)
    && LIMIT_KEYS.every(key => typeof value[key] === "number" && Number.isSafeInteger(value[key]) && value[key] >= 0);
}

function isPurchase(value: unknown): value is Purchase {
  return isRecord(value) && typeof value.plan_slug === "string" && isPrice(value.annual_price_usd)
    && typeof value.paddle_price_id_monthly === "string" && typeof value.paddle_price_id_annual === "string";
}

async function fetchCollection<T>(url: string, key: string, validate: (value: unknown) => value is T, request: typeof fetch): Promise<T[]> {
  const response = await request(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`Public ${key} request failed (${response.status})`);
  const data: unknown = await response.json();
  if (!isRecord(data) || !Array.isArray(data[key]) || !data[key].every(validate)) throw new Error(`Invalid public ${key} response`);
  return data[key];
}

export async function loadPublicPricing(apiUrl = process.env.CLIPINSIGHTS_API_URL ?? DEFAULT_API_URL, request: typeof fetch = fetch): Promise<PricingResult> {
  const base = apiUrl.replace(/\/$/, "");
  const [plans, catalog] = await Promise.allSettled([
    fetchCollection(`${base}/api/plans/`, "plans", isPlan, request),
    fetchCollection(`${base}/api/billing/catalog/`, "catalog", isPurchase, request),
  ]);
  if (plans.status === "rejected") {
    console.error("Public pricing unavailable:", plans.reason instanceof Error ? plans.reason.message : "Unknown error");
    return { status: "unavailable" };
  }
  if (new Set(plans.value.map(plan => plan.slug)).size !== plans.value.length) return { status: "unavailable" };
  return { status: "ready", plans: plans.value, catalog: catalog.status === "fulfilled" ? catalog.value : [], billingAvailable: catalog.status === "fulfilled" };
}

export function formatUsd(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(amount);
}

export function formatStorage(mb: number) {
  return mb >= 1024 ? `${Number((mb / 1024).toFixed(1))} GB` : `${mb} MB`;
}

export function planPrice(plan: Plan, purchase: Purchase | undefined, cycle: BillingCycle) {
  const annual = cycle === "annual" && plan.monthly_price_usd > 0;
  const amount = annual ? purchase?.annual_price_usd : plan.monthly_price_usd;
  return {
    label: amount === undefined || (annual && amount <= 0) ? "Not available" : formatUsd(amount),
    period: annual ? "/ year" : "/ month",
    available: plan.monthly_price_usd === 0 || Boolean(annual ? purchase?.annual_price_usd && purchase.paddle_price_id_annual : purchase?.paddle_price_id_monthly),
  };
}

export function planSignupHref(plan: Plan, cycle: BillingCycle) {
  const url = new URL("/signup", APP_URL);
  if (plan.monthly_price_usd > 0) {
    url.searchParams.set("plan", plan.slug);
    url.searchParams.set("billing", cycle);
  }
  return url.href;
}

// Whole percent, rounded down so a saving is never overstated. Same rule as the web app.
export function annualSaving(plan: Plan, purchase?: Purchase) {
  if (!purchase?.paddle_price_id_annual || plan.monthly_price_usd <= 0 || purchase.annual_price_usd <= 0) return 0;
  // The epsilon keeps an exact 25% from landing on 24 through float error.
  return Math.max(0, Math.floor((1 - purchase.annual_price_usd / (plan.monthly_price_usd * 12)) * 100 + 1e-9));
}

// The label on the Annual toggle. A single figure only when every plan with an annual price
// saves that much; undefined when none saves anything.
export function annualSaveLabel(plans: Plan[], catalog: Purchase[]) {
  const savings = plans.flatMap(plan => {
    const purchase = catalog.find(item => item.plan_slug === plan.slug);
    return plan.monthly_price_usd > 0 && purchase?.paddle_price_id_annual && purchase.annual_price_usd > 0 ? [annualSaving(plan, purchase)] : [];
  });
  const best = Math.max(0, ...savings);
  if (!best) return undefined;
  return savings.every(saving => saving === best) ? `Save ${best}%` : `Save up to ${best}%`;
}

export function formatVideoLength(tokens: number) {
  if (tokens <= 0) return "No AI summaries";

  // About 200 transcript tokens per minute at 150 spoken words per minute.
  const minutes = Math.max(10, Math.round(tokens / 200 / 10) * 10);
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (!hours) return `${minutes} min`;
  return remainder ? `${hours} h ${remainder} min` : `${hours} h`;
}

const tokenCount = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

// `mobile` replaces the label and value on phones, where four plan columns leave about 70px each.
type ComparisonRow = {
  label: string;
  value: (plan: Plan) => string;
  // False when the plan does not include this at all; the table shows a dash.
  included?: (plan: Plan) => boolean;
  detail?: (plan: Plan) => string;
  mobile?: { label: string; value: (plan: Plan) => string };
};

export const comparisonRows: ComparisonRow[] = [
  { label: "Summaries + key points / 24 hours", value: (plan: Plan) => plan.daily_summaries.toLocaleString("en-US"), included: (plan: Plan) => plan.daily_summaries > 0 },
  { label: "AI chat messages / 24 hours", value: (plan: Plan) => plan.daily_chat_messages.toLocaleString("en-US"), included: (plan: Plan) => plan.daily_chat_messages > 0 },
  { label: "Cloud storage for PDFs", value: (plan: Plan) => formatStorage(plan.storage_limit_mb), included: (plan: Plan) => plan.storage_limit_mb > 0 },
  { label: "Largest uploaded PDF", value: (plan: Plan) => formatStorage(plan.max_file_size_mb), included: (plan: Plan) => plan.max_file_size_mb > 0 },
  { label: "Notes per video", value: (plan: Plan) => plan.max_notes_per_video.toLocaleString("en-US") },
  { label: "Screenshots per video", value: (plan: Plan) => plan.max_screenshots_per_video.toLocaleString("en-US") },
  { label: "Characters per note", value: (plan: Plan) => plan.max_note_chars.toLocaleString("en-US") },
  {
    label: "Video length for AI summaries",
    included: (plan: Plan) => plan.transcript_token_budget > 0,
    value: ({ transcript_token_budget: tokens }) => tokens
      ? `Videos up to about ${formatVideoLength(tokens)}`
      : formatVideoLength(tokens),
    detail: ({ transcript_token_budget: tokens }) => tokens ? `${tokenCount.format(tokens).toLowerCase()} tokens` : "",
    mobile: {
      label: "AI summaries cover videos up to about",
      value: ({ transcript_token_budget: tokens }) => tokens ? formatVideoLength(tokens) : "None",
    },
  },
];
