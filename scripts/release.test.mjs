// Offline positive and negative tests for main-site L1 release qualification
// and L2 scheduled read-only availability checks.
// Zero external network requests: live probes are tested strictly against loopback 127.0.0.1.

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import {
  CANONICAL_ORIGIN,
  DEFAULT_PRODUCTION_API_ORIGIN,
  EXPECTED_VERCEL_PROJECT_ID,
  EXPECTED_VERCEL_PROJECT_NAME,
  qualifyMainSiteRelease,
  validateReleaseApiOrigin,
} from "./release-qualify.mjs";
import { runMainSiteLiveCheck, validateLiveOrigin } from "./check-live.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VALID_SHA = "c".repeat(40);
const PREV_SHA = "d".repeat(40);
const ANNUAL_HANDOFF_URL =
  "https://app.clipinsights.org/signup?plan=pro&billing=annual&utm_source=main-site&utm_content=pricing";

const CLEAN_ENV = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));

// A small Git checkout with the files the qualifier reads, so every revision is real.
function makeCheckout(dir) {
  for (const rel of [
    ".nvmrc", "package.json", ".tool-versions", "redirects.json", "contracts", "lib/site.ts",
    "scripts/release-qualify.mjs",
  ]) {
    cpSync(path.join(REPO_ROOT, rel), path.join(dir, rel), { recursive: true });
  }
  mkdirSync(path.join(dir, "app/pricing"), { recursive: true });
  writeFileSync(path.join(dir, "app/page.tsx"), "export default () => null;\n");
  writeFileSync(path.join(dir, "app/pricing/page.tsx"), "export default () => null;\n");
  writeFileSync(path.join(dir, ".gitignore"), ".next\n.env*\n");
  const git = (...args) =>
    execFileSync("git", ["-c", "user.name=Test", "-c", "user.email=test@example.test", ...args], {
      cwd: dir,
      env: CLEAN_ENV,
      encoding: "utf8",
    }).trim();
  git("init", "-q");
  git("add", "-A");
  git("commit", "-qm", "fixture");
  return git("rev-parse", "HEAD");
}

function makeTempWorkspace(fn) {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), "clipinsights-mainsite-release-test-")));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

// The smallest build that is complete by Next.js's own manifests.
function makeSyntheticNextDir(baseDir) {
  const nextDir = path.join(baseDir, ".next");
  const redirects = JSON.parse(readFileSync(path.join(REPO_ROOT, "redirects.json"), "utf8"));
  const files = {
    BUILD_ID: "build-12345\n",
    "routes-manifest.json": { version: 3, redirects },
    "prerender-manifest.json": {
      version: 4,
      routes: { "/": { dataRoute: "/index.rsc" }, "/robots.txt": { dataRoute: null } },
    },
    "build-manifest.json": {
      rootMainFiles: ["static/chunks/main-app-1.js"],
      polyfillFiles: ["static/chunks/polyfills-1.js"],
      lowPriorityFiles: ["static/build-12345/_buildManifest.js"],
    },
    "app-path-routes-manifest.json": { "/page": "/", "/pricing/page": "/pricing" },
    "required-server-files.json": { files: [".next/BUILD_ID", ".next/server/pages-manifest.json"] },
    "server/pages-manifest.json": {},
    "server/middleware-manifest.json": {},
    "server/webpack-runtime.js": "void 0;",
    "server/app-paths-manifest.json": { "/page": "app/page.js", "/pricing/page": "app/pricing/page.js" },
    "server/app/page.js": "require('../chunks/1.js');",
    "server/app/page.js.nft.json": { files: ["../chunks/1.js", "../../../node_modules/next/package.json"] },
    "server/app/pricing/page.js": `const api = "${DEFAULT_PRODUCTION_API_ORIGIN}";`,
    "server/chunks/1.js": "void 0;",
    "server/app/index.html": '<script src="/_next/static/chunks/app/%5Bslug%5D/page-1.js"></script>',
    "server/app/index.rsc": "0:{}",
    "server/app/robots.txt.body": "User-agent: *",
    "static/chunks/app/[slug]/page-1.js": "void 0;",
    "static/chunks/main-app-1.js": "void 0;",
    "static/chunks/polyfills-1.js": "void 0;",
    "static/build-12345/_buildManifest.js": "void 0;",
    // Not deployed: a build against the pricing fixture may leave its address here.
    "cache/fetch-cache/1": "http://127.0.0.1:4567",
    trace: "http://127.0.0.1:4567",
  };
  for (const [name, body] of Object.entries(files)) {
    mkdirSync(path.dirname(path.join(nextDir, name)), { recursive: true });
    writeFileSync(path.join(nextDir, name), typeof body === "string" ? body : JSON.stringify(body));
  }
  return nextDir;
}

async function withLoopbackServer(handler, body) {
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const origin = `http://127.0.0.1:${port}`;
  try {
    return await body(origin);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

function renderMockPage({ canonical, body = "<h1>Clip Insights</h1>" }) {
  return `<!doctype html><html><head><title>Clip Insights Page</title><link rel="canonical" href="${canonical}" /></head><body>${body}</body></html>`;
}

function createHealthySiteHandler({
  pricingAnnualBody = `<h1>Pricing</h1><section aria-labelledby="plan-pro"><a href="${ANNUAL_HANDOFF_URL.replaceAll("&", "&amp;")}">Start Pro</a></section>`,
  overrideCanonical = {},
  overrideRedirect = {},
} = {}) {
  const redirects = JSON.parse(readFileSync(path.join(REPO_ROOT, "redirects.json"), "utf8"));
  const redirectMap = new Map(redirects.map((item) => [item.source, item.destination]));

  return (req, res) => {
    const reqUrl = req.url ?? "/";
    if (reqUrl in overrideRedirect) {
      const custom = overrideRedirect[reqUrl];
      res.writeHead(custom.status, custom.headers ?? {});
      res.end(custom.body ?? "");
      return;
    }
    if (redirectMap.has(reqUrl)) {
      res.writeHead(308, { location: redirectMap.get(reqUrl) });
      res.end();
      return;
    }
    if (reqUrl === "/robots.txt") {
      res.writeHead(200, { "content-type": "text/plain" });
      res.end("User-agent: *\nAllow: /\nSitemap: https://clipinsights.org/sitemap.xml\n");
      return;
    }
    if (reqUrl === "/sitemap.xml") {
      res.writeHead(200, { "content-type": "application/xml" });
      res.end('<?xml version="1.0"?><urlset><url><loc>https://clipinsights.org</loc></url></urlset>');
      return;
    }
    if (reqUrl === "/sample-notes.pdf") {
      res.writeHead(200, { "content-type": "application/pdf" });
      res.end("%PDF-1.4\n");
      return;
    }
    const pageCanonicals = {
      "/": "https://clipinsights.org",
      "/pricing": "https://clipinsights.org/pricing",
      "/pricing?billing=annual": "https://clipinsights.org/pricing",
      "/contact": "https://clipinsights.org/contact",
      "/privacy": "https://clipinsights.org/privacy",
      "/terms": "https://clipinsights.org/terms",
    };
    if (reqUrl in pageCanonicals) {
      const canonical = overrideCanonical[reqUrl] ?? pageCanonicals[reqUrl];
      const body = reqUrl === "/pricing?billing=annual" ? pricingAnnualBody : "<h1>Clip Insights</h1>";
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(renderMockPage({ canonical, body }));
      return;
    }
    res.writeHead(404, { "content-type": "text/html" });
    res.end("Not Found");
  };
}

describe("L1 release qualification (main-site)", () => {
  let checkout;
  let sha;
  const CHECKS = ["main-site-verify", "Release evidence (main)", "Pro annual handoff (advisory)"];
  const runsFor = (headSha, overrides = {}) => ({
    check_runs: CHECKS.map((name, index) => ({
      id: index + 1,
      name,
      head_sha: headSha,
      status: "completed",
      conclusion: "success",
      app: { slug: "github-actions" },
      ...overrides[name],
    })),
  });
  const passed = (overrides) => runsFor(sha, overrides);
  before(() => {
    checkout = realpathSync(mkdtempSync(path.join(tmpdir(), "clipinsights-mainsite-checkout-")));
    sha = makeCheckout(checkout);
  });
  after(() => rmSync(checkout, { recursive: true, force: true }));

  const strictInput = (nextDir) => ({
    repoRoot: checkout,
    sourceSha: sha,
    checkRuns: passed(),
    nextDir,
    builtFromCheckout: true,
    deploymentId: "dpl_NewMainSiteDeploy1234",
    previousKnownGoodDeploymentId: "dpl_PrevMainSiteGood5678",
    previousKnownGoodSha: PREV_SHA,
    strictRelease: true,
  });

  it("qualifies a verified merged SHA in CI mode without inventing live deploy state", () => {
    const evidence = qualifyMainSiteRelease({
      repoRoot: checkout,
      sourceSha: sha,
      checkRuns: { check_runs: passed().check_runs.slice(0, 1) },
    });

    assert.equal(evidence.promotable, true);
    assert.equal(evidence.strict_ready, false);
    assert.equal(evidence.source_sha, sha);
    assert.deepEqual(evidence.release_approvers, ["anaswaleedtahir", "zubayr-ahmad"]);
    assert.equal(
      evidence.live_qualification_policy,
      "existing_approved_test_accounts_where_configured_no_paid_calls"
    );
    assert.equal(evidence.advisory_checks["pricing-handoff"], "not_run");
    assert.equal(evidence.target.canonical_origin, CANONICAL_ORIGIN);
    assert.equal(evidence.target.vercel_project_name, EXPECTED_VERCEL_PROJECT_NAME);
    assert.equal(evidence.target.vercel_project_id, EXPECTED_VERCEL_PROJECT_ID);
    assert.equal(evidence.target.deployment_id, null);
    assert.equal(evidence.target.previous_known_good_deployment_id, null);
    assert.equal(evidence.target.git_integration_status, "unverified");
    assert.equal(evidence.site_config.api_origin, DEFAULT_PRODUCTION_API_ORIGIN);
    assert.equal(evidence.runtime_pins.node, "22.24.0");
    assert.ok(evidence.contract_pin?.revision?.length === 40);
    assert.ok(evidence.open_risks.length >= 3);
  });

  it("qualifies a strict release with built .next/ artifact and operator rollback evidence", () => {
    makeTempWorkspace((dir) => {
      const nextDir = makeSyntheticNextDir(dir);
      const evidence = qualifyMainSiteRelease(strictInput(nextDir));

      assert.equal(evidence.promotable, true);
      assert.equal(evidence.strict_ready, true);
      assert.equal(evidence.artifact.qualified, true);
      assert.equal(evidence.artifact.build_id, "build-12345");
      assert.match(evidence.artifact.artifact_sha256, /^[0-9a-f]{64}$/);
    });
  });

  it("rejects failed, cancelled, skipped, foreign, or missing main-site-verify even when the advisory handoff passed", () => {
    const verify = (extra) => passed({ "main-site-verify": extra });
    for (const checkRuns of [
      verify({ conclusion: "failure" }),
      verify({ conclusion: "cancelled" }),
      verify({ conclusion: "skipped" }),
      verify({ status: "in_progress", conclusion: null }),
      verify({ head_sha: PREV_SHA }),
      verify({ app: { slug: "another-app" } }),
      { check_runs: passed().check_runs.slice(1) },
      null,
    ]) {
      const evidence = qualifyMainSiteRelease({ repoRoot: checkout, sourceSha: sha, checkRuns });
      assert.equal(evidence.promotable, false, `Expected failure for ${JSON.stringify(checkRuns)}`);
      assert.equal(evidence.all_required_checks_passed, false);
    }
  });

  it("requires release evidence from main for a strict release", () => {
    makeTempWorkspace((dir) => {
      const input = strictInput(makeSyntheticNextDir(dir));
      input.checkRuns = passed({ "Release evidence (main)": { conclusion: "skipped" } });
      const evidence = qualifyMainSiteRelease(input);
      assert.equal(evidence.promotable, false);
      assert.ok(evidence.errors.some((err) => err.includes("Release evidence (main): conclusion=skipped")));
    });
  });

  it("rejects a revision that is not the checked-out commit", () => {
    for (const sourceSha of [VALID_SHA, "main", "", null]) {
      const evidence = qualifyMainSiteRelease({ repoRoot: checkout, sourceSha, checkRuns: runsFor(sourceSha) });
      assert.equal(evidence.promotable, false, `Expected failure for ${sourceSha}`);
    }
  });

  it("rejects a strict release from an edited checkout or an artifact it did not build", () => {
    makeTempWorkspace((dir) => {
      const input = strictInput(makeSyntheticNextDir(dir));
      const errorsWith = (rel) => {
        writeFileSync(path.join(checkout, rel), "CLIPINSIGHTS_API_URL=http://localhost:1\n");
        try {
          return qualifyMainSiteRelease(input).errors.join("\n");
        } finally {
          rmSync(path.join(checkout, rel));
        }
      };
      assert.match(errorsWith("lib/extra.ts"), /without local changes/);
      assert.match(errorsWith(".env.local"), /without local \.env files/);
      assert.match(qualifyMainSiteRelease({ ...input, builtFromCheckout: false }).errors.join("\n"), /--build-release/);
    });
  });

  it("rejects loopback, .invalid, non-https, path-bearing, or frontend CLIPINSIGHTS_API_URL", () => {
    for (const badApi of [
      "http://127.0.0.1:4000",
      "http://localhost:8000",
      "https://api.validation.invalid",
      "https://clipinsights-159611886407.europe-west1.run.app/api",
      "http://clipinsights-159611886407.europe-west1.run.app",
      "https://clipinsights.org",
      "https://app.clipinsights.org",
      "https://user:pass@api.clipinsights.org",
    ]) {
      const res = validateReleaseApiOrigin(badApi);
      assert.equal(res.valid, false, `Expected CLIPINSIGHTS_API_URL rejection for ${badApi}`);
    }
  });

  it("rejects cross-target web-app origin/project, secret env vars, and incomplete strict release", () => {
    const wrongOrigin = qualifyMainSiteRelease({
      repoRoot: checkout,
      sourceSha: sha,
      checkRuns: passed(),
      targetOrigin: "https://app.clipinsights.org",
    });
    assert.equal(wrongOrigin.promotable, false);
    assert.ok(wrongOrigin.errors.some((err) => err.includes("Cross-target")));

    const wrongProjectName = qualifyMainSiteRelease({
      repoRoot: checkout,
      sourceSha: sha,
      checkRuns: passed(),
      vercelProjectName: "zubayr-ahmad/clip-insights-fe",
    });
    assert.equal(wrongProjectName.promotable, false);
    assert.ok(wrongProjectName.errors.some((err) => err.includes("Cross-target")));

    const wrongProjectId = qualifyMainSiteRelease({
      repoRoot: checkout,
      sourceSha: sha,
      checkRuns: passed(),
      vercelProjectId: "prj_DifferentProjectId123",
    });
    assert.equal(wrongProjectId.promotable, false);
    assert.ok(wrongProjectId.errors.some((err) => err.includes("Cross-target mismatch")));

    const leakedSecretEnv = qualifyMainSiteRelease({
      repoRoot: checkout,
      sourceSha: sha,
      checkRuns: passed(),
      extraEnvNames: ["DATABASE_URL", "GOOGLE_CLIENT_SECRET"],
    });
    assert.equal(leakedSecretEnv.promotable, false);
    assert.ok(leakedSecretEnv.errors.some((err) => err.includes("secret environment")));

    const incompleteStrict = qualifyMainSiteRelease({
      repoRoot: checkout,
      sourceSha: sha,
      checkRuns: passed(),
      strictRelease: true,
    });
    assert.equal(incompleteStrict.promotable, false);
    assert.ok(incompleteStrict.errors.some((err) => err.includes("--build-release")));
    assert.ok(incompleteStrict.errors.some((err) => err.includes("rollback Vercel deployment ID")));
  });

  it("rejects empty, hollow, incomplete or unfixed .next artifacts", () => {
    const write = (next, name, body) =>
      writeFileSync(path.join(next, name), typeof body === "string" ? body : JSON.stringify(body));
    const loopback = 'fetch("http://127.0.0.1:9/plans")';
    const cases = [
      ["no BUILD_ID", /missing BUILD_ID/, (next) => rmSync(path.join(next, "BUILD_ID"))],
      ["an empty BUILD_ID", /missing BUILD_ID/, (next) => write(next, "BUILD_ID", "\n")],
      ["no compiled redirects", /\/privacy-policy/, (next) => write(next, "routes-manifest.json", { version: 3, redirects: [] })],
      ["an unreadable manifest", /Invalid \.next\/build-manifest/, (next) => write(next, "build-manifest.json", "{")],
      ["only the manifests", /missing server\/app\/page\.js/, (next) => rmSync(path.join(next, "server/app"), { recursive: true })],
      ["no server directory", /missing server\/app-paths-manifest\.json/, (next) => rmSync(path.join(next, "server"), { recursive: true })],
      ["empty server code", /missing server\/app\/page\.js/, (next) => write(next, "server/app/page.js", "")],
      [
        "a route of this checkout left out",
        /no server code for app\/pricing\/page/,
        (next) => write(next, "server/app-paths-manifest.json", { "/page": "app/page.js" }),
      ],
      ["a missing traced chunk", /missing server\/chunks\/1\.js/, (next) => rmSync(path.join(next, "server/chunks/1.js"))],
      ["a missing required server file", /missing server\/pages-manifest\.json/, (next) => rmSync(path.join(next, "server/pages-manifest.json"))],
      ["a missing rendered page", /missing server\/app\/index\.html/, (next) => rmSync(path.join(next, "server/app/index.html"))],
      ["a missing rendered file", /missing server\/app\/robots\.txt\.body/, (next) => rmSync(path.join(next, "server/app/robots.txt.body"))],
      ["a missing browser bundle", /missing static\/chunks\/main-app-1\.js/, (next) => rmSync(path.join(next, "static/chunks/main-app-1.js"))],
      ["a missing page script", /missing static\/chunks\/app\/\[slug\]\/page-1\.js/, (next) => rmSync(path.join(next, "static/chunks/app/[slug]/page-1.js"))],
      ["no browser bundle listed", /lists no browser bundle/, (next) => write(next, "build-manifest.json", {})],
      ["server code without the production API", /production API origin/, (next) => write(next, "server/app/pricing/page.js", "void 0;")],
      ["a loopback URL in server code", /page\.js contains a loopback/, (next) => write(next, "server/app/page.js", loopback)],
      ["a loopback URL in an extra file", /extra\.js contains a loopback/, (next) => write(next, "server/extra.js", loopback)],
      ["an escaped test URL in a manifest", /prerender-manifest\.json contains a loopback/, (next) => write(next, "prerender-manifest.json", '{"x":"https:\\/\\/api.validation.invalid"}')],
      ["a symbolic link", /link or special file/, (next) => symlinkSync("/etc/hosts", path.join(next, "server/hosts"))],
    ];
    for (const [label, message, damage] of cases) {
      makeTempWorkspace((dir) => {
        const nextDir = makeSyntheticNextDir(dir);
        damage(nextDir);
        const evidence = qualifyMainSiteRelease(strictInput(nextDir));
        assert.equal(evidence.strict_ready, false, label);
        assert.match(evidence.errors.join("\n"), message, label);
      });
    }
  });

  it("changes the artifact hash with any deployed file, and only with those", () => {
    makeTempWorkspace((dir) => {
      const nextDir = makeSyntheticNextDir(dir);
      const hash = () => qualifyMainSiteRelease(strictInput(nextDir)).artifact.artifact_sha256;
      const original = hash();
      writeFileSync(path.join(nextDir, "cache/fetch-cache/2"), "x");
      assert.equal(hash(), original);
      const hashes = ["server/chunks/1.js", "static/chunks/main-app-1.js", "server/new.js"].map((name) => {
        writeFileSync(path.join(nextDir, name), "void 1;");
        return hash();
      });
      assert.equal(new Set([original, ...hashes]).size, 4);
    });
  });

  it("rejects tampered contract lock files", () => {
    makeTempWorkspace((dir) => {
      const sourceSha = makeCheckout(dir);
      writeFileSync(path.join(dir, "contracts/http/public_catalog.json"), '{"tampered":true}\n', "utf8");
      const res = qualifyMainSiteRelease({ repoRoot: dir, sourceSha, checkRuns: runsFor(sourceSha) });
      assert.equal(res.promotable, false);
      assert.ok(res.errors.some((err) => err.includes("Contract digest mismatch")));
    });
  });

  describe("command line", () => {
    // `gh` is a stub that answers for the fixture revision only, as GitHub would.
    const runCli = (dir, checkRuns, args) => {
      const bin = path.join(dir, "bin");
      mkdirSync(bin);
      writeFileSync(path.join(dir, "checks.json"), JSON.stringify([checkRuns]));
      writeFileSync(
        path.join(bin, "gh"),
        `#!/bin/sh
case "$*" in
  *"--hostname github.com"*"repos/Clip-Insights/main-site/commits/${sha}/check-runs"*) cat "${dir}/checks.json" ;;
  *) echo "gh: No commit found for SHA (HTTP 422)" >&2; exit 1 ;;
esac
`,
        { mode: 0o755 }
      );
      const run = spawnSync(
        process.execPath,
        [path.join(checkout, "scripts/release-qualify.mjs"), "--json", path.join(dir, "evidence.json"),
          "--summary", path.join(dir, "summary.md"), ...args],
        { encoding: "utf8", env: { ...CLEAN_ENV, PATH: `${bin}:${process.env.PATH}`, MAIN_SITE_VERIFY_RESULT: "success" } }
      );
      const read = (name, parse) => {
        try { return parse(readFileSync(path.join(dir, name), "utf8")); } catch { return null; }
      };
      return { ...run, evidence: read("evidence.json", JSON.parse), summary: read("summary.md", String) };
    };

    it("records the results GitHub reports for the revision", () => {
      makeTempWorkspace((dir) => {
        const run = runCli(dir, passed(), ["--sha", sha]);
        assert.equal(run.status, 0, run.stderr);
        assert.deepEqual(run.evidence.required_checks["main-site-verify"], { result: "success", passed: true, check_run_id: 1 });
        assert.equal(run.evidence.advisory_checks["pricing-handoff"], "success");
      });
    });

    it("exits non-zero when the required check failed while still writing the evidence", () => {
      makeTempWorkspace((dir) => {
        const run = runCli(dir, passed({ "main-site-verify": { conclusion: "failure" } }), ["--sha", sha]);
        assert.equal(run.status, 1);
        assert.equal(run.evidence.promotable, false);
        assert.match(run.summary, /HELD \(release blocked\)/);
      });
    });

    it("holds a revision GitHub does not have, whatever the environment claims", () => {
      makeTempWorkspace((dir) => {
        const run = runCli(dir, passed(), ["--sha", VALID_SHA]);
        assert.equal(run.status, 1);
        assert.equal(run.evidence.all_required_checks_passed, false);
        assert.match(run.stderr, /No commit found/);
      });
    });

    it("does not accept typed check results", () => {
      makeTempWorkspace((dir) => {
        const run = runCli(dir, { check_runs: [] }, ["--sha", sha, "--verify-result", "success"]);
        assert.equal(run.status, 2);
        assert.match(run.stderr, /Unexpected argument: --verify-result/);
      });
    });
  });
});

describe("L2 scheduled advisory checks and offline read-only live probe (main-site)", () => {
  it("refuses unapproved non-loopback hosts before making any network request", () => {
    assert.throws(() => validateLiveOrigin("https://evil.example.net"), /unapproved host/);
    assert.throws(() => validateLiveOrigin("https://app.clipinsights.org"), /unapproved host/);
    assert.throws(() => validateLiveOrigin("http://clipinsights.org"), /must use https/);
    assert.equal(validateLiveOrigin("https://clipinsights.org"), "https://clipinsights.org");
    assert.equal(validateLiveOrigin("http://127.0.0.1:4124"), "http://127.0.0.1:4124");
  });

  it("passes against a healthy loopback public site and www redirect server", async () => {
    await withLoopbackServer(createHealthySiteHandler(), async (origin) => {
      await withLoopbackServer(
        (_req, res) => {
          res.writeHead(308, { location: "https://clipinsights.org/" });
          res.end();
        },
        async (wwwOrigin) => {
          const report = await runMainSiteLiveCheck({
            repoRoot: REPO_ROOT,
            origin,
            wwwOrigin,
            timeoutMs: 2000,
          });
          assert.equal(report.ok, true);
          assert.equal(report.read_only, true);
          assert.ok(report.request_count <= report.max_requests);
        }
      );
    });
  });

  it("separates Cloud Run pricing outage (upstream_backend_availability) from site regressions", async () => {
    await withLoopbackServer(
      createHealthySiteHandler({
        pricingAnnualBody: "<h1>Pricing</h1><p>Plan details are temporarily unavailable.</p>",
      }),
      async (origin) => {
        const report = await runMainSiteLiveCheck({
          repoRoot: REPO_ROOT,
          origin,
          wwwOrigin: null,
          timeoutMs: 2000,
        });
        assert.equal(report.ok, false);
        assert.deepEqual(report.failure_categories, ["upstream_backend_availability"]);
      }
    );

    await withLoopbackServer(
      createHealthySiteHandler({
        pricingAnnualBody:
          '<h1>Pricing</h1><section aria-labelledby="plan-pro"><a href="https://app.clipinsights.org/signup?plan=pro&amp;billing=monthly">Wrong cycle</a></section>',
      }),
      async (origin) => {
        const report = await runMainSiteLiveCheck({
          repoRoot: REPO_ROOT,
          origin,
          wwwOrigin: null,
          timeoutMs: 2000,
        });
        assert.equal(report.ok, false);
        assert.deepEqual(report.failure_categories, ["site_regression"]);
      }
    );
  });

  it("catches broken legacy redirects and wrong canonical URLs as site_regression", async () => {
    await withLoopbackServer(
      createHealthySiteHandler({
        overrideRedirect: { "/privacy-policy": { status: 200, body: "wrong" } },
      }),
      async (origin) => {
        const report = await runMainSiteLiveCheck({
          repoRoot: REPO_ROOT,
          origin,
          wwwOrigin: null,
          timeoutMs: 2000,
        });
        assert.equal(report.ok, false);
        assert.deepEqual(report.failure_categories, ["site_regression"]);
      }
    );

    await withLoopbackServer(
      createHealthySiteHandler({
        overrideCanonical: { "/pricing": "https://app.clipinsights.org/pricing" },
      }),
      async (origin) => {
        const report = await runMainSiteLiveCheck({
          repoRoot: REPO_ROOT,
          origin,
          wwwOrigin: null,
          timeoutMs: 2000,
        });
        assert.equal(report.ok, false);
        assert.deepEqual(report.failure_categories, ["site_regression"]);
      }
    );
  });

  it("keeps scheduled-advisory.yml strictly separated from required PR workflows", () => {
    const advisory = readFileSync(
      path.join(REPO_ROOT, ".github/workflows/scheduled-advisory.yml"),
      "utf8"
    );
    assert.match(advisory, /schedule:/);
    assert.match(advisory, /workflow_dispatch:/);
    assert.doesNotMatch(advisory, /\bpull_request\b/);
    assert.doesNotMatch(advisory, /\bmerge_group\b/);
    assert.match(advisory, /contents:\s*read/);
    assert.doesNotMatch(advisory, /name:\s*main-site-verify\b/);
    assert.match(advisory, /steps\.audit\.outcome\s*!=\s*'success'/);

    const verify = readFileSync(path.join(REPO_ROOT, ".github/workflows/verify.yml"), "utf8");
    assert.match(verify, /release-evidence:/);
    assert.match(verify, /needs:\s*\[main-site-verify\]/);
    assert.match(verify, /steps\.qualify\.outcome\s*!=\s*'success'/);
  });
});
