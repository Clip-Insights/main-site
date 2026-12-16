# Developer validation baseline

## Source, runtime and prerequisites

The inspected checkout was `4a4befb88ae973893db51f57d6f65e1f6d9cf6e4` on `fix/features-tab-underline`. The default branch was `main` at `b88e8d4af1cfbd466b71692f4ae484079918b6cd`. As of 17 December 2026, the repository is public in a GitHub Free organization. `main` is unprotected, with no rulesets or deployment records. Actions is enabled. Repository admins were `anaswaleedtahir` and `zubayr-ahmad`.

Runtime pins are Node `22.24.0` in `.nvmrc`, npm `10.9.9` in `package.json` `packageManager`, and prek `0.6.1` in `.tool-versions`. `package-lock.json` is committed. Install dependencies with `npm ci`. Install prek with `uv tool install prek==0.6.1` if needed, then run `prek install` in this clone. No credentials or database are needed. For pricing audits, set `CLIPINSIGHTS_API_URL` to a local or staging API with synthetic catalogs.

## Measured baseline · 17 December 2026

Linux x86-64, UTC, clean source export, `npm ci --no-audit --no-fund --prefer-offline`, synthetic build settings and no developer environment files. Times include command startup and depend on cache and machine load. Both prek stages were registered through Git configuration. On this checkout, `git hook list pre-commit` and `git hook list pre-push` show them even when the hooks directory contains only samples.

Installing from the lockfile took 12.58 s. Strict content generation took 0.87 s, standalone TypeScript 4.53 s and lint 3.96 s. All 38 tests passed in 1.34 s with no skips. The production build passed in 31.40 s. No warnings were recorded in those commands. The build used `CLIPINSIGHTS_API_URL=http://127.0.0.1:1` to avoid the live pricing endpoint. The build leaves pricing dynamic. The crawl, SEO audit and successful pricing response were outside this check.

The default branch was one merge commit ahead with an identical source tree. The [October deployment record](DEPLOYMENT_STATUS.md) reports Node 22.x. [Vercel manages patch updates](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions), so verify the actual deployment runtime separately from the local exact pin.

## Checks and hooks

Run these checks from the repository root.

```bash
npm ci
npm run content:check
npm run lint
npm test
npm run build
```

Velite-generated content is consumed by TypeScript. Generate it before standalone type checking.

```bash
npm run content:check
npx --no-install tsc --noEmit
```

Tests are discovered by `node --experimental-strip-types --test --test-concurrency=1 lib/*.test.*`. New tests outside `lib/` or outside that filename glob are not discovered. No aggregate verification script exists.

Preview with `npm run build` then `npm run preview`. Check from another terminal with `node scripts/check-links.mjs http://localhost:3001` and `npm run check:seo -- http://localhost:3001`.

`prek.toml` sets the default stage to pre-commit. Commit hooks run built-in conflict-marker, private-key and large-file checks, staged ESLint, and TypeScript when TS/TSX files are staged. Pre-push hooks run `npm test` and `npm run build`. The built-in checks are not configured for pre-push. Run hooks with `prek run --all-files` and `prek run --all-files --stage pre-push`. Hooks do not enforce GitHub policy.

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

The public site has a separate Vercel project from `app.clipinsights.org`. `docs/DEPLOYMENT_STATUS.md` records the production site and manual CLI deployment. On 17 December 2026, GitHub reported a successful Vercel deployment status for `b88e8d4`, but the Deployments API had no records. That status alone does not prove the revision reached production. Current production revision and Vercel automation remain unknown. Recovery is to restore the previous Vercel deployment, then verify routes, pricing links and annual handoff. Confirm the target and authorized operator in Vercel before release.
