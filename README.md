# Clip Insights · Public website

### Discover a better way to learn from video.

The public home of Clip Insights: product information, practical guides, and articles about turning learning videos into useful study notes.

[Visit website](https://clipinsights.org) · [Open web app](https://app.clipinsights.org) · [Install extension](https://chromewebstore.google.com/detail/ccgechmifoecebnimnccgahnoklklilj)

## What visitors find

| Discover | Learn | Try |
| --- | --- | --- |
| The product, its study tools, and account options. | Guides and articles about learning from video. | An illustrative walkthrough and a sample study-notes PDF. |

## How the site works

![Content and assets flowing through Velite into the public website](./docs/diagrams/public-site-architecture.svg)

Written content becomes typed collections through Velite, then Next.js renders the public pages. Public pricing reads the backend catalogs without login. The remaining content stays available independently of account and AI services and directs visitors to the extension and web dashboard.

## Built with

**Next.js App Router · React 19 · TypeScript · Velite · Tailwind CSS**

The site includes product pages, guides, articles, and contact and policy information. Fonts are self-hosted, and the sample PDF is generated with the extension's document renderer.

## Bootstrap and verify (zero credentials)

Select the pinned toolchain — **Node.js `22.24.0`** (`.nvmrc`), **npm `10.9.9`** (`package.json`), and **prek `0.6.1`** (`.tool-versions`) — plus Python 3.9+ for factory governance checks. No backend credentials or database are required to develop locally or reproduce the exact CI verdict from a clean clone:

```bash
./scripts/bootstrap     # npm ci, strict Velite build, and Git hooks (`--no-hooks` skips prek install)
./scripts/verify        # matches CI `main-site-verify` (static checks, contracts, content, types, lint, tests, build/pricing/links/SEO)
```

To run the local dev server:

```bash
npm run dev
```

## Local hooks and CI

Local Git hooks run through [prek](https://prek.j178.dev) (`prek install`, configured automatically by `./scripts/bootstrap`) and mirror the hosted GitHub Actions CI in [.github/workflows/verify.yml](./.github/workflows/verify.yml) (`main-site-verify`).

| When | What runs |
| --- | --- |
| On commit (`prek`) | Merge-conflict, private-key, and >1 MB file checks, staged ESLint, plus Velite content check and TypeScript check on TS/TSX changes |
| On push (`prek`) | `./scripts/verify` (full fast, test, and loopback build/pricing/links/SEO verification) |
| On PR & `main` (CI) | Required `main-site-verify`, advisory `pricing-handoff` and `factory-evidence`, and `main` release evidence |

To run all pre-commit hooks manually: `prek run --all-files`.

## Ownership and operations

- **Confirmed release approvers (recorded 21 December 2026):** `@anaswaleedtahir` and `@zubayr-ahmad`.
- **Scheduled live qualification policy:** Public read-only GET probes only, with **no paid calls** and zero credentials, separated from required PR checks in [.github/workflows/scheduled-advisory.yml](./.github/workflows/scheduled-advisory.yml).

## Explore further

[Validation baseline](./docs/VALIDATION.md) · [Detailed architecture](./ARCHITECTURE.md) · [Development guide](./docs/DEVELOPMENT.md) · [Hosting configuration](./DEPLOYMENT.md) · [Release and recovery](./docs/RELEASE_AND_RECOVERY.md) · [Operations and governance](./docs/OPERATIONS.md) · [Agent rules](./ENGINEERING.md)

Part of [Clip Insights](https://github.com/Clip-Insights): [Chrome extension](https://github.com/Clip-Insights/chrome-extension) · [web app](https://github.com/Clip-Insights/web-app) · [backend](https://github.com/Clip-Insights/backend).
