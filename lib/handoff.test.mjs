import { test } from "node:test";
import assert from "node:assert/strict";
import { annualSignup } from "./handoff.mjs";

const url = "https://app.clipinsights.org/signup?plan=pro&billing=annual&utm_source=main-site&utm_content=pricing";
const link = '<a href="' + url + '">Choose Pro</a>';

test("exports the rendered annual signup anchor", () => {
  assert.equal(annualSignup(link), url);
});

test("rejects missing, ambiguous, off-site or changed signup links", () => {
  for (const card of ["", link + link, link.replace("annual", "monthly"),
    link.replace("app.", "other."), link.replace("annual", "annual\nother=value")]) {
    assert.throws(() => annualSignup(card), /exactly one/);
  }
});
