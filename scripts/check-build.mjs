// Production build and checks against it: rendered pricing, link crawl and SEO audit.
// Uses only loopback servers, and stops them on success, failure and Ctrl-C.
import { annualSignup } from "../lib/handoff.mjs";
import { appendFileSync } from "node:fs";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { closeSync, mkdtempSync, openSync, readFileSync, rmSync } from "node:fs";
import net from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { startPricingFixture } from "./pricing-fixture.mjs";

const inherited = process.env.CLIPINSIGHTS_API_URL;
if (inherited !== undefined) {
  let loopback = false;
  try { loopback = ["127.0.0.1", "localhost", "[::1]"].includes(new URL(inherited).hostname); } catch {}
  if (!loopback) {
    console.error("Refusing to run: CLIPINSIGHTS_API_URL is set to something other than a loopback URL and could reach the live service. Unset it; this check starts its own pricing fixture.");
    process.exit(2);
  }
}

const temp = mkdtempSync(path.join(tmpdir(), "clipinsights-check-build."));
// Each child leads its own process group, so its workers can be stopped with it.
const children = new Set();
function signalGroup(child, signal) {
  try { process.kill(-child.pid, signal); return true; } catch { return false; }
}
process.on("exit", () => {
  for (const child of children) signalGroup(child, "SIGKILL");
  rmSync(temp, { recursive: true, force: true });
});

async function stop(child) {
  signalGroup(child, "SIGTERM");
  const deadline = Date.now() + 5000;
  while (signalGroup(child, 0) && Date.now() < deadline) await sleep(50);
  signalGroup(child, "SIGKILL");
  children.delete(child);
}

let interrupted = false;
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(signal, async () => {
    if (interrupted) return;
    interrupted = true;
    console.error(`\n${signal}: stopping servers`);
    await Promise.all([...children].map(stop));
    rmSync(temp, { recursive: true, force: true });
    process.removeAllListeners(signal);
    process.kill(process.pid, signal);
  });
}

function start(command, args, env, stdio) {
  if (interrupted) throw new Error("Interrupted");
  const child = spawn(command, args, { detached: true, stdio, env: { ...process.env, ...env } });
  children.add(child);
  child.done = new Promise((resolve) => {
    child.once("error", (error) => resolve(error.message));
    child.once("exit", (code, signal) => resolve(code ?? signal));
  });
  return child;
}

async function run(command, args, env, timeoutMs) {
  const child = start(command, args, env, ["ignore", "inherit", "inherit"]);
  const timeout = new AbortController();
  const result = await Promise.race([
    child.done,
    sleep(timeoutMs, `no result after ${timeoutMs / 1000}s`, { signal: timeout.signal }),
  ]);
  timeout.abort();
  await stop(child);
  if (interrupted) await new Promise(() => {});
  if (result !== 0) throw new Error(`${command} ${args.join(" ")} failed (${result})`);
}

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function withSite(apiUrl, body) {
  const port = await freePort();
  const site = `http://127.0.0.1:${port}`;
  const logFile = path.join(temp, `site-${port}.log`);
  const log = openSync(logFile, "w");
  const child = start(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], { CLIPINSIGHTS_API_URL: apiUrl }, ["ignore", log, log]);
  closeSync(log);
  let exited;
  child.done.then((result) => { exited = result; });
  try {
    const deadline = Date.now() + 60_000;
    for (;;) {
      if (interrupted) await new Promise(() => {});
      if (exited !== undefined) throw new Error(`next start exited (${exited}) before it was ready`);
      if (Date.now() > deadline) throw new Error("next start was not ready within 60s");
      try {
        if ((await fetch(`${site}/robots.txt`, { signal: AbortSignal.timeout(2000) })).ok) break;
      } catch {}
      await sleep(200);
    }
    await body(site);
  } catch (error) {
    console.error(readFileSync(logFile, "utf8"));
    throw error;
  } finally {
    await stop(child);
  }
}

async function page(site, route) {
  const response = await fetch(new URL(route, site), { signal: AbortSignal.timeout(30_000) });
  assert.equal(response.status, 200, `${route} must return 200`);
  // Look only at rendered markup, not the serialized React payload in scripts.
  return (await response.text())
    .replace(/<script\b[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "").replaceAll("&amp;", "&");
}
function has(html, text, what) {
  assert.ok(html.includes(text), `${what}: expected to find ${JSON.stringify(text)}`);
}
function lacks(html, text, what) {
  assert.ok(!html.includes(text), `${what}: expected not to find ${JSON.stringify(text)}`);
}
function proCard(html, what) {
  const card = html.match(/<section\b[^>]*aria-labelledby="plan-pro"[\s\S]*?<\/section>/)?.[0];
  assert.ok(card, `${what}: Pro plan card is missing`);
  return card;
}
const signup = (cycle) => `href="https://app.clipinsights.org/signup?plan=pro&billing=${cycle}&utm_source=main-site&utm_content=pricing"`;

const fixture = await startPricingFixture();
const api = (mode) => `${fixture.origin}/${mode}-${randomUUID()}`;
try {
  const successApi = api("success");
  await run("npm", ["run", "build"], { CLIPINSIGHTS_API_URL: successApi }, 300_000);

  clearFetchCache();
  await withSite(successApi, async (site) => {
    let html = await page(site, "/pricing");
    let card = proCard(html, "monthly");
    has(card, "$10<span> / month</span>", "monthly price");
    has(card, "Billed monthly.", "monthly billing note");
    has(card, signup("monthly"), "monthly dashboard link");
    has(html, 'href="/pricing?billing=annual"', "link to annual prices");

    html = await page(site, "/pricing?billing=annual");
    card = proCard(html, "annual");
    has(card, "$8.33<span> / month</span>", "annual monthly-equivalent price");
    has(card, "$100 billed yearly · Save 16%", "annual yearly price");
    const handoff = annualSignup(card);
    if (process.env.PRICING_OUTPUT) appendFileSync(process.env.PRICING_OUTPUT, `annual_url=${handoff}\n`);
    has(html, 'href="/pricing"', "link to monthly prices");
    console.log("Pricing passed: monthly and annual prices and dashboard links.");

    await run(process.execPath, ["scripts/check-links.mjs", site], {}, 180_000);
    await run("npm", ["run", "check:seo", "--", site], {}, 180_000);
  });

  clearFetchCache();
  await withSite(api("plans-fail"), async (site) => {
    for (const route of ["/pricing", "/pricing?billing=annual"]) {
      const html = await page(site, route);
      has(html, "Plan details are temporarily unavailable.", `plan list unavailable, ${route}`);
      lacks(html, 'aria-labelledby="plan-pro"', `plan list unavailable, ${route}`);
      lacks(html, "signup?plan=", `plan list unavailable, ${route}`);
    }
    console.log("Pricing passed: unavailable plan list shows no plans or prices.");
  });

  clearFetchCache();
  await withSite(api("billing-fail"), async (site) => {
    for (const route of ["/pricing", "/pricing?billing=annual"]) {
      const what = `billing data missing, ${route}`;
      const html = await page(site, route);
      has(html, "Billing availability and annual prices could not be loaded.", what);
      const card = proCard(html, what);
      has(card, "$10<span> / month</span>", what);
      has(card, "Billing availability could not be checked.", what);
      lacks(html, "$8.33", what);
      lacks(html, "billed yearly ·", what);
      lacks(html, "signup?plan=", what);
    }
    console.log("Pricing passed: missing billing data keeps monthly prices and disables checkout links.");
  });
} finally {
  clearFetchCache();
  fixture.server.close();
}

// `next build` keeps .next/cache; no cached pricing response may answer another case.
function clearFetchCache() {
  rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
}
