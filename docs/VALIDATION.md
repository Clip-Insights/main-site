# Developer validation baseline

## Source, runtime and prerequisites

Runtime pins are **Node `22.24.0`** in `.nvmrc` / `.tool-versions`, **npm `10.9.9`** in `package.json` `packageManager`, and **prek `0.6.1`** in `.tool-versions`, plus Python 3.11+ for `scripts/factory/` checks. `package-lock.json` is committed. Install dependencies and hooks with `./scripts/bootstrap` (`--no-hooks` skips `prek install`; install prek once per machine with `uv tool install prek==0.6.1` or `pipx install prek==0.6.1`).

No credentials, backend server, or database are needed to reproduce the exact CI `main-site-verify` verdict from a clean clone. For interactive pricing tests against a custom backend, see [DEVELOPMENT.md](DEVELOPMENT.md).

## Checks and hooks

With the pinned tools selected, run from the repository root:

```bash
./scripts/bootstrap             # npm ci, content generation, prek install (--no-hooks skips the last)
./scripts/verify                # every group below, in order (exact CI `main-site-verify` verdict)
./scripts/verify --fast         # fast group only
./scripts/verify --only build   # one group: fast, test or build
```

| Group | What it runs |
| --- | --- |
| `fast` | prek built-in file checks (`check-merge-conflict`, `detect-private-key`, `check-added-large-files`), HTTP contract pin (`node scripts/http-contract.mjs`), strict Velite content generation, `tsc --noEmit`, ESLint (including `lib/` architecture boundaries) |
| `test` | `npm test` (`lib/*.test.*` and `scripts/release.test.mjs`), offline factory review & governance tests (`python3 -B -m unittest discover -s scripts/factory -p 'test_*.py'`), and governance/doc-link validation (`python3 -B scripts/factory/metrics.py validate`) |
| `build` | Production build, then `next start` on a random loopback port against a synthetic pricing API (`scripts/pricing-fixture.mjs`): monthly and annual prices and dashboard handoff links, the link crawl, the SEO audit, an unavailable plan list, and missing billing data |

A failed group prints the command that reruns it. A wrong Node, npm, or prek version exits 2. The build group needs no API or credentials and refuses to start if `CLIPINSIGHTS_API_URL` is set to a non-loopback URL. It overwrites `.next` and stops its servers on exit or Ctrl-C.

Node tests are discovered by `node --experimental-strip-types --test --test-concurrency=1 lib/*.test.* scripts/*.test.mjs`. New JS/TS tests outside `lib/` or `scripts/*.test.mjs` are not discovered by `npm test`.

Release qualification (`node scripts/release-qualify.mjs`) and scheduled read-only live checks (`./scripts/verify-live`, [.github/workflows/scheduled-advisory.yml](../.github/workflows/scheduled-advisory.yml)) stay separate from required offline PR verification; see [RELEASE_AND_RECOVERY.md](RELEASE_AND_RECOVERY.md).

`prek.toml` runs built-in file checks, staged ESLint, and content generation plus TypeScript (when TS/TSX files are staged) on commit. Pre-push runs `./scripts/verify`. Hooks complement hosted CI and do not replace GitHub branch protection.

## Measured baseline · 17 December 2026 (historical)

Initial baseline captured on `fix/features-tab-underline` at `4a4befb88ae973893db51f57d6f65e1f6d9cf6e4` (tree identical to `main` at `b88e8d4af1cfbd466b71692f4ae484079918b6cd`), Linux x86-64, UTC, clean source export, `npm ci --no-audit --no-fund --prefer-offline`, synthetic build settings and no developer environment files. Times include command startup and depend on cache and machine load.

Installing from the lockfile took 12.58 s. Strict content generation took 0.87 s, standalone TypeScript 4.53 s and lint 3.96 s. All 38 tests passed in 1.34 s with no skips. The production build passed in 31.40 s. No warnings were recorded in those commands. The build used `CLIPINSIGHTS_API_URL=http://127.0.0.1:1` to avoid the live pricing endpoint.

The [October deployment record](DEPLOYMENT_STATUS.md) reports Node 22.x. [Vercel manages patch updates](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), so verify the actual deployment runtime separately from the local exact pin.

## CI

[.github/workflows/verify.yml](../.github/workflows/verify.yml) defines the required `main-site-verify` job (enforced by ruleset `29739032`) on `ubuntu-24.04` (20-minute timeout) triggered on `pull_request` to `main`, `push` to `main`, `merge_group`, and `workflow_dispatch`, plus advisory `pricing-handoff` and `factory-evidence` PR checks and `release-evidence` on `main`. It runs `./scripts/bootstrap --no-hooks` and `./scripts/verify` with `permissions: contents: read` and no secrets exposed to PR code.

If CI fails, reproduce the failing group locally using the printed command:

```bash
./scripts/verify --only <group>
```

## Review ownership and compatibility

**Confirmed release approvers (recorded 21 December 2026):** `@anaswaleedtahir` and `@zubayr-ahmad`. Ownership of verification, release, and operations files is enforced via [.github/CODEOWNERS](../.github/CODEOWNERS).

| Area | Review paths | Owner |
| --- | --- | --- |
| Content, routes, SEO, public UX | `app/`, `content/`, `components/`, `lib/`, `scripts/` | `@anaswaleedtahir` |
| Pricing, catalog and dashboard handoff | `app/pricing/`, `lib/pricing.ts`, `lib/handoff.mjs`, `DEPLOYMENT.md` | `@anaswaleedtahir` (coordinate contract changes with dashboard and backend owners) |
| Dependencies, hooks and verification | `package.json`, lockfile, `prek.toml`, `.github/`, `docs/VALIDATION.md` | `@zubayr-ahmad` |
| Hosting, release and operations | `DEPLOYMENT.md`, `docs/RELEASE_AND_RECOVERY.md`, `docs/OPERATIONS.md`, `ENGINEERING.md`, Vercel project | `@zubayr-ahmad`, `@anaswaleedtahir` |

Paid plan links use `/signup?plan=...&billing=...`. [DEPLOYMENT.md](../DEPLOYMENT.md) documents preserving selections through authentication and showing a review before checkout. Changes to plan IDs, billing values, catalog fields, signup URLs or redirects require dashboard review. Preserve legacy routes in `redirects.json` unless approved.

## Deployment, recovery, and operations

The public site has a separate Vercel project (`zubayr-ahmads-projects/clip-insights-main-site`, `prj_EluXZfdq4C30qPF7PdSp4WLy6fvF`) from `app.clipinsights.org`. [.github/workflows/verify.yml](../.github/workflows/verify.yml) records `release-evidence.json` on `main`, and [.github/workflows/scheduled-advisory.yml](../.github/workflows/scheduled-advisory.yml) separates scheduled read-only availability and dependency advisory checks from required PR checks.

**Scheduled live qualification policy (confirmed 21 December 2026):** Public read-only GET probes only, with **no paid calls** and zero credentials.

[DEPLOYMENT_STATUS.md](DEPLOYMENT_STATUS.md) records the 25 October 2026 baseline deployment. Current production SHA, active rollback deployment ID, and Vercel Git auto-deploy controls remain unverified until confirmed by an authorized operator. See [RELEASE_AND_RECOVERY.md](RELEASE_AND_RECOVERY.md) for the distinct target inventory, executable release qualification command, open release risks, and rollback rehearsal procedure, and [OPERATIONS.md](OPERATIONS.md) for L3 weekly rollout metrics, flake/exception governance, dependency update policy, and escaped incident response.

## Pull request review

The [factory review guide](../scripts/factory/README.md) explains the acceptance criteria, risk report and optional AI review. Fill out [.github/pull_request_template.md](../.github/pull_request_template.md) and keep the repository verifier and manual review in place.
