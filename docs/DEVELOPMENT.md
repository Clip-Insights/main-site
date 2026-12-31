# Local development

Setup, configuration, build, verification, and troubleshooting instructions for the public website (`Clip-Insights/main-site`).

## Pinned toolchain and prerequisites

Verification scripts enforce exact tool versions via `scripts/toolchain` (exit code `2` on mismatch):

| Tool | Pinned version | Pin file |
| --- | --- | --- |
| Node.js | `22.24.0` | `.nvmrc`, `.tool-versions` |
| npm | `10.9.9` | `package.json` (`packageManager`) |
| prek | `0.6.1` | `.tool-versions`, `prek.toml` |
| Python | `3.9+` | Standard library only (`scripts/factory/`) |

On macOS or Linux, activate Node `22.24.0` (bundled with npm `10.9.9`) via `fnm`, `nvm`, `mise`, or `asdf`, and install `prek` once per machine with `uv tool install prek==0.6.1` or `pipx install prek==0.6.1`.

## Clean-clone bootstrap and exact CI verdict (zero credentials)

The public site requires no backend credentials, OAuth keys, or database to develop locally or reproduce the exact CI `main-site-verify` verdict:

```bash
git clone https://github.com/Clip-Insights/main-site.git
cd main-site
./scripts/bootstrap     # npm ci, strict Velite content check, prek install (`--no-hooks` skips Git hooks)
./scripts/verify        # exact CI `main-site-verify` verdict (fast, test, build)
```

Run a single verification group with `./scripts/verify --only fast|test|build` (or `./scripts/verify --fast`). See [VALIDATION.md](VALIDATION.md#checks-and-hooks).

## Run locally

```bash
npm run dev
```

The public pricing route reads anonymous plan and billing catalogs on the server. Its default host matches production (`https://clipinsights-159611886407.europe-west1.run.app`). To test against another backend during `npm run dev`, set the optional `CLIPINSIGHTS_API_URL` to that backend's bare origin. Unset `CLIPINSIGHTS_API_URL` before running `./scripts/verify --only build` (the build check starts its own synthetic loopback pricing fixture and refuses non-loopback origins). The route handles an unreachable catalog without preventing other pages from rendering. See [DEPLOYMENT.md](../DEPLOYMENT.md#public-pricing) for caching and failure behavior.

## Content and code

| Location | Purpose |
| --- | --- |
| `app/page.tsx` | Product homepage. |
| `components/feature-steps.tsx` | Features page tabs: one per study step, sticky tab list, features from `lib/features.ts`. |
| `content/posts` | Articles about video learning and study workflows. |
| `content/guides` | Product guides. |
| `content/pages` | About, contact, privacy, and terms. |
| `app/pricing/page.tsx` | Public plan comparison with monthly and annual billing. |
| `lib/pricing.ts` | Public catalog loading, validation, and display formatting. |
| `lib/handoff.mjs` | Pro annual dashboard signup handoff validation. |
| `public/sample-notes.pdf` | Sample study notes generated with the extension's PDF renderer. |
| `lib/site.ts` | Website, app, store, and contact configuration. |
| `redirects.json` | Route redirects and policy aliases. |
| `contracts/http/` | Pinned backend public catalog fixtures, OpenAPI schema, `lock.json`, and `schema.d.ts`. |

Velite builds typed content during `next dev` and `next build`. Pure helpers under `lib/` must not import `#site/content`, `../.velite`, `lib/content-index`, or `next/*` at runtime (enforced by ESLint and `lib/architecture.test.ts`; see [ENGINEERING.md](../ENGINEERING.md)).

## Adding content

Content lives under `content/`, one file per entry. Collections and schemas are defined in `velite.config.ts`.

| Folder | Serves | Required frontmatter | Optional frontmatter |
| --- | --- | --- | --- |
| `content/posts/*.mdx` | `/blog/<slug>` | `title`, `slug`, `publishedDate`, `author`, `excerpt` | `updatedDate`, `draft`, `tags`, `relatedSlugs`, `coverImage`, `coverImageAlt`, `seoTitle`, `seoDescription`, `canonicalUrl`, `legacyWpSlug`, `legacyWpId` |
| `content/guides/*.mdx` | `/guides/<slug>` | `title`, `slug`, `excerpt`, `order` | none |
| `content/pages/*.mdx` | `/<slug>` | `title`, `slug`, `excerpt` | none |
| `content/authors/*.md` | post author | `name`, `slug` | `avatar`, `bio`, `twitter` |
| `content/tags/*.md` | post tags | `name`, `slug` | `description` |

- **Slugs** are always set in frontmatter. They are not taken from the filename. Use lowercase words joined by hyphens, at least 3 characters, unique within the folder. A page slug cannot be the name of an existing top-level route, such as `blog`, `guides` or `pricing`.
- **Dates** are ISO strings, for example `'2026-10-25T08:40:00.000Z'`.
- **References**: a post's `author` must match an author `slug`, each entry in `tags` must match a tag `slug`, and each entry in `relatedSlugs` must match a post `slug`.
- **Unknown keys are errors.** A misspelt key such as `updateDate` is reported. Do not add keys that the table does not list.
- **Drafts**: set `draft: true` on a post to keep it off the blog index, its post page, the sitemap and RSS. Drafts are still validated. Only posts support `draft`. Velite skips any file whose name starts with `_`.

Check content without a full Next.js build:

```bash
npm run content:check
```

This runs `velite build --strict`. It fails on any schema issue or broken reference, as `npm run build` and `./scripts/verify` do. `npm run dev` only prints warnings for the same problems, so run the check before you open a pull request.

## Verification commands

```bash
./scripts/bootstrap                                               # locked install + Velite check + prek hooks
./scripts/verify                                                  # full verification (matches CI `main-site-verify`)
./scripts/verify --only fast|test|build                           # single verification group
npm test                                                          # lib/*.test.* and scripts/*.test.mjs
npm run lint                                                      # ESLint (including lib/ architecture boundaries)
node scripts/http-contract.mjs                                    # verify pinned backend HTTP contract offline
python3 -B -m unittest discover -s scripts/factory -p 'test_*.py' # offline PR evidence & governance tests
python3 -B scripts/factory/metrics.py validate                    # validate governance.json, expiries, scenarios, and doc links
npm run build                                                     # Next.js production build
npm run preview                                                   # serve production build on http://localhost:3001
```

With `npm run preview` running, you can also run link and SEO audits manually in another terminal (these run automatically inside `./scripts/verify --only build` against a loopback pricing fixture):

```bash
node scripts/check-links.mjs http://localhost:3001
npm run check:seo -- http://localhost:3001
```

## Common failures and reproduction commands

| Failure symptom | Cause | Reproduction / fix |
| --- | --- | --- |
| Exit code `2`: `Expected Node v22.24.0...` (or npm / prek mismatch) | Wrong active Node, npm, or prek version | Activate Node `22.24.0`, npm `10.9.9`, `prek 0.6.1`, and rerun `./scripts/bootstrap` |
| Velite schema or reference failure | Unknown frontmatter key, invalid date, or missing author/tag/related slug | Run `npm run content:check` (`velite build --strict`) |
| Stale or drifted HTTP contract pin | `contracts/http/` digest or generated `schema.d.ts` mismatch | Run `node scripts/http-contract.mjs` (or `./scripts/verify --only fast`); update via `node scripts/http-contract.mjs /path/to/backend FULL_40_CHAR_SHA` |
| `lib/` architecture boundary lint error | Runtime import of `#site/content`, `.velite`, `lib/content-index`, or `next/*` inside a pure `lib/` helper | Run `npm run lint && node --experimental-strip-types --test lib/architecture.test.ts` |
| Loopback pricing check refuses to start (exit 2) or fails assertions | `CLIPINSIGHTS_API_URL` set to a non-loopback host, or rendered pricing / Pro annual handoff changed | `unset CLIPINSIGHTS_API_URL && ./scripts/verify --only build` and `node --experimental-strip-types --test lib/handoff.test.mjs` |
| `metrics.py validate` fails in `./scripts/verify --only test` | Broken markdown link, missing scenario test file, or expired exception/flake | Run `python3 -B scripts/factory/metrics.py validate` and inspect `scripts/factory/governance.json` |

## Ownership and operations

- **Confirmed release approvers (recorded 21 December 2026):** `@anaswaleedtahir` (Content, routes, SEO, public UX, pricing & handoff) and `@zubayr-ahmad` (Dependencies, hooks, verification, hosting & recovery).
- **Scheduled live qualification policy:** Public read-only GET probes only, with **no paid calls** and zero credentials.
- See [VALIDATION.md](VALIDATION.md), [DEPLOYMENT.md](../DEPLOYMENT.md), [RELEASE_AND_RECOVERY.md](RELEASE_AND_RECOVERY.md), and [OPERATIONS.md](OPERATIONS.md). Content import utilities under `scripts/` are maintenance tools and are not part of the normal build or deployment process.
