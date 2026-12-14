import assert from "node:assert/strict";
import { it } from "node:test";
import { SIGNUP_URL, STORE_URL, ctaClickEvent, signupUrl, storeUrl, tagSignupUrl } from "./site.ts";

it("tags each sign-up CTA with this site as the source and the CTA as the content", () => {
  for (const cta of ["pricing", "pricing-free", "nav", "library", "mobile", "mobile-header", "mobile-hero"] as const) {
    const url = new URL(signupUrl(cta));
    assert.equal(`${url.origin}${url.pathname}`, SIGNUP_URL);
    assert.equal(url.searchParams.get("utm_source"), "main-site");
    assert.equal(url.searchParams.get("utm_content"), cta);
  }
});

it("keeps existing plan and billing params when tagging a sign-up URL", () => {
  const url = new URL(tagSignupUrl(`${SIGNUP_URL}?plan=pro&billing=annual`, "pricing"));
  assert.equal(url.searchParams.get("plan"), "pro");
  assert.equal(url.searchParams.get("billing"), "annual");
  assert.equal(url.searchParams.get("utm_content"), "pricing");
});

it("tags store links with this site, the site medium and the CTA as the campaign", () => {
  const url = new URL(storeUrl("hero"));
  assert.equal(`${url.origin}${url.pathname}`, STORE_URL);
  assert.equal(url.searchParams.get("utm_source"), "clipinsights.org");
  assert.equal(url.searchParams.get("utm_medium"), "site");
  assert.equal(url.searchParams.get("utm_campaign"), "hero");
});

it("reads the CTA from tagged store and sign-up links for click analytics", () => {
  assert.deepEqual(ctaClickEvent(storeUrl("pricing-free")), { name: "install_click", cta: "pricing-free" });
  assert.deepEqual(ctaClickEvent(signupUrl("mobile")), { name: "signup_click", cta: "mobile" });
  assert.deepEqual(ctaClickEvent(signupUrl("mobile-hero")), { name: "signup_click", cta: "mobile-hero" });
  assert.deepEqual(ctaClickEvent(tagSignupUrl(`${SIGNUP_URL}?plan=pro&billing=annual`, "pricing")), { name: "signup_click", cta: "pricing" });
  assert.deepEqual(ctaClickEvent(STORE_URL), { name: "install_click", cta: "untagged" });
});

it("ignores links that are not store or sign-up links", () => {
  assert.equal(ctaClickEvent("https://app.clipinsights.org/login"), null);
  assert.equal(ctaClickEvent("/pricing"), null);
  assert.equal(ctaClickEvent("not a url"), null);
});
