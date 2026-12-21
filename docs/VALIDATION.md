# Developer validation baseline

## Source, runtime and prerequisites

The inspected checkout was `4a4befb88ae973893db51f57d6f65e1f6d9cf6e4` on `fix/features-tab-underline`. The default branch was `main` at `b88e8d4af1cfbd466b71692f4ae484079918b6cd`. As of 17 December 2026, the repository is public in a GitHub Free organization. `main` is unprotected, with no rulesets or deployment records. Actions is enabled. Repository admins were `anaswaleedtahir` and `zubayr-ahmad`.

Runtime pins are Node `22.24.0` in `.nvmrc`, npm `10.9.9` in `package.json` `packageManager`, and prek `0.6.1` in `.tool-versions`. `package-lock.json` is committed. Install dependencies with `npm ci`. Install prek with `uv tool install prek==0.6.1` if needed, then run `prek install` in this clone. No credentials or database are needed. For pricing audits, set `CLIPINSIGHTS_API_URL` to a local or staging API with synthetic catalogs.

## Measured baseline · 17 December 2026

Linux x86-64, UTC, clean source export, `npm ci --no-audit --no-fund --prefer-offline`, synthetic build settings and no developer environment files. Times include command startup and depend on cache and machine load. Both prek stages were registered through Git configuration. On this checkout, `git hook list pre-commit` and `git hook list pre-push` show them even when the hooks directory contains only samples.

Installing from the lockfile took 12.58 s. Strict content generation took 0.87 s, standalone TypeScript 4.53 s and lint 3.96 s. All 38 tests passed in 1.34 s with no skips. The production build passed in 31.40 s. No warnings were recorded in those commands. The build used `CLIPINSIGHTS_API_URL=http://127.0.0.1:1` to avoid the live pricing endpoint. The build leaves pricing dynamic. The crawl, SEO audit and successful pricing response were outside this check.

The default branch was one merge commit ahead with an identical source tree. The [October deployment record](DEPLOYMENT_STATUS.md) reports Node 22.x. [Vercel manages patch updates](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), so verify the actual deployment runtime separately from the local exact pin.

## Checks and hooks

With the pinned tools selected, run from the repository root:

```bash
./scripts/bootstrap             # npm ci, content generation, prek install (--no-hooks skips the last)
./scripts/verify                # every group below, in order
./scripts/verify --fast         # fast group only
./scripts/verify --only build   # one group: fast, test or build
```

| Group | What it runs |
| --- | --- |
| `fast` | prek built-in file checks (skipped outside a Git checkout), HTTP contract pin, strict Velite content generation, `tsc --noEmit`, ESLint |
| `test` | `npm test` (`lib/*.test.*` and offline release-qualification / live-probe negative tests in `scripts/release.test.mjs`) |
| `build` | Production build, then `next start` on a random loopback port against a synthetic pricing API (`scripts/pricing-fixture.mjs`): monthly and annual prices and dashboard links, the link crawl, the SEO audit, an unavailable plan list, and missing billing data |

A failed group prints the command that reruns it. The build group needs no API or credentials and refuses to start if `CLIPINSIGHTS_API_URL` is set to a non-loopback URL. It overwrites `.next` and stops its servers on exit or Ctrl-C.

Tests are discovered by `node --experimental-strip-types --test --test-concurrency=1 lib/*.test.* scripts/*.test.mjs`. New tests outside `lib/` or `scripts/*.test.mjs` are not discovered.

Release qualification (`node scripts/release-qualify.mjs`) and scheduled read-only live checks (`./scripts/verify-live`, `.github/workflows/scheduled-advisory.yml`) stay separate from required offline PR verification; see [RELEASE_AND_RECOVERY.md](RELEASE_AND_RECOVERY.md).

`prek.toml` runs built-in file checks, staged ESLint, and content generation plus TypeScript (when TS/TSX files are staged) on commit. Pre-push runs `./scripts/verify`. Hooks do not enforce GitHub policy.

## CI

`.github/workflows/verify.yml` defines the `main-site-verify` job on `ubuntu-24.04` (20-minute timeout) triggered on `pull_request` to `main`, `push` to `main`, `merge_group`, and `workflow_dispatch`. It runs `./scripts/bootstrap --no-hooks` and `./scripts/verify` with `permissions: contents: read` and no secrets exposed to PR code.

If CI fails, reproduce the failing group locally using the printed command:

```bash
./scripts/verify --only <group>
```

## Review ownership and compatibility

The following review assignments are proposed for the two repository admins.

| Area | Review paths | Proposed reviewer |
| --- | --- | --- |
| Content, routes, SEO, public UX | `app/`, `content/`, `components/`, `lib/`, `scripts/` | `anaswaleedtahir` |
| Pricing, catalog and dashboard handoff | `app/pricing/`, `lib/pricing.ts`, `DEPLOYMENT.md` | `anaswaleedtahir`. Coordinate contract changes with dashboard and backend owners |
| Dependencies, hooks and verification | `package.json`, lockfile, `prek.toml`, this runbook | `zubayr-ahmad` |
| Hosting and recovery | `DEPLOYMENT.md`, Vercel project | `zubayr-ahmad` |

Paid plan links use `/signup?plan=...&billing=...`. The deployment guide documents preserving selections through authentication and showing a review before checkout. Changes to plan IDs, billing values, catalog fields, signup URLs or redirects require dashboard review. Preserve legacy routes in `redirects.json` unless approved.

## Deployment and recovery

The public site has a separate Vercel project (`zubayr-ahmads-projects/clip-insights-main-site`, `prj_EluXZfdq4C30qPF7PdSp4WLy6fvF`) from `app.clipinsights.org`. `.github/workflows/verify.yml` records `release-evidence.json` on `main`, and `.github/workflows/scheduled-advisory.yml` separates scheduled read-only availability and dependency advisory checks from required PR checks.

`docs/DEPLOYMENT_STATUS.md` records the 25 October 2026 baseline deployment. Current production SHA, active rollback deployment ID, and Vercel Git auto-deploy controls remain unverified until confirmed by an authorized operator. See [RELEASE_AND_RECOVERY.md](RELEASE_AND_RECOVERY.md) for the distinct target inventory, executable release qualification command, open release risks, and rollback rehearsal procedure.

## Pull request review

The [factory review guide](../scripts/factory/README.md) explains the acceptance criteria, risk report and optional AI review. Keep the repository verifier and manual review in place.
