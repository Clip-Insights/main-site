# Deploy Clip Insights public site

This repository is the public site. Keep the existing `clip-insights-fe` project on `app.clipinsights.org`; they are separate deployments. Public content does not require API secrets or a database. Pricing reads the backend's existing public catalogs at request time and displays an unavailable state if they cannot be reached.

## Local checks

Run `./scripts/bootstrap`, then `./scripts/verify`; it includes the production build, link crawl and SEO audit. See [docs/VALIDATION.md](docs/VALIDATION.md) for the pinned tools and check groups, and [docs/RELEASE_AND_RECOVERY.md](docs/RELEASE_AND_RECOVERY.md) for release qualification (`scripts/release-qualify.mjs`), read-only live checks (`./scripts/verify-live`), and rollback recovery drills. For a manual production preview, run `npm run build` and `npm run preview`.

Markdown articles and product guides are validated and compiled by Velite during Next.js development/build. Public information pages live in `content/pages`, guides in `content/guides` and articles in `content/posts`. All contain finished copy. Existing WordPress slugs, publication dates and migration redirects are retained.

## Vercel

1. Commit and push the reviewed local changes to `Clip-Insights/main-site`.
2. Create/import a separate Vercel project for that repository. Select the Next.js framework preset and the repository root (`./`). Use `npm run build`; let Vercel detect the output directory. Use Node 22.x.
3. No environment variables are required for this site. Do not copy backend keys, Google client secrets, database credentials or extension tokens into it.
4. Verify the Vercel deployment URL, including guides, articles, contact, privacy, PDF download and an unknown path.
5. Add `clipinsights.org` to this new project's Domains settings. Add `www.clipinsights.org` and configure it to redirect to `https://clipinsights.org`.
6. At Namecheap Advanced DNS, remove only the conflicting parking/URL-redirect records for `@` and `www`. Enter the exact apex and `www` DNS records displayed by this new Vercel project. Do not substitute remembered IPs or another project's target.
7. Keep the existing `app` CNAME and nameservers. Wait for Vercel to validate both public-site names and issue HTTPS certificates. Test both HTTP-to-HTTPS and `www`-to-apex behavior after validation.

The canonical base URL is already `https://clipinsights.org`. The source has the confirmed support address `zubayrahmad0308@gmail.com`. `/privacy-policy` redirects to `/privacy`, and `/terms-and-conditions` redirects to `/terms` for common legacy links.

## Public pricing

`/pricing` renders prices and allowances on the server without login. It reads `/api/plans/` for monthly prices and limits and `/api/billing/catalog/` for annual prices and checkout availability. Account usage, subscriptions and payment actions remain in the web app.

The default API host matches the extension's production backend: `https://clipinsights-159611886407.europe-west1.run.app`. Set the optional server-side `CLIPINSIGHTS_API_URL` to a different backend origin for staging or when that host changes. Use an origin without `/api`. This is not a credential, and server-side requests need no browser CORS change.

Successful catalog responses use a 300-second revalidation interval. Requests have a five-second timeout. Prices are never substituted from static defaults: a plans failure shows recovery links, while a billing failure preserves monthly prices and limits with a visible notice. Verify monthly and annual views, guest allowances, and signup/app links after deployment. Active plan changes need no website redeploy. Annual billing shows the monthly equivalent and the full yearly charge together.

Page-specific canonical, Open Graph and Twitter metadata are generated together. The homepage identifies the organization and website with JSON-LD; guides, articles and pricing include breadcrumb markup. Structured data does not assert unverified reviews or awards.

## Plan selection and search verification

Deploy the account frontend before this public-site update. Paid plan links now point to `/signup?plan=pro&billing=annual` (with the selected values), and the frontend preserves this choice through signup, sign-in and email verification. After authentication, the app shows only that plan for review. The user must explicitly continue before checkout opens.

After starting a production preview, run `node scripts/check-links.mjs http://localhost:3050` and `npm run check:seo -- http://localhost:3050`. The latter checks all sitemap pages, metadata consistency, duplicate titles/descriptions, structured data and image dimensions. See [search visibility decisions](docs/SEARCH-VISIBILITY.md) for primary research sources and the content map.

## Store and identity links

Set the Chrome Web Store website to `https://clipinsights.org`, support URL to `https://clipinsights.org/contact` and privacy URL to `https://clipinsights.org/privacy`. Update public Google OAuth branding homepage/privacy/terms links where they still use the old domain. This does not change the correctly configured application origin or extension OAuth redirects.

The Chrome Store installation link uses the existing production extension ID. The homepage's interactive walkthrough contains original illustrative lesson content, explicitly labelled as a demonstration, and does not submit a live AI request. The downloadable sample is generated with the extension's PDF renderer from original sample content.

## Backend-independent launch versus product availability

The public pages, articles, guides, contact link and sample download can work while Cloud Run is unavailable. Backend billing restoration and an authenticated extension test remain necessary to verify live Google sign-in exchange, AI responses and PDF uploads. Publishing this website does not restore those services.

Privacy text describes the code's supported service providers and manual request path without claiming a fixed deletion schedule or provider training policy. Review it whenever the actual deployed providers, retention handling, payment processing or analytics change. The public site adds no advertising or analytics SDK.

Old `.com` traffic reaches a Vercel redirect only if the old domain's DNS points to Vercel. The preserved WordPress path redirects work on this deployed site; they cannot repair a domain outside your control.
