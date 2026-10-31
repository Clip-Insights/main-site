# Search visibility and pricing decisions

Research and implementation review: 31 October 2026.

## What this work changes

The site now gives search visitors more than a homepage and a generic product description. A dedicated YouTube note-taking page explains the supported workflow, a worked example makes the result inspectable, and focused articles answer the questions that lead into those pages. These are candidate search intents grounded in the product; no search-volume or ranking estimates have been assumed.

| Visitor question | Destination | Role |
| --- | --- | --- |
| Can I take notes beside a YouTube lesson? | `/youtube-notes` | Product evaluation: supported browser, tools, account requirements and limitations. |
| What do the finished notes look like? | `/examples/gradient-descent` | Worked example with original illustrative material and a real export-renderer PDF. |
| How should I take lecture notes? | `/blog/youtube-lecture-notes` | Practical instructions and a reusable note structure. |
| How do timestamps help? | `/blog/timestamped-notes` | A concrete note example and the route back to the source. |
| How do I turn notes into a PDF? | `/blog/youtube-notes-to-pdf` | Export instructions, output preview and local-versus-uploaded storage. |
| What should I note during a coding tutorial? | `/blog/learn-from-programming-tutorials` | An example template, reasoning and an independent test. |
| Can I rely on a video summary? | `/blog/check-ai-video-summaries` | Transcript limitations, visual omissions and a review checklist. |
| What does it cost? | `/pricing` | Public prices, actual allowances and an actionable plan choice. |

## Pricing references and adaptations

The references were used for decision structure, not copied visuals or product claims.

| Primary reference | Observed pattern | Clip Insights adaptation |
| --- | --- | --- |
| [Readwise Reader pricing](https://readwise.io/pricing/reader) | Clear billing period, benefits near the price, visible signup action, further detail below. | Plan benefits and signup are visible before technical limits. |
| [Glasp pricing](https://glasp.co/pricing) | Explains the free starting point and why someone would upgrade. | Free covers occasional study; paid tiers are explained through additional AI usage and storage. |
| [Notion pricing](https://www.notion.com/pricing) | Distinguishes who each plan suits and follows the initial choice with a feature comparison. | Short plan-use explanations precede the complete allowance matrix. |
| [Loom pricing](https://www.loom.com/pricing) | Visible billing choice, key features and signup/trial actions near the plan. | Monthly/annual choice and a direct Get Pro/Get Premium action; no unsupported free-trial promise. |

The public action carries `plan` and `billing` into signup, preserves them when switching to sign-in, and returns to the selected plan for an explicit checkout confirmation. Email signup preserves the choice through verification instructions and uses a time-limited, non-sensitive browser preference for verification links opened in another tab. Visiting a link never starts a charge automatically.

Prices come from the existing public backend catalogs. Annual prices show a monthly equivalent and the full yearly charge together; discounts are calculated from actual catalog values. The comparison does not invent prices, ratings, testimonials, awards, trials or unsupported features.

## Search guidance applied

- [Google: helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content): original examples and usable outputs, clear supported capabilities and limits; improve existing articles rather than mass-publish variants.
- [Google: crawlable links and descriptive anchor text](https://developers.google.com/search/docs/crawling-indexing/links-crawlable): normal links from the homepage, features, footer, guides and relevant articles. Related reading uses editorial selections and topical overlap rather than only recency.
- [Google: title links](https://developers.google.com/search/docs/appearance/title-link): clear, page-specific titles and descriptions, including distinct pagination descriptions.
- [Google: sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap): canonical public URLs and truthful article modification dates. Ignored priority/change-frequency fields have been removed.
- [Google: AI search features](https://developers.google.com/search/docs/appearance/ai-features): accessible textual explanations and existing SEO foundations; no special AI file or markup is claimed to guarantee inclusion.
- [Google: page experience](https://developers.google.com/search/docs/appearance/page-experience): semantic controls, image dimensions, small interactive boundaries and responsive layouts. No field Core Web Vitals improvement is claimed without real measurements.

Article-specific social images improve the presentation of shared links. They are distribution assets, not a claimed direct ranking boost. Article, breadcrumb, organization and website markup describe visible content without fabricated ratings. Auth/account-app pages have a noindex directive so the public site carries the search-facing product information.

## Verification and follow-up

Run unit tests, lint and a production build. With the built site running:

```sh
node scripts/check-links.mjs http://localhost:3050
npm run check:seo -- http://localhost:3050
```

The SEO audit checks every sitemap page plus blog pagination: unique titles/descriptions, self-canonicals, social URLs/descriptions, JSON-LD parsing, one H1, image dimensions, indexing directives and public crawler access. The separate link checker checks reachable local links, anchors, unknown-route status and legacy redirects. These checks verify the implementation, not Google indexing or rankings.

After deployment, Search Console is the source for actual query impressions, clicks, selected canonicals, indexing issues and field performance. Compare relevant non-brand queries and useful product actions over time. New indexing or citations cannot be promised from a local build, and repeated requests to index unchanged pages are not a growth strategy.

Deploy the account frontend before the public site so the new plan-selection links are understood. No backend endpoint or pricing-model change is required. The source repositories may become private without removing any public guide, example or product information from this site.

### Verification evidence

- Production builds pass for the public site and account frontend.
- Public-site tests: 33 passed. Account-frontend tests: 34 passed.
- SEO audit: 32 pages, including pagination; unique titles/descriptions, canonical and social URL consistency, 30 JSON-LD blocks, image dimensions and crawler access passed.
- Link audit: 39 local URLs, article anchors, missing-page handling and seven legacy redirects passed.
- Browser checks: pricing, the note-taking page, the worked example and two articles fit 360px, 768px and 1440px widths. Three representative share images render as 1200×630 PNGs.
- An isolated browser session with mocked account/payment responses retained Pro + annual billing through signup-to-login-to-plan-review. No checkout request occurred automatically; an explicit click sent only that plan/cycle, and a simulated checkout failure displayed feedback and restored the action. Already-authenticated users skipped signup and reached the selected plan.
- Main-site lint and lint for every changed app file pass. The account app's full lint command reports pre-existing issues in other source files and generated build output; this change does not claim to resolve that unrelated lint backlog.

No live account was created and no payment was submitted during these checks. Local implementation checks are not evidence of a ranking increase.
