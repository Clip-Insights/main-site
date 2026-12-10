import assert from "node:assert/strict";
import { it } from "node:test";
import { SIGNUP_URL, STORE_URL, signupUrl, storeUrl, tagSignupUrl } from "./site.ts";

it("tags each sign-up CTA with this site as the source and the CTA as the content", () => {
  for (const cta of ["pricing", "pricing-free", "nav", "library", "mobile"] as const) {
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
