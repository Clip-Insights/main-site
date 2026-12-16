import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { annualSaving, loadPublicPricing, planPrice, planSignupHref, type Plan } from "./pricing.ts";

const free: Plan = {
  slug: "free", name: "Free", description: "For occasional study", monthly_price_usd: 0,
  daily_summaries: 5, daily_chat_messages: 15, transcript_token_budget: 8000,
  storage_limit_mb: 100, max_file_size_mb: 10, max_note_chars: 1000,
  max_notes_per_video: 100, max_screenshots_per_video: 40,
};
const pro = { ...free, slug: "pro", name: "Pro", monthly_price_usd: 5 };
const purchase = { plan_slug: "pro", annual_price_usd: 50, paddle_price_id_monthly: "monthly-id", paddle_price_id_annual: "annual-id" };
const response = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });

describe("public pricing", () => {
  it("carries the selected paid plan and billing period directly into signup", () => {
    assert.equal(planSignupHref(pro, "annual"), "https://app.clipinsights.org/signup?plan=pro&billing=annual");
    assert.equal(planSignupHref(free, "annual"), "https://app.clipinsights.org/signup");
  });

  it("calculates annual savings from actual prices rather than a fixed discount", () => {
    assert.equal(annualSaving(pro, purchase), 17);
    assert.equal(annualSaving(pro, { ...purchase, annual_price_usd: 80 }), 0);
    assert.equal(annualSaving(free, purchase), 0);
  });
  it("loads the public catalog without authentication and keeps backend prices", async () => {
    const requests: { url: string; options?: RequestInit }[] = [];
    const result = await loadPublicPricing("https://api.example.test/", async (url, options) => {
      requests.push({ url: String(url), options });
      return String(url).endsWith("/plans/") ? response({ plans: [free, pro] }) : response({ catalog: [purchase] });
    });
    assert.equal(result.status, "ready");
    if (result.status !== "ready") return;
    assert.equal(result.plans[1].monthly_price_usd, 5);
    assert.equal(result.catalog[0].annual_price_usd, 50);
    assert.equal(requests[0].url, "https://api.example.test/api/plans/");
    assert.equal(requests[1].url, "https://api.example.test/api/billing/catalog/");
    assert.ok(requests.every(request => !request.options?.headers && !request.options?.credentials));
  });

  it("keeps monthly prices and limits when billing details fail", async () => {
    const result = await loadPublicPricing("https://api.example.test", async url => String(url).endsWith("/plans/") ? response({ plans: [free, pro] }) : response({}, 503));
    assert.equal(result.status, "ready");
    if (result.status !== "ready") return;
    assert.equal(result.billingAvailable, false);
    assert.deepEqual(result.catalog, []);
    assert.equal(result.plans[0].daily_summaries, 5);
  });

  it("does not substitute invented prices when the plan service fails", async () => {
    const result = await loadPublicPricing("https://api.example.test", async () => response({}, 503));
    assert.deepEqual(result, { status: "unavailable" });
  });

  it("treats a billing response without a catalog as missing billing data", async () => {
    const result = await loadPublicPricing("https://api.example.test", async url => String(url).endsWith("/plans/") ? response({ plans: [free, pro] }) : response({}));
    assert.deepEqual(result, { status: "ready", plans: [free, pro], catalog: [], billingAvailable: false });
  });

  it("does not reuse earlier prices when either catalog later fails", async () => {
    const url = "https://api.example.test";
    const request = (failing?: string): typeof fetch => async input => {
      const plans = String(input).endsWith("/plans/");
      if (failing === (plans ? "plans" : "catalog")) return response({}, 503);
      return plans ? response({ plans: [free, pro] }) : response({ catalog: [purchase] });
    };
    assert.deepEqual(await loadPublicPricing(url, request()), { status: "ready", plans: [free, pro], catalog: [purchase], billingAvailable: true });
    assert.deepEqual(await loadPublicPricing(url, request("catalog")), { status: "ready", plans: [free, pro], catalog: [], billingAvailable: false });
    assert.deepEqual(await loadPublicPricing(url, request("plans")), { status: "unavailable" });
  });

  it("rejects malformed or negative limits rather than publishing misleading values", async () => {
    const result = await loadPublicPricing("https://api.example.test", async url => String(url).endsWith("/plans/") ? response({ plans: [{ ...free, daily_summaries: -1 }] }) : response({ catalog: [] }));
    assert.deepEqual(result, { status: "unavailable" });
  });

  it("does not render duplicate plans", async () => {
    const result = await loadPublicPricing("https://api.example.test", async url => String(url).endsWith("/plans/") ? response({ plans: [free, free] }) : response({ catalog: [] }));
    assert.deepEqual(result, { status: "unavailable" });
  });

  it("shows the full annual charge, never an undisclosed monthly equivalent", () => {
    assert.deepEqual(planPrice(pro, purchase, "annual"), { label: "$50", period: "/ year", available: true });
  });

  it("does not promote an unavailable annual option at the monthly price", () => {
    assert.deepEqual(planPrice(pro, undefined, "annual"), { label: "Not available", period: "/ year", available: false });
    assert.equal(planPrice(pro, { ...purchase, annual_price_usd: 0 }, "annual").available, false);
  });

  it("keeps free plans free under annual billing and disables unsynced paid checkout", () => {
    assert.equal(planPrice(free, undefined, "annual").label, "$0");
    assert.equal(planPrice(free, undefined, "annual").available, true);
    assert.equal(planPrice(pro, undefined, "monthly").available, false);
  });
});
it("C2 red probe", () => { assert.equal(1, 2); });
