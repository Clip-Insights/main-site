#!/usr/bin/env node
// Executable release evidence and qualification for Clip-Insights/main-site (Vercel).
// Ties the checked-out SHA to the check runs GitHub recorded for it, runtime/contract pins,
// distinct Vercel project target checks, redirects/canonical invariants, and optional
// built .next/ artifact inspection. Check results are read from GitHub; nobody can type
// them in. Never invents live provider status or deploy evidence.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REPOSITORY = "Clip-Insights/main-site";
export const CANONICAL_ORIGIN = "https://clipinsights.org";
export const WWW_ORIGIN = "https://www.clipinsights.org";
export const EXPECTED_APP_ORIGIN = "https://app.clipinsights.org";
export const DEFAULT_PRODUCTION_API_ORIGIN = "https://clipinsights-159611886407.europe-west1.run.app";

// Documented in docs/DEPLOYMENT_STATUS.md (25 October 2026).
export const EXPECTED_VERCEL_PROJECT_NAME = "zubayr-ahmads-projects/clip-insights-main-site";
export const EXPECTED_VERCEL_PROJECT_ID = "prj_EluXZfdq4C30qPF7PdSp4WLy6fvF";
export const HISTORICAL_BASELINE_2026_10_25 = Object.freeze({
  recorded_date: "2026-10-25",
  deployment_id: "dpl_9r2VBn1jiQexE8UyEq7vHxC2PeK9",
  source_sha: "627a8614bc7826994d12218e47effef7b8b747c9",
});

export const REQUIRED_CHECKS = ["main-site-verify"];
// Runs on main only, after the required check. A strict release needs it as well.
export const RELEASE_EVIDENCE_CHECK = "Release evidence (main)";
export const PROMOTION_CHECKS = [...REQUIRED_CHECKS, RELEASE_EVIDENCE_CHECK];
// Reported with the evidence, never required.
const ADVISORY_CHECK = "Pro annual handoff (advisory)";
export const RELEASE_APPROVERS = ["anaswaleedtahir", "zubayr-ahmad"];
export const LIVE_QUALIFICATION_POLICY =
  "existing_approved_test_accounts_where_configured_no_paid_calls";
export const REQUIRED_LEGACY_REDIRECTS = [
  { source: "/privacy-policy", destination: "/privacy" },
  { source: "/terms-and-conditions", destination: "/terms" },
];

const FORBIDDEN_CROSS_TARGET_ORIGINS = ["https://app.clipinsights.org"];
const FORBIDDEN_PROJECT_NAME_MARKERS = ["clip-insights-fe", "web-app"];
const FORBIDDEN_API_HOSTS =
  /(^|\.)(localhost|test|example|invalid)\.?$|^127\.|^0\.0\.0\.0$|^\[::1?\]$|(^|\.)example\.(com|net|org)\.?$/i;
const FORBIDDEN_SECRET_ENV_RE =
  /(SECRET|TOKEN|PASSWORD|PRIVATE_KEY|DATABASE_URL|API_KEY|SERVICE_ACCOUNT|PADDLE_API|OPENAI)/i;

// Build output that Next.js neither serves nor runs.
const NOT_DEPLOYED = ["cache", "dev", "diagnostics", "lock", "trace", "trace-build", "types"];
// A build missing any of these cannot start, whatever its own file list says.
const CORE_BUILD_FILES = [
  "BUILD_ID", "routes-manifest.json", "prerender-manifest.json", "build-manifest.json",
  "app-path-routes-manifest.json", "required-server-files.json", "server/app-paths-manifest.json",
  "server/middleware-manifest.json", "server/webpack-runtime.js",
];
const TEST_HOST_URL =
  /https?:(?:\\?\/){2}(?:localhost|127\.|0\.0\.0\.0|\[::1\]|[\w-]+(?:\.[\w-]+)*\.(?:invalid|test)\b)/;

const SHA_RE = /^[0-9a-f]{40}$/;
const VERCEL_PROJECT_ID_RE = /^prj_[A-Za-z0-9]{10,}$/;
const VERCEL_DEPLOYMENT_ID_RE = /^dpl_[A-Za-z0-9]{10,}$/;

function sha256(text) {
  return createHash("sha256").update(text).digest("hex");
}

// The newest GitHub Actions run of each required check has to have passed on the exact SHA.
export function evaluateCheckRunsGate(checkRunsPayload, expectedSha, required = PROMOTION_CHECKS) {
  const pages = Array.isArray(checkRunsPayload) ? checkRunsPayload : [checkRunsPayload];
  const allRuns = [];
  for (const page of pages) {
    if (page && Array.isArray(page.check_runs)) {
      allRuns.push(...page.check_runs);
    }
  }

  const evaluated = required.map((name) => {
    const matching = allRuns
      .filter(
        (run) =>
          run &&
          run.name === name &&
          (run.app?.slug ?? "") === "github-actions" &&
          run.head_sha === expectedSha &&
          typeof run.id === "number" &&
          Number.isFinite(run.id) &&
          run.id > 0
      )
      .sort((a, b) => a.id - b.id);
    const latest = matching.at(-1);
    if (!latest) {
      return { name, ok: false, reason: "missing" };
    }
    if (latest.status !== "completed") {
      return { name, ok: false, reason: `status=${latest.status ?? "unknown"}` };
    }
    if (latest.conclusion !== "success") {
      return { name, ok: false, reason: `conclusion=${latest.conclusion ?? "none"}` };
    }
    return {
      name,
      ok: true,
      id: latest.id,
      status: latest.status,
      conclusion: latest.conclusion,
    };
  });

  const failed = evaluated.filter((item) => !item.ok);
  return {
    ok: failed.length === 0,
    checks: evaluated,
    failures: failed.map((item) => `${item.name}: ${item.reason}`),
  };
}

// Asks GitHub which checks ran on a revision. GitHub answers with an error for a SHA it
// does not have, so this also proves that the revision was pushed.
export function fetchCheckRuns(sha) {
  if (!SHA_RE.test(sha ?? "")) return { payload: null, error: null };
  try {
    const output = execFileSync(
      "gh",
      [
        "api", "--hostname", "github.com", "--paginate", "--slurp",
        `repos/${REPOSITORY}/commits/${sha}/check-runs?per_page=100`,
      ],
      { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] }
    );
    return { payload: JSON.parse(output), error: null };
  } catch (error) {
    const reason = String(error?.stderr || error?.message || error).trim().split("\n")[0];
    return { payload: null, error: `Could not read check runs for ${sha} from GitHub: ${reason}` };
  }
}

// The pins, configuration and build all come from the checkout, so it has to be the revision
// being qualified. A strict release also allows no local edits or local dotenv files.
export function inspectCheckout(repoRoot, sourceSha, { strict = false } = {}) {
  if (!SHA_RE.test(sourceSha ?? "")) {
    return [`Invalid merged source SHA "${sourceSha ?? ""}" (expected 40 lowercase hex characters).`];
  }
  const head = git(repoRoot, ["rev-parse", "HEAD"]);
  if (head !== sourceSha) {
    return [`Source SHA ${sourceSha} is not the checked-out revision (${head || "no Git checkout"}).`];
  }
  if (!strict) return [];
  const edits = git(repoRoot, ["status", "--porcelain", "--untracked-files=all"]);
  const dotenv = git(repoRoot, ["ls-files", "--others", "--ignored", "--exclude-standard", "--", ".env*"]);
  return [
    ...(edits === "" ? [] : ["Strict release qualification requires a checkout without local changes."]),
    ...(dotenv === "" ? [] : ["Strict release qualification requires a checkout without local .env files."]),
  ];
}

export function validateReleaseApiOrigin(apiUrl) {
  const errors = [];
  if (!apiUrl || typeof apiUrl !== "string") {
    return { valid: false, origin: null, errors: ["CLIPINSIGHTS_API_URL must be a non-empty https origin."] };
  }
  let parsed;
  try {
    parsed = new URL(apiUrl);
  } catch {
    return { valid: false, origin: null, errors: [`CLIPINSIGHTS_API_URL is not a valid URL ("${apiUrl}").`] };
  }
  if (parsed.username || parsed.password) {
    errors.push("CLIPINSIGHTS_API_URL must not contain credentials.");
  }
  if (parsed.protocol !== "https:") {
    errors.push(`CLIPINSIGHTS_API_URL must use https ("${apiUrl}").`);
  }
  if (apiUrl !== parsed.origin) {
    errors.push(`CLIPINSIGHTS_API_URL must be a bare origin without /api or path ("${apiUrl}").`);
  }
  if (FORBIDDEN_API_HOSTS.test(parsed.hostname)) {
    errors.push(`CLIPINSIGHTS_API_URL must not use a loopback, test, example, or .invalid host ("${parsed.hostname}").`);
  }
  if (parsed.origin === CANONICAL_ORIGIN || parsed.origin === EXPECTED_APP_ORIGIN) {
    errors.push(`CLIPINSIGHTS_API_URL must point to the backend API, not frontend origin ("${parsed.origin}").`);
  }
  return { valid: errors.length === 0, origin: errors.length === 0 ? parsed.origin : null, errors };
}

export function validateSiteTarget({
  targetOrigin = CANONICAL_ORIGIN,
  vercelProjectName = EXPECTED_VERCEL_PROJECT_NAME,
  vercelProjectId = EXPECTED_VERCEL_PROJECT_ID,
  deploymentId = null,
  previousKnownGoodDeploymentId = null,
  previousKnownGoodSha = null,
  extraEnvNames = [],
}) {
  const errors = [];

  let normalizedOrigin = targetOrigin;
  try {
    const parsed = new URL(targetOrigin);
    if (parsed.protocol !== "https:" || targetOrigin !== parsed.origin) {
      errors.push(`Target origin must be a bare https origin (received "${targetOrigin}").`);
    } else {
      normalizedOrigin = parsed.origin;
    }
  } catch {
    errors.push(`Target origin is not a valid URL ("${targetOrigin}").`);
  }

  if (FORBIDDEN_CROSS_TARGET_ORIGINS.includes(normalizedOrigin)) {
    errors.push(`Cross-target error: "${normalizedOrigin}" belongs to web-app, not main-site.`);
  } else if (normalizedOrigin !== CANONICAL_ORIGIN) {
    errors.push(`Unexpected main-site target origin "${normalizedOrigin}" (expected "${CANONICAL_ORIGIN}").`);
  }

  const lowerProjectName = String(vercelProjectName ?? "").toLowerCase();
  if (FORBIDDEN_PROJECT_NAME_MARKERS.some((marker) => lowerProjectName.includes(marker))) {
    errors.push(`Cross-target error: Vercel project "${vercelProjectName}" belongs to web-app, not main-site.`);
  } else if (vercelProjectName !== EXPECTED_VERCEL_PROJECT_NAME) {
    errors.push(
      `Unexpected Vercel project name "${vercelProjectName}" (expected "${EXPECTED_VERCEL_PROJECT_NAME}").`
    );
  }

  if (!vercelProjectId || !VERCEL_PROJECT_ID_RE.test(vercelProjectId)) {
    errors.push(`Malformed or missing Vercel project ID "${vercelProjectId ?? ""}".`);
  } else if (vercelProjectId !== EXPECTED_VERCEL_PROJECT_ID) {
    errors.push(
      `Cross-target mismatch: Vercel project ID "${vercelProjectId}" does not match documented main-site project "${EXPECTED_VERCEL_PROJECT_ID}".`
    );
  }

  if (deploymentId !== null && deploymentId !== undefined && deploymentId !== "") {
    if (!VERCEL_DEPLOYMENT_ID_RE.test(deploymentId)) {
      errors.push(`Malformed Vercel deployment ID "${deploymentId}" (expected dpl_*).`);
    }
  }

  if (
    previousKnownGoodDeploymentId !== null &&
    previousKnownGoodDeploymentId !== undefined &&
    previousKnownGoodDeploymentId !== ""
  ) {
    if (!VERCEL_DEPLOYMENT_ID_RE.test(previousKnownGoodDeploymentId)) {
      errors.push(
        `Malformed previous known-good deployment ID "${previousKnownGoodDeploymentId}" (expected dpl_*).`
      );
    }
  }

  if (previousKnownGoodSha !== null && previousKnownGoodSha !== undefined && previousKnownGoodSha !== "") {
    if (!SHA_RE.test(previousKnownGoodSha)) {
      errors.push(`Malformed previous known-good SHA "${previousKnownGoodSha}" (expected 40 lowercase hex chars).`);
    }
  }

  for (const name of extraEnvNames) {
    if (FORBIDDEN_SECRET_ENV_RE.test(String(name))) {
      errors.push(
        `Public site must not receive secret environment variables (found "${name}"); see DEPLOYMENT.md.`
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

export function inspectSiteConfig(repoRoot) {
  const errors = [];
  let redirectsSha256 = null;
  let redirectCount = 0;

  const sitePath = path.join(repoRoot, "lib/site.ts");
  if (!existsSync(sitePath)) {
    errors.push("Missing lib/site.ts.");
  } else {
    const siteSource = readFileSync(sitePath, "utf8");
    if (!siteSource.includes(`SITE_URL = "${CANONICAL_ORIGIN}"`)) {
      errors.push(`lib/site.ts must define SITE_URL = "${CANONICAL_ORIGIN}".`);
    }
    if (!siteSource.includes(`APP_URL = "${EXPECTED_APP_ORIGIN}"`)) {
      errors.push(`lib/site.ts must define APP_URL = "${EXPECTED_APP_ORIGIN}".`);
    }
  }

  const redirectsPath = path.join(repoRoot, "redirects.json");
  if (!existsSync(redirectsPath)) {
    errors.push("Missing redirects.json.");
  } else {
    try {
      const raw = readFileSync(redirectsPath, "utf8");
      redirectsSha256 = sha256(raw);
      const redirects = JSON.parse(raw);
      if (!Array.isArray(redirects) || redirects.length === 0) {
        errors.push("redirects.json must be a non-empty array.");
      } else {
        redirectCount = redirects.length;
        for (const req of REQUIRED_LEGACY_REDIRECTS) {
          const found = redirects.some(
            (entry) =>
              entry?.source === req.source &&
              entry?.destination === req.destination &&
              entry?.permanent === true
          );
          if (!found) {
            errors.push(`redirects.json is missing required permanent redirect ${req.source} -> ${req.destination}.`);
          }
        }
        for (const entry of redirects) {
          if (typeof entry?.destination !== "string" || !entry.destination.startsWith("/") || entry.destination.startsWith("//")) {
            errors.push(`redirects.json contains unsafe or off-origin destination "${entry?.destination}".`);
          }
        }
      }
    } catch (error) {
      errors.push(`Invalid redirects.json: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    redirects_sha256: redirectsSha256,
    redirect_count: redirectCount,
  };
}

function listFiles(root, skip = [], dir = "") {
  return readdirSync(path.join(root, dir), { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap((entry) => {
      const rel = dir ? `${dir}/${entry.name}` : entry.name;
      if (skip.includes(rel)) return [];
      return entry.isDirectory() ? listFiles(root, skip, rel) : [{ rel, regular: entry.isFile() }];
    });
}

// The routes app/ defines with page and route files, as Next.js names them in its manifests.
function sourceRoutes(repoRoot) {
  const appDir = path.join(repoRoot, "app");
  if (!existsSync(appDir)) return [];
  return listFiles(appDir)
    .map(({ rel }) => `/${rel}`.match(/^(.*\/(?:page|route))\.(?:tsx?|jsx?|mdx?)$/)?.[1])
    .filter(Boolean);
}

export function inspectNextBuildArtifact(nextDir, { repoRoot }) {
  const errors = [];
  if (!nextDir || !existsSync(nextDir) || !statSync(nextDir).isDirectory()) {
    return {
      qualified: false,
      mode: "invalid-next-directory",
      errors: [`Next.js build directory does not exist: "${nextDir ?? ""}".`],
      build_id: null,
      file_count: 0,
      artifact_sha256: null,
      manifest_digests: {},
    };
  }

  // Everything Next.js would serve or run is hashed and searched for test hosts.
  const files = new Map();
  for (const { rel, regular } of listFiles(nextDir, NOT_DEPLOYED)) {
    if (!regular) {
      errors.push(`Built .next/${rel} is a link or special file, so its content is not fixed.`);
      continue;
    }
    const body = readFileSync(path.join(nextDir, rel));
    files.set(rel, { digest: sha256(body), empty: body.toString("latin1").trim() === "" });
    const testUrl = body.toString("latin1").match(TEST_HOST_URL)?.[0];
    if (testUrl) errors.push(`Built .next/${rel} contains a loopback, .test or .invalid URL ("${testUrl}").`);
  }

  const missing = new Set();
  const need = (rel) => {
    if (!files.has(rel) || files.get(rel).empty) missing.add(rel);
  };
  const readManifest = (rel) => {
    need(rel);
    if (missing.has(rel)) return {};
    try {
      return JSON.parse(readFileSync(path.join(nextDir, rel), "utf8")) ?? {};
    } catch (error) {
      errors.push(`Invalid .next/${rel}: ${error instanceof Error ? error.message : String(error)}`);
      return {};
    }
  };

  CORE_BUILD_FILES.forEach(need);
  const buildId = files.has("BUILD_ID") ? readFileSync(path.join(nextDir, "BUILD_ID"), "utf8").trim() : null;

  const redirects = readManifest("routes-manifest.json").redirects;
  for (const required of REQUIRED_LEGACY_REDIRECTS) {
    const found =
      Array.isArray(redirects) &&
      redirects.some(
        (entry) => entry?.source === required.source && entry?.destination === required.destination
      );
    if (!found) {
      errors.push(
        `Built .next/routes-manifest.json is missing compiled redirect ${required.source} -> ${required.destination}.`
      );
    }
  }

  for (const file of readManifest("required-server-files.json").files ?? []) {
    need(String(file).replace(/^\.next\//, ""));
  }

  // Server code of every route, and of the routes this checkout defines in particular.
  const compiled = readManifest("server/app-paths-manifest.json");
  for (const file of Object.values(compiled)) need(`server/${file}`);
  for (const route of sourceRoutes(repoRoot)) {
    if (!Object.hasOwn(compiled, route)) errors.push(`Built .next/ has no server code for app${route}.`);
  }
  for (const rel of files.keys()) {
    if (!rel.endsWith(".nft.json")) continue;
    for (const file of readManifest(rel).files ?? []) {
      const traced = path.posix.join(path.posix.dirname(rel), file);
      if (!traced.startsWith("../")) need(traced);
    }
  }

  // Pages rendered at build time.
  for (const [route, page] of Object.entries(readManifest("prerender-manifest.json").routes ?? {})) {
    const output = `server/app${route === "/" ? "/index" : route}`;
    if (page?.dataRoute) {
      need(`${output}.html`);
      need(`server/app${page.dataRoute}`);
    } else {
      need(`${output}.body`);
    }
  }

  // Files browsers load: the shared bundles, and whatever the rendered pages point to.
  const shared = readManifest("build-manifest.json");
  if (!shared.rootMainFiles?.length) errors.push("Built .next/build-manifest.json lists no browser bundle.");
  for (const file of [
    ...(shared.rootMainFiles ?? []),
    ...(shared.polyfillFiles ?? []),
    ...(shared.lowPriorityFiles ?? []),
  ]) need(file);
  for (const rel of files.keys()) {
    if (!rel.endsWith(".html")) continue;
    const html = readFileSync(path.join(nextDir, rel), "utf8");
    for (const [, file] of html.matchAll(/\/_next\/(static\/[^"'\\?#\s<>)]+)/g)) need(decodeURIComponent(file));
  }

  for (const rel of [...missing].sort()) errors.push(`Built .next/ is missing ${rel}, or it is empty.`);

  const callsProductionApi = [...files.keys()].some(
    (rel) =>
      rel.startsWith("server/") &&
      rel.endsWith(".js") &&
      readFileSync(path.join(nextDir, rel), "utf8").includes(DEFAULT_PRODUCTION_API_ORIGIN)
  );
  if (!callsProductionApi) {
    errors.push(`Built server code does not contain the production API origin ("${DEFAULT_PRODUCTION_API_ORIGIN}").`);
  }

  return {
    qualified: errors.length === 0,
    mode: "next-build-qualified",
    errors,
    build_id: buildId,
    file_count: files.size,
    artifact_sha256: sha256([...files].map(([rel, { digest }]) => `${digest}  ${rel}\n`).join("")),
    manifest_digests: Object.fromEntries(
      ["BUILD_ID", "routes-manifest.json", "prerender-manifest.json"]
        .filter((rel) => files.has(rel))
        .map((rel) => [rel, files.get(rel).digest])
    ),
  };
}

export function readRepoPins(repoRoot) {
  const errors = [];
  const node = readFileSync(path.join(repoRoot, ".nvmrc"), "utf8").trim();
  const pkg = JSON.parse(readFileSync(path.join(repoRoot, "package.json"), "utf8"));
  const npm = String(pkg.packageManager ?? "").split("@")[1] ?? "";
  const toolVersions = readFileSync(path.join(repoRoot, ".tool-versions"), "utf8");
  const prek =
    toolVersions
      .split(/\r?\n/)
      .map((line) => line.trim().split(/\s+/))
      .find(([tool]) => tool === "prek")?.[1] ?? "";

  const lockPath = path.join(repoRoot, "contracts/http/lock.json");
  let contractPin = null;
  if (!existsSync(lockPath)) {
    errors.push("Missing contracts/http/lock.json.");
  } else {
    try {
      const lockRaw = readFileSync(lockPath, "utf8");
      const lock = JSON.parse(lockRaw);
      if (!SHA_RE.test(lock.revision ?? "")) {
        errors.push("contracts/http/lock.json has an invalid backend revision SHA.");
      }
      for (const [fileName, expectedHash] of Object.entries(lock.sha256 ?? {})) {
        const filePath = path.join(repoRoot, "contracts/http", fileName);
        if (!existsSync(filePath)) {
          errors.push(`Missing pinned contract file contracts/http/${fileName}.`);
          continue;
        }
        const actualHash = sha256(readFileSync(filePath, "utf8"));
        if (actualHash !== expectedHash) {
          errors.push(`Contract digest mismatch for contracts/http/${fileName}.`);
        }
      }
      contractPin = {
        repository: lock.repository ?? null,
        revision: lock.revision ?? null,
        lock_sha256: sha256(lockRaw),
        files: Object.keys(lock.sha256 ?? {}),
      };
    } catch (error) {
      errors.push(`Invalid contracts/http/lock.json: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  return {
    runtime_pins: { node, npm, prek },
    contract_pin: contractPin,
    errors,
  };
}

export function qualifyMainSiteRelease({
  repoRoot,
  sourceSha,
  checkRuns,
  nextDir = null,
  builtFromCheckout = false,
  apiUrl = DEFAULT_PRODUCTION_API_ORIGIN,
  targetOrigin = CANONICAL_ORIGIN,
  vercelProjectName = EXPECTED_VERCEL_PROJECT_NAME,
  vercelProjectId = EXPECTED_VERCEL_PROJECT_ID,
  deploymentId = null,
  previousKnownGoodDeploymentId = null,
  previousKnownGoodSha = null,
  extraEnvNames = [],
  strictRelease = false,
}) {
  const errors = [];
  const openRisks = [];

  errors.push(...inspectCheckout(repoRoot, sourceSha, { strict: strictRelease }));

  const pins = readRepoPins(repoRoot);
  errors.push(...pins.errors);

  // Release evidence runs this script in CI, so only a later, strict run can require it.
  const requiredChecks = evaluateCheckRunsGate(
    checkRuns,
    sourceSha,
    strictRelease ? PROMOTION_CHECKS : REQUIRED_CHECKS
  );
  errors.push(...requiredChecks.failures.map((failure) => `Required check did not succeed: ${failure}.`));
  const [handoff] = evaluateCheckRunsGate(checkRuns, sourceSha, [ADVISORY_CHECK]).checks;

  const apiCheck = validateReleaseApiOrigin(apiUrl);
  errors.push(...apiCheck.errors);

  const targetCheck = validateSiteTarget({
    targetOrigin,
    vercelProjectName,
    vercelProjectId,
    deploymentId,
    previousKnownGoodDeploymentId,
    previousKnownGoodSha,
    extraEnvNames,
  });
  errors.push(...targetCheck.errors);

  const siteConfig = inspectSiteConfig(repoRoot);
  errors.push(...siteConfig.errors);

  let artifact = {
    qualified: false,
    mode: "ci-verified-source-without-next-artifact",
    build_id: null,
    file_count: 0,
    artifact_sha256: null,
    manifest_digests: {},
  };

  if (nextDir) {
    const inspected = inspectNextBuildArtifact(nextDir, { repoRoot });
    errors.push(...inspected.errors);
    artifact = {
      qualified: inspected.qualified,
      mode: inspected.mode,
      build_id: inspected.build_id,
      file_count: inspected.file_count,
      artifact_sha256: inspected.artifact_sha256,
      manifest_digests: inspected.manifest_digests,
    };
  } else if (!strictRelease) {
    openRisks.push(
      "CI verify builds .next against a loopback pricing fixture; qualify the actual production .next artifact or Vercel deployment before operator sign-off."
    );
  }

  if (strictRelease && !(nextDir && builtFromCheckout)) {
    errors.push("Strict release qualification requires --build-release, so that the artifact comes from this checkout.");
  }

  if (!previousKnownGoodDeploymentId || !previousKnownGoodSha) {
    const message =
      "Current active rollback Vercel deployment ID and live SHA are unverified (only the 2026-10-25 historical baseline is recorded in docs/DEPLOYMENT_STATUS.md).";
    if (strictRelease) errors.push(message);
    else openRisks.push(message);
  }

  openRisks.push(
    "Vercel Git integration and out-of-band CLI deployment controls for zubayr-ahmads-projects/clip-insights-main-site remain unverified; confirm that unverified commits cannot auto-promote in Vercel."
  );

  const promotable = errors.length === 0;
  const strictReady =
    promotable &&
    artifact.qualified &&
    Boolean(previousKnownGoodDeploymentId) &&
    Boolean(previousKnownGoodSha);

  return {
    schema_version: 1,
    generated_at_utc: new Date().toISOString(),
    repository: REPOSITORY,
    source_sha: sourceSha ?? null,
    release_approvers: RELEASE_APPROVERS,
    live_qualification_policy: LIVE_QUALIFICATION_POLICY,
    promotable,
    strict_ready: strictReady,
    required_checks: Object.fromEntries(
      requiredChecks.checks.map(({ name, ok, id = null, reason }) => [
        name,
        { result: ok ? "success" : reason, passed: ok, check_run_id: id },
      ])
    ),
    all_required_checks_passed: requiredChecks.ok,
    advisory_checks: {
      "pricing-handoff": handoff.ok ? "success" : handoff.reason === "missing" ? "not_run" : handoff.reason,
    },
    runtime_pins: pins.runtime_pins,
    contract_pin: pins.contract_pin,
    target: {
      provider: "vercel",
      distinct_role: "main-site-public",
      canonical_origin: targetOrigin,
      www_origin: WWW_ORIGIN,
      dashboard_handoff_origin: EXPECTED_APP_ORIGIN,
      vercel_project_name: vercelProjectName,
      vercel_project_id: vercelProjectId,
      vercel_project_status: "documented_in_repo_deployment_status",
      git_integration_status: "unverified",
      deployment_id: deploymentId || null,
      deployment_status: deploymentId ? "operator_supplied" : "unverified",
      previous_known_good_deployment_id: previousKnownGoodDeploymentId || null,
      previous_known_good_sha: previousKnownGoodSha || null,
      historical_baseline_2026_10_25: HISTORICAL_BASELINE_2026_10_25,
    },
    site_config: {
      api_origin: apiCheck.origin,
      redirects_sha256: siteConfig.redirects_sha256,
      redirect_count: siteConfig.redirect_count,
    },
    artifact,
    errors,
    open_risks: openRisks,
  };
}

export function formatMarkdownSummary(evidence) {
  const verdict = evidence.promotable ? "VERIFIED (eligible for release)" : "HELD (release blocked)";
  const lines = [
    "### Main Site Release Evidence",
    `- **Verdict:** ${verdict}`,
    `- **Repository:** \`${evidence.repository}\``,
    `- **Merged SHA:** \`${evidence.source_sha ?? "unknown"}\``,
    `- **Release approvers:** ${(evidence.release_approvers ?? []).map((u) => `@${u}`).join(", ")}`,
    ...Object.entries(evidence.required_checks).map(
      ([name, { result, check_run_id: id }]) => `- **${name} (required):** \`${result}\`${id ? ` (check run ${id})` : ""}`
    ),
    `- **pricing-handoff (advisory):** \`${evidence.advisory_checks["pricing-handoff"]}\``,
    `- **Runtime pins:** Node \`${evidence.runtime_pins.node}\`, npm \`${evidence.runtime_pins.npm}\`, prek \`${evidence.runtime_pins.prek}\``,
    `- **Backend contract pin:** \`${evidence.contract_pin?.revision ?? "missing"}\``,
    `- **Target:** Vercel \`${evidence.target.canonical_origin}\` (\`${evidence.target.vercel_project_name}\`, project ID \`${evidence.target.vercel_project_id}\`)`,
    `- **Intended API origin:** \`${evidence.site_config.api_origin ?? "invalid"}\``,
    `- **Artifact:** \`${evidence.artifact.mode}\`${evidence.artifact.build_id ? ` (BUILD_ID \`${evidence.artifact.build_id}\`, sha256 \`${evidence.artifact.artifact_sha256?.slice(0, 12)}…\`, ${evidence.artifact.file_count} files)` : ""}`,
    `- **Active rollback deployment:** \`${evidence.target.previous_known_good_deployment_id ?? "unverified"}\` (historical 2026-10-25 baseline: \`${evidence.target.historical_baseline_2026_10_25.deployment_id}\`)`,
  ];
  if (evidence.errors.length > 0) {
    lines.push("", "#### Blocking failures");
    for (const err of evidence.errors) lines.push(`- ${err}`);
  }
  if (evidence.open_risks.length > 0) {
    lines.push("", "#### Open release risks (not fabricated)");
    for (const risk of evidence.open_risks) lines.push(`- ${risk}`);
  }
  return lines.join("\n") + "\n";
}

const FLAGS = ["--strict-release", "--build-release"];
const OPTIONS = [
  "--sha", "--next-dir", "--api-url", "--target-origin", "--vercel-project-name", "--vercel-project-id",
  "--deployment-id", "--prev-deployment-id", "--prev-sha", "--check-env-names", "--json", "--summary",
];

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (FLAGS.includes(token)) {
      args[token] = true;
    } else if (OPTIONS.includes(token)) {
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

function cleanGitEnv() {
  return Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));
}

function git(repoRoot, args) {
  try {
    return execFileSync("git", ["-C", repoRoot, ...args], {
      env: cleanGitEnv(),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

// Runs the production build in the checkout with nothing from the caller's environment.
function buildRelease(repoRoot, apiUrl) {
  execFileSync("npm", ["run", "build"], {
    cwd: repoRoot,
    stdio: ["ignore", "inherit", "inherit"],
    env: {
      PATH: process.env.PATH ?? "",
      HOME: process.env.HOME ?? "/tmp",
      TMPDIR: process.env.TMPDIR ?? "/tmp",
      TZ: "UTC",
      CI: "1",
      NEXT_TELEMETRY_DISABLED: "1",
      CLIPINSIGHTS_API_URL: apiUrl,
    },
  });
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  let parsed;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(2);
  }

  const sourceSha = parsed["--sha"] ?? process.env.GITHUB_SHA ?? git(repoRoot, ["rev-parse", "HEAD"]);
  const extraEnvNames = parsed["--check-env-names"]
    ? parsed["--check-env-names"].split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const apiUrl =
    parsed["--api-url"] ?? process.env.RELEASE_CLIPINSIGHTS_API_URL ?? DEFAULT_PRODUCTION_API_ORIGIN;
  const builtFromCheckout = Boolean(parsed["--build-release"]);
  if (builtFromCheckout) {
    const problems = validateReleaseApiOrigin(apiUrl).errors;
    if (parsed["--next-dir"]) problems.push("Use either --build-release or --next-dir.");
    if (problems.length > 0) {
      for (const problem of problems) console.error(`ERROR: ${problem}`);
      process.exit(1);
    }
    buildRelease(repoRoot, apiUrl);
  }

  const { payload: checkRuns, error: checkRunsError } = fetchCheckRuns(sourceSha);
  if (checkRunsError) console.error(checkRunsError);

  const evidence = qualifyMainSiteRelease({
    repoRoot,
    sourceSha,
    checkRuns,
    nextDir: builtFromCheckout
      ? path.join(repoRoot, ".next")
      : parsed["--next-dir"] ? path.resolve(parsed["--next-dir"]) : null,
    builtFromCheckout,
    apiUrl,
    targetOrigin: parsed["--target-origin"] ?? CANONICAL_ORIGIN,
    vercelProjectName: parsed["--vercel-project-name"] ?? EXPECTED_VERCEL_PROJECT_NAME,
    vercelProjectId: parsed["--vercel-project-id"] ?? EXPECTED_VERCEL_PROJECT_ID,
    deploymentId: parsed["--deployment-id"] ?? process.env.RELEASE_DEPLOYMENT_ID ?? null,
    previousKnownGoodDeploymentId:
      parsed["--prev-deployment-id"] ?? process.env.RELEASE_PREV_DEPLOYMENT_ID ?? null,
    previousKnownGoodSha: parsed["--prev-sha"] ?? process.env.RELEASE_PREV_SHA ?? null,
    extraEnvNames,
    strictRelease: Boolean(parsed["--strict-release"]),
  });

  const jsonOutput = JSON.stringify(evidence, null, 2) + "\n";
  if (parsed["--json"]) {
    writeFileSync(parsed["--json"], jsonOutput, "utf8");
  } else {
    process.stdout.write(jsonOutput);
  }

  if (parsed["--summary"]) {
    writeFileSync(parsed["--summary"], formatMarkdownSummary(evidence), {
      encoding: "utf8",
      flag: "a",
    });
  }

  if (!evidence.promotable) {
    for (const err of evidence.errors) console.error(`RELEASE GATE FAILED: ${err}`);
    process.exitCode = 1;
  }
}
