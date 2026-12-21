import assert from "node:assert/strict";

// Only expose a single, exact public URL as a workflow output.
export function annualSignup(card) {
  const links = [...card.matchAll(/<a\b[^>]*?\shref="([^"]*)"/gi)]
    .map(match => match[1]).filter(href => href.includes("/signup"));
  assert.deepEqual(links, [
    "https://app.clipinsights.org/signup?plan=pro&billing=annual&utm_source=main-site&utm_content=pricing",
  ], "Expected exactly one Pro annual dashboard link");
  return links[0];
}
