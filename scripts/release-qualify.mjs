#!/usr/bin/env node
// Executable release evidence and qualification for Clip-Insights/main-site (Vercel).
// Ties a merged SHA to required verification results, runtime/contract pins,
// distinct Vercel project target checks, redirects/canonical invariants, and optional
// built .next/ artifact inspection. Never invents live provider status or deploy evidence.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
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

const SHA_RE = /^[0-9a-f]{40}$/;
const VERCEL_PROJECT_ID_RE = /^prj_[A-Za-z0-9]{10,}$/;
const VERCEL_DEPLOYMENT_ID_RE = /^dpl_[A-Za-z0-9]{10,}$/;

function sha256Text(text) {
  return createHash("sha256").update(text).digest("hex");
}

function normalizeCheckResult(value) {
  if (typeof value !== "string" || !value.trim()) return "missing";
  return value.trim().toLowerCase();
}

export function evaluateRequiredChecks(results) {
  const checks = {};
  const failures = [];
  for (const name of REQUIRED_CHECKS) {
    const status = normalizeCheckResult(results?.[name]);
    const passed = status === "success";
    checks[name] = { result: status, passed };
    if (!passed) {
      failures.push(`Required check "${name}" did not succeed (observed: ${status}).`);
    }
  }
  return {
    checks,
    all_required_passed: failures.length === 0,
    failures,
  };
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
      redirectsSha256 = sha256Text(raw);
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

export function inspectNextBuildArtifact(nextDir) {
  const errors = [];
  if (!nextDir || !existsSync(nextDir) || !statSync(nextDir).isDirectory()) {
    return {
      qualified: false,
      mode: "invalid-next-directory",
      errors: [`Next.js build directory does not exist: "${nextDir ?? ""}".`],
      build_id: null,
      artifact_sha256: null,
      manifest_digests: {},
    };
  }

  const buildIdPath = path.join(nextDir, "BUILD_ID");
  const routesManifestPath = path.join(nextDir, "routes-manifest.json");
  const prerenderManifestPath = path.join(nextDir, "prerender-manifest.json");

  let buildId = null;
  const manifestDigests = {};

  if (!existsSync(buildIdPath)) {
    errors.push("Built .next/ directory is missing BUILD_ID.");
  } else {
    buildId = readFileSync(buildIdPath, "utf8").trim();
    if (!buildId) errors.push("Built .next/BUILD_ID is empty.");
    manifestDigests["BUILD_ID"] = sha256Text(buildId + "\n");
  }

  if (!existsSync(routesManifestPath)) {
    errors.push("Built .next/ directory is missing routes-manifest.json.");
  } else {
    try {
      const raw = readFileSync(routesManifestPath, "utf8");
      manifestDigests["routes-manifest.json"] = sha256Text(raw);
      if (raw.includes("127.0.0.1") || raw.includes(".invalid")) {
        errors.push("Built .next/routes-manifest.json contains a loopback or .invalid test host.");
      }
      const manifest = JSON.parse(raw);
      const redirects = Array.isArray(manifest.redirects) ? manifest.redirects : [];
      for (const req of REQUIRED_LEGACY_REDIRECTS) {
        const found = redirects.some(
          (entry) => entry?.source === req.source && entry?.destination === req.destination
        );
        if (!found) {
          errors.push(
            `Built .next/routes-manifest.json is missing compiled redirect ${req.source} -> ${req.destination}.`
          );
        }
      }
    } catch (error) {
      errors.push(`Invalid .next/routes-manifest.json: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  if (!existsSync(prerenderManifestPath)) {
    errors.push("Built .next/ directory is missing prerender-manifest.json.");
  } else {
    try {
      const raw = readFileSync(prerenderManifestPath, "utf8");
      manifestDigests["prerender-manifest.json"] = sha256Text(raw);
      if (raw.includes("127.0.0.1") || raw.includes(".invalid")) {
        errors.push("Built .next/prerender-manifest.json contains a loopback or .invalid test host.");
      }
      JSON.parse(raw);
    } catch (error) {
      errors.push(`Invalid .next/prerender-manifest.json: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const artifactSha256 =
    Object.keys(manifestDigests).length > 0
      ? sha256Text(
          Object.entries(manifestDigests)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([name, digest]) => `${digest}  ${name}`)
            .join("\n") + "\n"
        )
      : null;

  return {
    qualified: errors.length === 0,
    mode: "next-build-qualified",
    errors,
    build_id: buildId,
    artifact_sha256: artifactSha256,
    manifest_digests: manifestDigests,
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
        const actualHash = sha256Text(readFileSync(filePath, "utf8"));
        if (actualHash !== expectedHash) {
          errors.push(`Contract digest mismatch for contracts/http/${fileName}.`);
        }
      }
      contractPin = {
        repository: lock.repository ?? null,
        revision: lock.revision ?? null,
        lock_sha256: sha256Text(lockRaw),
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
  checkResults,
  advisoryResults = {},
  nextDir = null,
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

  if (!SHA_RE.test(sourceSha ?? "")) {
    errors.push(`Invalid merged source SHA "${sourceSha ?? ""}" (expected 40 lowercase hex characters).`);
  }

  const pins = readRepoPins(repoRoot);
  errors.push(...pins.errors);

  const requiredChecks = evaluateRequiredChecks(checkResults);
  errors.push(...requiredChecks.failures);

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
    artifact_sha256: null,
    manifest_digests: {},
  };

  if (nextDir) {
    const inspected = inspectNextBuildArtifact(nextDir);
    errors.push(...inspected.errors);
    artifact = {
      qualified: inspected.qualified,
      mode: inspected.mode,
      build_id: inspected.build_id,
      artifact_sha256: inspected.artifact_sha256,
      manifest_digests: inspected.manifest_digests,
    };
  } else if (strictRelease) {
    errors.push("Strict release qualification requires --next-dir <path> for the built .next release output.");
  } else {
    openRisks.push(
      "CI verify builds .next against a loopback pricing fixture; qualify the actual production .next artifact or Vercel deployment before operator sign-off."
    );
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
    required_checks: requiredChecks.checks,
    all_required_checks_passed: requiredChecks.all_required_passed,
    advisory_checks: {
      "pricing-handoff":
        advisoryResults && "pricing-handoff" in advisoryResults && advisoryResults["pricing-handoff"] !== undefined
          ? normalizeCheckResult(advisoryResults["pricing-handoff"])
          : "not_run",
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
    `- **main-site-verify (required):** \`${evidence.required_checks["main-site-verify"]?.result ?? "missing"}\``,
    `- **pricing-handoff (advisory):** \`${evidence.advisory_checks["pricing-handoff"]}\``,
    `- **Runtime pins:** Node \`${evidence.runtime_pins.node}\`, npm \`${evidence.runtime_pins.npm}\`, prek \`${evidence.runtime_pins.prek}\``,
    `- **Backend contract pin:** \`${evidence.contract_pin?.revision ?? "missing"}\``,
    `- **Target:** Vercel \`${evidence.target.canonical_origin}\` (\`${evidence.target.vercel_project_name}\`, project ID \`${evidence.target.vercel_project_id}\`)`,
    `- **Intended API origin:** \`${evidence.site_config.api_origin ?? "invalid"}\``,
    `- **Artifact:** \`${evidence.artifact.mode}\`${evidence.artifact.build_id ? ` (BUILD_ID \`${evidence.artifact.build_id}\`, sha256 \`${evidence.artifact.artifact_sha256?.slice(0, 12)}…\`)` : ""}`,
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

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--strict-release") {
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

function cleanGitEnv() {
  return Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")));
}

function resolveGitHead(repoRoot) {
  try {
    return execFileSync("git", ["-C", repoRoot, "rev-parse", "HEAD"], {
      env: cleanGitEnv(),
      encoding: "utf8",
    }).trim();
  } catch {
    return "";
  }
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

  const sourceSha = parsed["--sha"] ?? process.env.GITHUB_SHA ?? resolveGitHead(repoRoot);
  const extraEnvNames = parsed["--check-env-names"]
    ? parsed["--check-env-names"].split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const evidence = qualifyMainSiteRelease({
    repoRoot,
    sourceSha,
    checkResults: {
      "main-site-verify": parsed["--verify-result"] ?? process.env.MAIN_SITE_VERIFY_RESULT,
    },
    advisoryResults: {
      "pricing-handoff": parsed["--handoff-result"] ?? process.env.PRICING_HANDOFF_RESULT,
    },
    nextDir: parsed["--next-dir"] ? path.resolve(parsed["--next-dir"]) : null,
    apiUrl:
      parsed["--api-url"] ??
      process.env.RELEASE_CLIPINSIGHTS_API_URL ??
      DEFAULT_PRODUCTION_API_ORIGIN,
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
