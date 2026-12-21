#!/usr/bin/env node
// Bounded, safe, read-only availability, redirect, canonical, and pricing handoff probe
// for Clip-Insights/main-site (https://clipinsights.org).
// Scheduled / advisory ONLY — never part of required offline PR checks.
// Performs read-only GET requests only: zero credentials, zero writes, zero payments.

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { annualSignup } from "../lib/handoff.mjs";

export const DEFAULT_ORIGIN = "https://clipinsights.org";
export const DEFAULT_WWW_ORIGIN = "https://www.clipinsights.org";
export const APPROVED_HOSTS = new Set(["clipinsights.org", "www.clipinsights.org"]);
export const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]"]);
export const OWNER = "anaswaleedtahir (site/pricing) / zubayr-ahmad (hosting)";
export const DEFAULT_TIMEOUT_MS = 10_000;
export const MAX_REQUESTS = 24;

const CORE_PAGES = [
  { route: "/", expectedCanonical: "https://clipinsights.org" },
  { route: "/pricing", expectedCanonical: "https://clipinsights.org/pricing" },
  { route: "/pricing?billing=annual", expectedCanonical: "https://clipinsights.org/pricing" },
  { route: "/contact", expectedCanonical: "https://clipinsights.org/contact" },
  { route: "/privacy", expectedCanonical: "https://clipinsights.org/privacy" },
  { route: "/terms", expectedCanonical: "https://clipinsights.org/terms" },
];

const PLANS_UNAVAILABLE_NOTICE = "Plan details are temporarily unavailable.";
const BILLING_UNAVAILABLE_NOTICE = "Billing availability and annual prices could not be loaded.";

export function validateLiveOrigin(origin, { allowCustomOrigin = false } = {}) {
  let url;
  try {
    url = new URL(origin);
  } catch {
    throw new Error(`Invalid live probe origin: "${origin}"`);
  }
  if (url.username || url.password) {
    throw new Error("Live probe origin must not contain credentials.");
  }
  if (origin !== url.origin) {
    throw new Error(`Live probe origin must be a bare origin (received "${origin}").`);
  }
  const isLoopback = LOOPBACK_HOSTS.has(url.hostname);
  const isApproved = APPROVED_HOSTS.has(url.hostname);
  if (!isLoopback && url.protocol !== "https:") {
    throw new Error(`Non-loopback live probe origin must use https (received "${origin}").`);
  }
  if (!isApproved && !isLoopback && !allowCustomOrigin) {
    throw new Error(
      `Refusing to probe unapproved host "${url.hostname}". Pass --allow-origin explicitly for a preview target.`
    );
  }
  return url.origin;
}

function decodeHtml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function parseTagAttrs(tag) {
  return Object.fromEntries(
    [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, decodeHtml(value)])
  );
}

function extractCanonical(html) {
  const link = [...html.matchAll(/<link\b[^>]*>/gi)]
    .map((match) => parseTagAttrs(match[0]))
    .find((attrs) => attrs.rel === "canonical");
  return link?.href ? link.href.replace(/\/$/, "") : null;
}

function stripScripts(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replaceAll("&amp;", "&");
}

async function boundedGet(url, timeoutMs, request) {
  const started = Date.now();
  try {
    const response = await request(url, {
      method: "GET",
      redirect: "manual",
      headers: { "user-agent": "ClipInsights-Scheduled-Probe/1.0 (read-only)" },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const contentType = response.headers.get("content-type") ?? "";
    const isBinary = contentType.toLowerCase().includes("application/pdf");
    const body = isBinary ? "" : await response.text();
    if (isBinary) await response.arrayBuffer();
    return {
      ok: true,
      status: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      body,
      duration_ms: Date.now() - started,
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
      duration_ms: Date.now() - started,
    };
  }
}

export async function runMainSiteLiveCheck({
  repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."),
  origin = DEFAULT_ORIGIN,
  wwwOrigin = origin === DEFAULT_ORIGIN ? DEFAULT_WWW_ORIGIN : null,
  allowCustomOrigin = false,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  request = fetch,
} = {}) {
  const targetOrigin = validateLiveOrigin(origin, { allowCustomOrigin });
  const targetWwwOrigin = wwwOrigin ? validateLiveOrigin(wwwOrigin, { allowCustomOrigin }) : null;
  const redirects = JSON.parse(readFileSync(path.join(repoRoot, "redirects.json"), "utf8"));

  const checks = [];
  const failures = [];
  let requestCount = 0;

  const pushFailure = (category, route, detail) => {
    failures.push({ category, route, detail });
  };

  async function nextGet(fullUrl) {
    if (requestCount >= MAX_REQUESTS) {
      throw new Error(`Exceeded bounded request cap (${MAX_REQUESTS}).`);
    }
    requestCount += 1;
    return boundedGet(fullUrl, timeoutMs, request);
  }

  // 1. Optional www -> apex permanent redirect check.
  if (targetWwwOrigin) {
    const res = await nextGet(`${targetWwwOrigin}/`);
    if (!res.ok) {
      checks.push({ route: `${targetWwwOrigin}/`, status: null, ok: false, error: res.error });
      pushFailure("provider_or_availability", `${targetWwwOrigin}/`, `www check failed: ${res.error}`);
    } else {
      const location = res.headers.location ?? "";
      const validRedirect =
        (res.status === 308 || res.status === 301) &&
        location.replace(/\/$/, "") === DEFAULT_ORIGIN;
      checks.push({ route: `${targetWwwOrigin}/`, status: res.status, location, ok: validRedirect });
      if (!validRedirect) {
        pushFailure(
          res.status >= 500 ? "provider_or_availability" : "site_regression",
          `${targetWwwOrigin}/`,
          `Expected 308/301 redirect to ${DEFAULT_ORIGIN}/, got HTTP ${res.status} (${location || "no location"})`
        );
      }
    }
  }

  // 2. Core public pages: HTTP 200, heading, title, canonical, and Pro annual pricing handoff.
  for (const page of CORE_PAGES) {
    const res = await nextGet(new URL(page.route, targetOrigin).href);
    if (!res.ok) {
      checks.push({ route: page.route, status: null, ok: false, error: res.error });
      pushFailure("provider_or_availability", page.route, `Network or timeout failure: ${res.error}`);
      continue;
    }

    let ok = true;
    if (res.status >= 500) {
      ok = false;
      pushFailure("provider_or_availability", page.route, `Server returned HTTP ${res.status}`);
    } else if (res.status !== 200) {
      ok = false;
      pushFailure("site_regression", page.route, `Expected HTTP 200, got ${res.status}`);
    } else {
      const rendered = stripScripts(res.body);
      const canonical = extractCanonical(res.body);
      if (!/<h1[\s>]/i.test(rendered)) {
        ok = false;
        pushFailure("site_regression", page.route, "Missing primary <h1> heading.");
      }
      if (!/<title>[^<]+<\/title>/i.test(res.body)) {
        ok = false;
        pushFailure("site_regression", page.route, "Missing <title> tag.");
      }
      if (canonical !== page.expectedCanonical) {
        ok = false;
        pushFailure(
          "site_regression",
          page.route,
          `Unexpected canonical "${canonical ?? "(missing)"}" (expected "${page.expectedCanonical}")`
        );
      }
      if (page.route === "/pricing?billing=annual") {
        if (
          rendered.includes(PLANS_UNAVAILABLE_NOTICE) ||
          rendered.includes(BILLING_UNAVAILABLE_NOTICE)
        ) {
          ok = false;
          pushFailure(
            "upstream_backend_availability",
            page.route,
            "Public pricing rendered its graceful backend-unavailable fallback; triage Cloud Run plans/billing catalog separately from main-site code."
          );
        } else {
          const proCard = rendered.match(/<section\b[^>]*aria-labelledby="plan-pro"[\s\S]*?<\/section>/i)?.[0];
          if (!proCard) {
            ok = false;
            pushFailure("site_regression", page.route, "Missing Pro plan section on /pricing?billing=annual.");
          } else {
            try {
              annualSignup(proCard);
            } catch (error) {
              ok = false;
              pushFailure(
                "site_regression",
                page.route,
                error instanceof Error ? error.message : String(error)
              );
            }
          }
        }
      }
    }
    checks.push({ route: page.route, status: res.status, duration_ms: res.duration_ms, ok });
  }

  // 3. Legacy and policy redirects from redirects.json.
  for (const redirect of redirects) {
    const res = await nextGet(new URL(redirect.source, targetOrigin).href);
    if (!res.ok) {
      checks.push({ route: redirect.source, status: null, ok: false, error: res.error });
      pushFailure("provider_or_availability", redirect.source, `Redirect fetch failed: ${res.error}`);
      continue;
    }
    const location = res.headers.location ?? "";
    const ok = res.status === 308 && location === redirect.destination;
    checks.push({ route: redirect.source, status: res.status, location, ok });
    if (!ok) {
      pushFailure(
        res.status >= 500 ? "provider_or_availability" : "site_regression",
        redirect.source,
        `Expected 308 -> ${redirect.destination}, got HTTP ${res.status} (${location || "no location"})`
      );
    }
  }

  // 4. Unknown route must return HTTP 404.
  {
    const route = "/a-page-that-does-not-exist";
    const res = await nextGet(new URL(route, targetOrigin).href);
    if (!res.ok) {
      checks.push({ route, status: null, ok: false, error: res.error });
      pushFailure("provider_or_availability", route, `404 probe failed: ${res.error}`);
    } else {
      const ok = res.status === 404;
      checks.push({ route, status: res.status, ok });
      if (!ok) {
        pushFailure(
          res.status >= 500 ? "provider_or_availability" : "site_regression",
          route,
          `Expected HTTP 404 for unknown route, got ${res.status}`
        );
      }
    }
  }

  // 5. Machine-readable endpoints and sample PDF.
  for (const check of [
    {
      route: "/robots.txt",
      validate: (res) =>
        res.status === 200 &&
        /Allow:\s*\/(?:\r?\n|$)/.test(res.body) &&
        res.body.includes(`${DEFAULT_ORIGIN}/sitemap.xml`),
      failure: "robots.txt must return 200, Allow: /, and point to production sitemap.xml",
    },
    {
      route: "/sitemap.xml",
      validate: (res) => res.status === 200 && res.body.includes(`<loc>${DEFAULT_ORIGIN}`),
      failure: "sitemap.xml must return 200 and list https://clipinsights.org URLs",
    },
    {
      route: "/sample-notes.pdf",
      validate: (res) =>
        res.status === 200 && (res.headers["content-type"] ?? "").toLowerCase().includes("application/pdf"),
      failure: "sample-notes.pdf must return 200 with application/pdf content-type",
    },
  ]) {
    const res = await nextGet(new URL(check.route, targetOrigin).href);
    if (!res.ok) {
      checks.push({ route: check.route, status: null, ok: false, error: res.error });
      pushFailure("provider_or_availability", check.route, `Fetch failed: ${res.error}`);
      continue;
    }
    const ok = check.validate(res);
    checks.push({ route: check.route, status: res.status, ok });
    if (!ok) {
      pushFailure(
        res.status >= 500 ? "provider_or_availability" : "site_regression",
        check.route,
        `${check.failure} (observed HTTP ${res.status})`
      );
    }
  }

  const categories = [...new Set(failures.map((item) => item.category))];
  return {
    schema_version: 1,
    checked_at_utc: new Date().toISOString(),
    repository: "Clip-Insights/main-site",
    origin: targetOrigin,
    www_origin: targetWwwOrigin,
    read_only: true,
    request_count: requestCount,
    max_requests: MAX_REQUESTS,
    timeout_ms: timeoutMs,
    owner: OWNER,
    ok: failures.length === 0,
    failure_categories: categories,
    checks,
    failures,
  };
}

export function formatLiveSummary(report) {
  const lines = [
    "### Main Site Live Availability (Advisory · Read-Only)",
    `- **Origin:** \`${report.origin}\`${report.www_origin ? ` (www: \`${report.www_origin}\`)` : ""}`,
    `- **Result:** \`${report.ok ? "PASS" : "FAIL"}\``,
    `- **Requests:** ${report.request_count}/${report.max_requests} (GET only, timeout ${report.timeout_ms} ms)`,
    `- **Triage owner:** ${report.owner}`,
  ];
  if (!report.ok) {
    lines.push(`- **Failure categories:** \`${report.failure_categories.join(", ")}\``);
    lines.push("", "#### Observed failures");
    for (const item of report.failures) {
      lines.push(`- \`[${item.category}]\` \`${item.route}\`: ${item.detail}`);
    }
  }
  return lines.join("\n") + "\n";
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--allow-origin" || token === "--skip-www") {
      args[token] = true;
    } else if (token.startsWith("--")) {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("--")) {
        throw new Error(`Missing value for ${token}`);
      }
      args[token] = value;
      i += 1;
    } else {
      throw new Error(`Unexpected argument: ${token}`);
    }
  }
  return args;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  let parsed;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(2);
  }

  const timeoutMs = parsed["--timeout-ms"] ? Number(parsed["--timeout-ms"]) : DEFAULT_TIMEOUT_MS;
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0 || timeoutMs > 30_000) {
    console.error("timeout-ms must be between 1 and 30000.");
    process.exit(2);
  }

  const origin = parsed["--origin"] ?? DEFAULT_ORIGIN;
  const wwwOrigin = parsed["--skip-www"]
    ? null
    : (parsed["--www-origin"] ?? (origin === DEFAULT_ORIGIN ? DEFAULT_WWW_ORIGIN : null));

  const report = await runMainSiteLiveCheck({
    origin,
    wwwOrigin,
    allowCustomOrigin: Boolean(parsed["--allow-origin"]),
    timeoutMs,
  });

  const jsonOutput = JSON.stringify(report, null, 2) + "\n";
  if (parsed["--json"]) {
    writeFileSync(parsed["--json"], jsonOutput, "utf8");
  } else {
    process.stdout.write(jsonOutput);
  }
  if (parsed["--summary"]) {
    writeFileSync(parsed["--summary"], formatLiveSummary(report), { encoding: "utf8", flag: "a" });
  }
  if (!report.ok) {
    for (const item of report.failures) {
      console.error(`[${item.category}] ${item.route}: ${item.detail}`);
    }
    process.exitCode = 1;
  }
}
