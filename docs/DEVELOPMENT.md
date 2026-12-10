# Local development

Setup, configuration, build, and verification instructions for the public website.

## Run locally

Use Node.js 22.16 or later and npm.

```bash
git clone https://github.com/Clip-Insights/main-site.git
cd main-site
npm ci
npm run dev
```

The public site requires no backend environment variables, database, or API keys. Account and AI features are accessed through the separate web app and extension.

The public pricing route reads anonymous plan and billing catalogs on the server. Its default host matches production. To use another backend, set the optional `CLIPINSIGHTS_API_URL` to that backend's origin. The route handles an unreachable catalog without preventing other pages from rendering. See [deployment configuration](../DEPLOYMENT.md#public-pricing) for caching and failure behavior.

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
| `public/sample-notes.pdf` | Sample study notes generated with the extension's PDF renderer. |
| `lib/site.ts` | Website, app, store, and contact configuration. |
| `redirects.json` | Route redirects and policy aliases. |

Velite builds typed content during `next dev` and `next build`.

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

This runs `velite build --strict`. It fails on any schema issue or broken reference, as `npm run build` does. `npm run dev` only prints warnings for the same problems, so run the check before you open a pull request.

## Verify

```bash
npm test
npm run lint
npm run build
npm run preview
```

With the preview running, check internal links in another terminal:

```bash
node scripts/check-links.mjs http://localhost:3001
npm run check:seo -- http://localhost:3001
```

Deployment configuration is described in [DEPLOYMENT.md](../DEPLOYMENT.md). Content import utilities under `scripts/` are maintenance tools and are not part of the normal build or deployment process.

