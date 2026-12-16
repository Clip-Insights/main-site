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

## Run locally

Use Node.js 22.24.0 with npm 10.9.9. No backend credentials or database are required.

```bash
npm ci
npm run dev
```

Run `npm test`, `npm run lint`, and `npm run build` for verification.

## Local checks

Git hooks run these checks on your machine through [prek](https://prek.j178.dev). There is no cloud CI.

```bash
uv tool install prek==0.6.1   # once per machine
prek install           # once per clone
```

| When | What runs |
| --- | --- |
| On commit | ESLint on staged files, plus a type check |
| On push | Tests and production build |

Every commit is also checked for private keys, merge conflict markers and files over 1 MB. To run everything by hand, use `prek run --all-files` and `prek run --all-files --stage pre-push`.

Run `npm ci` first, since the hooks use the repo's own packages.

## Explore further

[Validation baseline and developer runbook](./docs/VALIDATION.md) · [Detailed architecture](./ARCHITECTURE.md) · [Development guide](./docs/DEVELOPMENT.md) · [Hosting configuration](./DEPLOYMENT.md)

Part of [Clip Insights](https://github.com/Clip-Insights): [Chrome extension](https://github.com/Clip-Insights/chrome-extension) · [web app](https://github.com/Clip-Insights/web-app) · [backend](https://github.com/Clip-Insights/backend).
