// Offline positive and negative tests for main-site L1 release qualification
// and L2 scheduled read-only availability checks.
// Zero external network requests: live probes are tested strictly against loopback 127.0.0.1.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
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

function makeTempWorkspace(fn) {
  const dir = mkdtempSync(path.join(tmpdir(), "clipinsights-mainsite-release-test-"));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function makeSyntheticNextDir(baseDir, { buildId = "build-12345", routesManifest } = {}) {
  const nextDir = path.join(baseDir, ".next");
  mkdirSync(nextDir, { recursive: true });
  if (buildId !== null) {
    writeFileSync(path.join(nextDir, "BUILD_ID"), `${buildId}\n`, "utf8");
  }
  const redirects = JSON.parse(readFileSync(path.join(REPO_ROOT, "redirects.json"), "utf8"));
  writeFileSync(
    path.join(nextDir, "routes-manifest.json"),
    JSON.stringify(routesManifest ?? { version: 3, redirects }, null, 2),
    "utf8"
  );
  writeFileSync(
    path.join(nextDir, "prerender-manifest.json"),
    JSON.stringify({ version: 4, routes: { "/": {} } }, null, 2),
    "utf8"
  );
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
  it("qualifies a verified merged SHA in CI mode without inventing live deploy state", () => {
    const evidence = qualifyMainSiteRelease({
      repoRoot: REPO_ROOT,
      sourceSha: VALID_SHA,
      checkResults: { "main-site-verify": "success" },
    });

    assert.equal(evidence.promotable, true);
    assert.equal(evidence.strict_ready, false);
    assert.equal(evidence.source_sha, VALID_SHA);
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
      const evidence = qualifyMainSiteRelease({
        repoRoot: REPO_ROOT,
        sourceSha: VALID_SHA,
        checkResults: { "main-site-verify": "success" },
        nextDir,
        deploymentId: "dpl_NewMainSiteDeploy1234",
        previousKnownGoodDeploymentId: "dpl_PrevMainSiteGood5678",
        previousKnownGoodSha: PREV_SHA,
        strictRelease: true,
      });

      assert.equal(evidence.promotable, true);
      assert.equal(evidence.strict_ready, true);
      assert.equal(evidence.artifact.qualified, true);
      assert.equal(evidence.artifact.build_id, "build-12345");
      assert.match(evidence.artifact.artifact_sha256, /^[0-9a-f]{64}$/);
    });
  });

  it("rejects failed, cancelled, skipped, or missing main-site-verify even when advisory handoff passed", () => {
    for (const status of ["failure", "cancelled", "skipped", "", undefined]) {
      const evidence = qualifyMainSiteRelease({
        repoRoot: REPO_ROOT,
        sourceSha: VALID_SHA,
        checkResults: { "main-site-verify": status },
        advisoryResults: { "pricing-handoff": "success" },
      });
      assert.equal(evidence.promotable, false, `Expected failure for main-site-verify=${status}`);
      assert.equal(evidence.all_required_checks_passed, false);
    }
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
      repoRoot: REPO_ROOT,
      sourceSha: VALID_SHA,
      checkResults: { "main-site-verify": "success" },
      targetOrigin: "https://app.clipinsights.org",
    });
    assert.equal(wrongOrigin.promotable, false);
    assert.ok(wrongOrigin.errors.some((err) => err.includes("Cross-target")));

    const wrongProjectName = qualifyMainSiteRelease({
      repoRoot: REPO_ROOT,
      sourceSha: VALID_SHA,
      checkResults: { "main-site-verify": "success" },
      vercelProjectName: "zubayr-ahmad/clip-insights-fe",
    });
    assert.equal(wrongProjectName.promotable, false);
    assert.ok(wrongProjectName.errors.some((err) => err.includes("Cross-target")));

    const wrongProjectId = qualifyMainSiteRelease({
      repoRoot: REPO_ROOT,
      sourceSha: VALID_SHA,
      checkResults: { "main-site-verify": "success" },
      vercelProjectId: "prj_DifferentProjectId123",
    });
    assert.equal(wrongProjectId.promotable, false);
    assert.ok(wrongProjectId.errors.some((err) => err.includes("Cross-target mismatch")));

    const leakedSecretEnv = qualifyMainSiteRelease({
      repoRoot: REPO_ROOT,
      sourceSha: VALID_SHA,
      checkResults: { "main-site-verify": "success" },
      extraEnvNames: ["DATABASE_URL", "GOOGLE_CLIENT_SECRET"],
    });
    assert.equal(leakedSecretEnv.promotable, false);
    assert.ok(leakedSecretEnv.errors.some((err) => err.includes("secret environment")));

    const incompleteStrict = qualifyMainSiteRelease({
      repoRoot: REPO_ROOT,
      sourceSha: VALID_SHA,
      checkResults: { "main-site-verify": "success" },
      strictRelease: true,
    });
    assert.equal(incompleteStrict.promotable, false);
    assert.ok(incompleteStrict.errors.some((err) => err.includes("--next-dir")));
    assert.ok(incompleteStrict.errors.some((err) => err.includes("rollback Vercel deployment ID")));
  });

  it("rejects broken .next artifacts (missing BUILD_ID, leaked loopback host, missing compiled redirects)", () => {
    makeTempWorkspace((dir) => {
      const noBuildId = makeSyntheticNextDir(dir, { buildId: null });
      const res = qualifyMainSiteRelease({
        repoRoot: REPO_ROOT,
        sourceSha: VALID_SHA,
        checkResults: { "main-site-verify": "success" },
        nextDir: noBuildId,
      });
      assert.equal(res.promotable, false);
      assert.ok(res.errors.some((err) => err.includes("missing BUILD_ID")));
    });

    makeTempWorkspace((dir) => {
      const missingRedirect = makeSyntheticNextDir(dir, {
        routesManifest: { version: 3, redirects: [] },
      });
      const res = qualifyMainSiteRelease({
        repoRoot: REPO_ROOT,
        sourceSha: VALID_SHA,
        checkResults: { "main-site-verify": "success" },
        nextDir: missingRedirect,
      });
      assert.equal(res.promotable, false);
      assert.ok(res.errors.some((err) => err.includes("/privacy-policy")));
    });

    makeTempWorkspace((dir) => {
      const loopbackLeak = makeSyntheticNextDir(dir, {
        routesManifest: {
          version: 3,
          redirects: [
            { source: "/privacy-policy", destination: "/privacy" },
            { source: "/terms-and-conditions", destination: "/terms" },
          ],
          note: "http://127.0.0.1:4567",
        },
      });
      const res = qualifyMainSiteRelease({
        repoRoot: REPO_ROOT,
        sourceSha: VALID_SHA,
        checkResults: { "main-site-verify": "success" },
        nextDir: loopbackLeak,
      });
      assert.equal(res.promotable, false);
      assert.ok(res.errors.some((err) => err.includes("loopback")));
    });

    makeTempWorkspace((dir) => {
      const prerenderLeak = makeSyntheticNextDir(dir);
      writeFileSync(
        path.join(prerenderLeak, "prerender-manifest.json"),
        JSON.stringify({ version: 4, routes: { "/pricing": { dataRoute: "https://api.validation.invalid" } } }),
        "utf8"
      );
      const res = qualifyMainSiteRelease({
        repoRoot: REPO_ROOT,
        sourceSha: VALID_SHA,
        checkResults: { "main-site-verify": "success" },
        nextDir: prerenderLeak,
      });
      assert.equal(res.promotable, false);
      assert.ok(res.errors.some((err) => err.includes("prerender-manifest.json")));
    });
  });

  it("rejects tampered contract lock files and exits non-zero via CLI on failed checks", () => {
    makeTempWorkspace((dir) => {
      for (const rel of [".nvmrc", "package.json", ".tool-versions", "redirects.json", "contracts"]) {
        cpSync(path.join(REPO_ROOT, rel), path.join(dir, rel), { recursive: true });
      }
      mkdirSync(path.join(dir, "lib"), { recursive: true });
      cpSync(path.join(REPO_ROOT, "lib/site.ts"), path.join(dir, "lib/site.ts"));
      writeFileSync(path.join(dir, "contracts/http/public_catalog.json"), '{"tampered":true}\n', "utf8");
      const res = qualifyMainSiteRelease({
        repoRoot: dir,
        sourceSha: VALID_SHA,
        checkResults: { "main-site-verify": "success" },
      });
      assert.equal(res.promotable, false);
      assert.ok(res.errors.some((err) => err.includes("Contract digest mismatch")));
    });

    makeTempWorkspace((dir) => {
      const jsonPath = path.join(dir, "evidence.json");
      const summaryPath = path.join(dir, "summary.md");
      const run = spawnSync(
        process.execPath,
        [
          path.join(REPO_ROOT, "scripts/release-qualify.mjs"),
          "--sha",
          VALID_SHA,
          "--verify-result",
          "failure",
          "--json",
          jsonPath,
          "--summary",
          summaryPath,
        ],
        { encoding: "utf8" }
      );
      assert.equal(run.status, 1);
      const written = JSON.parse(readFileSync(jsonPath, "utf8"));
      assert.equal(written.promotable, false);
      const summary = readFileSync(summaryPath, "utf8");
      assert.match(summary, /HELD \(release blocked\)/);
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
