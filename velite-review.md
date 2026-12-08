# Velite setup review: final re-run

**Overall score: 10 / 10, up from 7.0** (it was 9.5 after the first fix round).
- **Fixed:** all 14 baseline issues, plus 3 of the 4 low items left after round 1.
- **Remaining:** one information-only note (R2: some heading anchors changed). It costs no points.

**Verified on the fixed tree (uncommitted working tree on branch `ccr-1409f3ab-0ycw2i`):**
- `npm test`: 33/33 pass.
- `npm run lint`: exit 0.
- `npx tsc --noEmit`: exit 0.
- `npm run content:check` (`velite build --strict`): pass.
- `npm run build`: exit 0, with 39 static pages generated.
- **Negative test (round 1):** a post with `author: nobody` makes `npm run build` **exit 1**, with `Broken content references: …`.
- **Rendered check:** the post page shows the same author link, tag names and TOC anchors as before. All 5 TOC links resolve to heading ids.

---

## 1. Architecture: clean from content to page, with no open problem spots

Content goes from the source files, through the Velite collections, into `.velite`, and then to the pages through the `#site/content` alias. **Green** nodes were problems in the baseline and are now fixed.

```mermaid
flowchart LR
  subgraph SRC["content/"]
    P["posts/*.mdx - 11 files"]
    G["guides/*.mdx - 4 files"]
    PG["pages/*.mdx - 4 files"]
    AU["authors/*.md - 1 file"]
    TG["tags/*.md - 4 files"]
  end
  subgraph CFG["velite.config.ts - all schemas .strict()"]
    CP["Post: s.slug, s.isodate, s.toc, s.metadata, s.mdx, permalink"]
    CG["Guide: permalink"]
    CPG["Page: reserved slugs, permalink"]
    CA["Author"]
    CT["Tag"]
    PREP["prepare hook: author, tag and related checks"]
    RS["rehype-slug: heading ids match the TOC"]
  end
  OUT[".velite/ - gitignored"]
  AS["public/static/ - gitignored"]
  ALIAS["tsconfig alias #site/content"]
  subgraph APP["Next.js app"]
    IDX["lib/content-index.ts - author and tag Maps, built once"]
    LIB["lib/content.ts - draft filter"]
    MDX["components/mdx-content.tsx - shared component map"]
    ROUTES["app/blog, app/guides, app/[slug], sitemap, rss"]
  end
  P --> CP
  G --> CG
  PG --> CPG
  AU --> CA
  TG --> CT
  CP --> PREP
  CA --> PREP
  CT --> PREP
  PREP --> OUT
  CG --> OUT
  CPG --> OUT
  RS --> OUT
  CFG --> AS
  OUT --> ALIAS
  ALIAS --> IDX
  ALIAS --> LIB
  ALIAS --> ROUTES
  IDX --> ROUTES
  LIB --> ROUTES
  ROUTES --> MDX
  classDef fixed fill:#d3f9d8,stroke:#2b8a3e,color:#123
  class PREP,RS,AS,IDX,MDX fixed
```

---

## 2. Score: every rubric area is now at full marks

```mermaid
%%{init: {"themeVariables": {"xyChart": {"plotColorPalette": "#c7ccd4, #f59f00, #2f6fdd"}}}}%%
xychart-beta
  title "Max (grey), baseline (orange), final (blue)"
  x-axis ["Schema", "Type safety", "Build/dev", "MD/MDX", "Assets", "Content org", "Perf/maint", "Errors/DX"]
  y-axis "Points" 0 --> 2
  bar [2, 1.5, 1.5, 1.5, 1, 1, 1, 0.5]
  bar [1.25, 1.25, 1, 1, 0.75, 0.75, 0.75, 0.25]
  bar [2, 1.5, 1.5, 1.5, 1, 1, 1, 0.5]
```

| Area | Before | After | Why |
|---|---|---|---|
| Schema quality | 1.25 | **2 / 2** | Uses `s.toc`, `s.metadata`, `.strict()` everywhere, reserved page slugs, permalinks and a `prepare` reference check (`velite.config.ts:47-48`, `:51`, `:121-129`, `:160-187`). The unused `raw` and `categories` are removed. |
| Type safety in usage | 1.25 | **1.5 / 1.5** | No `ReactNode` cast (`components/article-body.tsx:2`). Typed `ReadonlyMap<string, Author>` lookups (`lib/content-index.ts:8-9`). Fixtures match the generated `Post` (`lib/content.test.ts`). |
| Build and dev integration | 1.0 | **1.5 / 1.5** | Production builds are strict (`next.config.ts:12-16`), and a broken post fails `next build` (tested). Dev still watches and only warns. |
| Markdown/MDX pipeline | 1.0 | **1.5 / 1.5** | `rehype-slug` (`velite.config.ts:153`). The TOC comes from `post.toc` (`app/blog/[slug]/page.tsx:35`). One shared component map (`components/mdx-content.tsx:15-23`, `:44`). |
| Assets and output | 0.75 | **1 / 1** | `/public/static/` is gitignored (`.gitignore:20`). |
| Content organisation | 0.75 | **1 / 1** | Five collections, each with a matching folder. The orphan categories folder is removed. Guides and pages are formatted and commented (`velite.config.ts:90-138`). |
| Performance and maintainability | 0.75 | **1 / 1** | No per-page regex. Author and tag lookups are Maps built once (`lib/content-index.ts:8-9`). `raw` is no longer generated, and the config is commented. |
| Error handling and DX | 0.25 | **0.5 / 0.5** | Clear `prepare` messages. A `content:check` script and an "Adding content" guide (`docs/DEVELOPMENT.md:37`). |

### 10 of 10 points earned

```mermaid
%%{init: {"themeVariables": {"pie1": "#2f9e44"}}}%%
pie showData
  title 10 of 10 points earned
  "Earned" : 10
```

---

## 3. What was fixed (17 issues across two rounds)

| ID | Fix | Evidence |
|---|---|---|
| H1 | Production builds run with `strict`, so invalid content fails the build. | `next.config.ts:12-16`; negative test exits 1 |
| M1 | A `prepare` check covers author, tags and `relatedSlugs`, and the author link is no longer hard-coded. | `velite.config.ts:160-187`, `app/blog/[slug]/page.tsx:34` |
| M2 | `rehype-slug`, `s.toc()` and `s.metadata()` replace the regex helpers. Reading-time figures are unchanged. | `velite.config.ts:47-48`, `:153`; `lib/article.ts:1` |
| M3 | One shared MDX component map is used by posts, guides and pages. | `components/mdx-content.tsx:15-23`, `:44` |
| L1 | `public/static` is gitignored. | `.gitignore:20` |
| L2 | The author `content` field, which never ran, is removed. | `velite.config.ts:61-73` |
| L3 | The slug comment is corrected. | `velite.config.ts:18-19` |
| L4 | `canonicalUrl` is wired into the metadata, and `coverImage` renders through `next/image`. | `lib/seo.ts:5-14`, `app/blog/[slug]/page.tsx:22`, `:34` |
| L5 | Categories are resolved: first validated in round 1, then removed as unused in R4 below. | see R4 |
| L6 | `clean` is set in one place only. | `velite.config.ts:147-148` |
| L7 | Every schema is `.strict()`. An unknown key fails a strict build (tested). | `velite.config.ts:4-7`, `:51` |
| L8 | Guides and pages have `permalink`, and routes use it. | `velite.config.ts:90-138`, `app/sitemap.ts:25` |
| L9 | Page slugs reserve the top-level route names. A page with `slug: pricing` fails (tested). | `velite.config.ts:121-129` |
| L10 | Adds a `content:check` script and an authoring guide. | `package.json:22`, `docs/DEVELOPMENT.md:37` |
| R1 | The unused `raw` field is removed from posts, guides and pages. | `velite.config.ts:30-138`; `lib/content.test.ts` |
| R3 | Author and tag lookups use Maps built once instead of `find()` on every render. | `lib/content-index.ts:8-9`; `app/blog/[slug]/page.tsx:27`, `:35`; `components/post-list.tsx:10-11`; tag and author routes `:26`, `:34`/`:35` |
| R4 | The WordPress leftover `content/categories/` and its collection are removed, and the docs are updated. The migration script is commented. | `velite.config.ts:150`, `ARCHITECTURE.md:17`, `scripts/migrate-wp-to-mdx.mjs:231` |

---

## 4. Remaining: one information-only note, no issues

```mermaid
%%{init: {"themeVariables": {"pie1": "#2f9e44", "pie2": "#868e96"}}}%%
pie showData
  title 17 fixed, 1 information note left
  "Fixed" : 17
  "Info note (R2)" : 1
```

| # | Note | Where | Action |
|---|---|---|---|
| R2 | `rehype-slug` changed some anchor ids. For example, "1. Give the session…" became `#1-give-the-session-a-question`, so an outside deep link to an old anchor opens the page but doesn't jump to the section. Nothing on the site links to the old ids. | `velite.config.ts:153` | None needed, unless analytics show outside links to specific headings. |

Behaviour notes (by design):
- `next dev` only warns about broken references, so the dev server keeps running (`velite.config.ts:185-186`).
- The TOC lists the top-level headings only.

---

## 5. Comparison with the official example: matches or beats it everywhere it matters

● matches · ◐ differs, neutral · ○ differs, worse · ★ differs, better

| Aspect | Before | After | Reason |
|---|:-:|:-:|---|
| `output` block | ● | ◐ | The same values, but `clean` lives in `next.config.ts` per phase (`velite.config.ts:141-149`). |
| Collection layout | ◐ | ◐ | One folder per type. Site config stays in `lib/site.ts`. |
| Schema helpers | ○ | ● | Uses `s.toc`, `s.metadata`, reserved slugs and a `prepare` hook, like the example. |
| Schema strictness | ◐ | ★ | `.strict()` on every collection. The example has none. |
| SEO and draft fields | ★ | ★ | Length-limited SEO fields, `canonicalUrl` wired in. |
| How `next.config` starts Velite | ★ | ★ | Awaited, phase-aware and strict in production. The example uses a fire-and-forget `import().then()`. |
| Build scripts | ◐ | ◐ | Still forces `--webpack`. Has `content:check`, which plays the role of the example's `content` script. |
| tsconfig alias | ◐ | ◐ | `#site/content` (docs) vs `#velite` (example). |
| `.gitignore` | ○ | ● | Both `/.velite` and `/public/static`. |
| MDX runtime | ★ | ★ | Typed, with a compile cache. |
| MDX component map | ○ | ● | A shared map merged with overrides, as in the example. |
| Reference lookups | ◐ | ★ | Maps built once. The example uses `find()` per page. |
| Code highlighting | ◐ | ◐ | Still not needed: the content has no code blocks. |

---

## 6. Next steps

1. **Commit the fixes.** They are verified but still uncommitted.
2. **Later:** Velite 1.0 (currently `1.0.0-alpha.3`) replaces the manual `next.config` start with `@velite/plugin-next` and moves to Zod 4. Plan the upgrade once it is stable.
3. **Optional:** add `rehype-pretty-code` if posts ever include code blocks.

---

## 7. Not determinable and assumptions

- **Why `--webpack` is forced** (`package.json:15-16`), and **why `sharp` is pinned to 0.35.5** (`package.json:9-13`): not determinable from the code.
- **Rendered output:** checked from the production build's static HTML only. No browser click-through was done.
- **`docs/superpowers/specs/2026-07-12-nextjs-content-site-design.md:37`** still mentions categories as an open design question. It is a historical spec, so it was left unchanged.
- **Docs:** read from `zce/velite` at tag `v0.4.0`, because velite.js.org was blocked from this environment.

---

## 8. Build and dev timeline: production builds stop on bad content

```mermaid
sequenceDiagram
  autonumber
  actor Dev as Developer
  participant Next as next (webpack)
  participant Cfg as next.config.ts
  participant V as Velite 0.4.0
  participant Out as .velite and public/static
  Note over Dev,Out: npm run dev
  Dev->>Next: next dev --webpack
  Next->>Cfg: load config, phase is dev server
  Cfg->>V: await build, watch true, strict false
  V->>Out: write data, types and assets
  V-->>Cfg: done, reference problems printed as warnings
  Cfg-->>Next: return config
  loop on content or config change
    V->>Out: rebuild changed collection
    Next->>Next: hot reload
  end
  Note over Dev,Out: npm run build
  Dev->>Next: next build --webpack
  Next->>Cfg: load config, phase is production build
  Cfg->>V: await build, clean true, strict true
  V->>Out: clean, then validate
  alt schema issue or broken reference
    V-->>Cfg: throws Schema validation failed or Broken content references
    Cfg-->>Next: config load fails
    Next-->>Dev: build exits 1
  else all files valid
    V->>Out: write data
    V-->>Cfg: done
    Cfg-->>Next: return config
    Next->>Next: type-check and prerender 39 pages
  end
```
