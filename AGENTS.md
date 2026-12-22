<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Pricing handoff invariant

Keep the rendered Pro annual signup link compatible with dashboard sign-in. Run `./scripts/verify` and check `lib/handoff.test.mjs`. Validate the dashboard replay before updating its workflow pin in [.github/workflows/verify.yml](./.github/workflows/verify.yml).

## Pinned toolchain and zero-credential verification

Verification scripts enforce exact tool versions via `scripts/toolchain`:
- **Node.js:** `22.24.0` (`.nvmrc`, `.tool-versions`)
- **npm:** `10.9.9` (`package.json` `packageManager`)
- **prek:** `0.6.1` (`.tool-versions`, `prek.toml`)
- **Python:** `3.9+` (standard library only, for `scripts/factory/`)

From a clean clone, reproduce the exact CI `main-site-verify` verdict with zero production credentials:

```bash
./scripts/bootstrap     # npm ci, npm run content:check, prek install (`--no-hooks` skips Git hooks)
./scripts/verify        # fast, test, and loopback build/pricing/links/SEO checks (must pass before done)
./scripts/verify --only fast|test|build
```

Individual commands:

```bash
npm run content:check                                             # strict Velite schema & reference check
node scripts/http-contract.mjs                                    # verify pinned backend catalog HTTP contract offline
npm run lint                                                      # ESLint including lib/ architecture boundaries
npm test                                                          # Node strip-types tests (lib/*.test.*, scripts/*.test.mjs)
python3 -B -m unittest discover -s scripts/factory -p 'test_*.py' # offline PR evidence & governance tests
python3 -B scripts/factory/metrics.py validate                    # validate governance.json, expiries, scenarios, and doc links
npm run build                                                     # Next.js webpack production build
```

## Architecture and contract rules

- **`lib/` architecture boundaries (enforced by ESLint and `lib/architecture.test.ts`):** Pure helpers under `lib/` (`.ts` and `.mjs`) must NOT import `#site/content`, `../.velite`, `lib/content-index`, or `next/*` at runtime (static or dynamic). Do not use inline `import { type X } from "#site/content"` (which leaves runtime side-effect imports under Node strip-types); use `import type { X } from "#site/content"` only. Only `lib/content-index.ts` may import `#site/content`, and it still must not import `next/*`.
- **HTTP contracts (`contracts/http/`):** Public backend plan/billing catalog fixtures, OpenAPI schema, and `schema.d.ts` are pinned offline and verified by `node scripts/http-contract.mjs`. To update from a reviewed `Clip-Insights/backend` revision, run `node scripts/http-contract.mjs /path/to/backend FULL_40_CHARACTER_COMMIT_SHA && ./scripts/verify` and commit `contracts/http/` together (see [contracts/http/README.md](./contracts/http/README.md)).
- **Content, redirects, and SEO:** Unknown frontmatter keys and broken references fail `npm run content:check`. Preserve canonical URLs on `https://clipinsights.org` and legacy routes in `redirects.json` unless explicitly approved.
- **No secrets:** `main-site` requires zero backend credentials, OAuth secrets, or database URLs.

## Common failures and quick reproduction

- **Wrong Node / npm / prek version (exit 2):** activate Node `22.24.0`, npm `10.9.9`, and `prek 0.6.1`, then rerun `./scripts/bootstrap`.
- **Velite schema or broken reference errors:** run `npm run content:check` (`velite build --strict`).
- **Stale or drifted HTTP contract pin:** run `node scripts/http-contract.mjs` (or `./scripts/verify --only fast`).
- **`lib/` architecture boundary failure:** run `npm run lint && node --experimental-strip-types --test lib/architecture.test.ts`.
- **Loopback pricing check refusal or mismatch:** `scripts/check-build.mjs` refuses to run (exit 2) if `CLIPINSIGHTS_API_URL` is set to a non-loopback URL. Unset `CLIPINSIGHTS_API_URL`, rerun `./scripts/verify --only build`, and run `node --experimental-strip-types --test lib/handoff.test.mjs`.
- **Governance / doc link / expired exception failure:** run `python3 -B scripts/factory/metrics.py validate` and `python3 -B -m unittest discover -s scripts/factory -p 'test_*.py'`.

## Ownership, release, and operations

- **Confirmed release approvers (recorded 21 December 2026):** `@anaswaleedtahir` (Content, routes, SEO, public UX, pricing/handoff) and `@zubayr-ahmad` (Dependencies, hooks, verification, hosting & recovery).
- **Scheduled live qualification policy:** Public read-only GET probes only, with **no paid calls** and zero credentials.
- Follow [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md), [docs/VALIDATION.md](./docs/VALIDATION.md), [docs/RELEASE_AND_RECOVERY.md](./docs/RELEASE_AND_RECOVERY.md), [docs/OPERATIONS.md](./docs/OPERATIONS.md), [DEPLOYMENT.md](./DEPLOYMENT.md), and [.github/pull_request_template.md](./.github/pull_request_template.md).
