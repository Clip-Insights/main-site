# Main Site Release Qualification and Recovery Runbook

This runbook governs releases and rollback recovery for the Clip Insights public website (`Clip-Insights/main-site`, hosted on Vercel at `https://clipinsights.org`). It is completely separate from the dashboard (`Clip-Insights/web-app` / `https://app.clipinsights.org`).

## 1. Distinct Vercel Target Inventory

Values recorded from `docs/DEPLOYMENT_STATUS.md` (25 October 2026) are distinguished from currently unverified live state. Do not fabricate live deployment IDs or provider status; update unverified cells only after direct operator inspection in Vercel.

| Field | Value | Verification state |
| --- | --- | --- |
| Source repository | `Clip-Insights/main-site` (`main`) | Confirmed |
| Required PR & `main` check | `main-site-verify` (ruleset `29739032`) | Confirmed |
| Advisory PR checks | `pricing-handoff`, `factory-evidence` (never override a failed `main-site-verify`) | Confirmed |
| Canonical production origin | `https://clipinsights.org` (`www.clipinsights.org` 308 -> apex) | Confirmed |
| Dashboard handoff target | `https://app.clipinsights.org/signup?plan=pro&billing=annual&utm_source=main-site&utm_content=pricing` | Confirmed |
| Vercel project name | `zubayr-ahmads-projects/clip-insights-main-site` | Documented in `docs/DEPLOYMENT_STATUS.md` (must never be `clip-insights-fe`) |
| Vercel project ID | `prj_EluXZfdq4C30qPF7PdSp4WLy6fvF` | Documented in `docs/DEPLOYMENT_STATUS.md` (25 Oct 2026) |
| Intended public backend API origin | `https://clipinsights-159611886407.europe-west1.run.app` (`CLIPINSIGHTS_API_URL` optional, bare origin, no secrets) | Confirmed in `lib/pricing.ts` and `DEPLOYMENT.md` |
| Historical deployment baseline (25 Oct 2026) | `dpl_9r2VBn1jiQexE8UyEq7vHxC2PeK9` (`627a8614bc7826994d12218e47effef7b8b747c9`) | Historical record only — **not** confirmed as current rollback target |
| Current live deployed SHA | GitHub Vercel commit status reported success for `24923b7` (21 Dec 2026) and previous candidate `2bf0ccc` under `zubayr-ahmads-projects/clip-insights-main-site` | **Unverified production alias** — confirm live alias mapping in Vercel |
| Active rollback deployment ID (`dpl_*`) | Previous candidate `2bf0ccc` observed in Vercel deployment status (21 Dec 2026); exact `dpl_*` *not confirmed* | **Unverified** — confirm `dpl_*` in Vercel |
| Vercel Git auto-deploy status | Manual CLI worked on 25 Oct 2026; Vercel commit statuses observed on `main` (21 Dec 2026), host enforcement unconfirmed | **Unverified** |
| Authorized release approvers (promotion & rollback) | `@anaswaleedtahir`, `@zubayr-ahmad` | **Confirmed by user (21 Dec 2026)** — confirm Vercel team permissions and promotion controls |

### Open release risks

- **Out-of-band deployments:** This repository does not push directly to Vercel from GitHub Actions. If Vercel Git integration is active (or an operator runs `vercel --prod` manually), Vercel could deploy a commit without waiting for `Release evidence (main)`. Until an authorized operator confirms Vercel's Ignored Build Step or manual promotion controls on `prj_EluXZfdq4C30qPF7PdSp4WLy6fvF`, treat out-of-band deploys as an open release risk.
- **No secrets in public site:** `main-site` requires zero backend credentials, OAuth secrets, database URLs, or extension tokens. `scripts/release-qualify.mjs` rejects secret-named env inputs.
- **Backend-first publish order for contract updates:** Whenever `contracts/http/public_catalog.json` changes, merge the `Clip-Insights/backend` commit to `main` first and re-run `node scripts/http-contract.mjs /path/to/backend <final-backend-main-sha> && ./scripts/verify` (re-pinning if the backend PR is squashed or rebased).
- **GitHub repository security settings (external admin action):** Read-only GitHub API inspection confirmed that repository-level **Dependabot alerts**, **Dependabot security updates**, **Secret scanning**, and **Secret scanning push protection** are all currently disabled on `Clip-Insights/main-site` and require a repository administrator to enable in GitHub Settings -> Code security and analysis.

## 2. CI Release Evidence (`verify.yml`)

1. `main-site-verify` runs `./scripts/bootstrap --no-hooks` and `./scripts/verify` (strict Velite content generation, `tsc --noEmit`, ESLint, unit + release-qualification negative tests, Next.js webpack production build, loopback pricing success/outage checks, link crawl, and SEO audit) on every PR, merge group, and push to `main`.
2. On `main` push (or `workflow_dispatch` on `main`), `Release evidence (main)` runs `node scripts/release-qualify.mjs`, tying the exact merged SHA to `main-site-verify`, runtime pins, backend contract lock (`contracts/http/lock.json`), `redirects.json`, `lib/site.ts`, and distinct Vercel project metadata. It always uploads `main-site-release-evidence-<attempt>` (`release-evidence.json`) and fails the job if `main-site-verify` did not succeed.

## 3. Operator Release Qualification Procedure

Deploy `web-app` before any `main-site` change that introduces new plan slugs or signup query parameters.

Before promoting or confirming a production release from a clean checkout of the verified `main` SHA:

```bash
# Signed in to `gh`: build the exact verified SHA and qualify it, its target and .next/.
node scripts/release-qualify.mjs \
  --sha "$(git rev-parse HEAD)" \
  --build-release \
  --api-url "https://clipinsights-159611886407.europe-west1.run.app" \
  --vercel-project-name "zubayr-ahmads-projects/clip-insights-main-site" \
  --vercel-project-id "prj_EluXZfdq4C30qPF7PdSp4WLy6fvF" \
  --prev-deployment-id "dpl_<confirmed-current-live-deployment>" \
  --prev-sha "<confirmed-current-live-40-hex-sha>" \
  --strict-release \
  --json release-evidence.json
```

`--strict-release` fails unless:
- `--sha` is the checked-out commit, with no local changes and no local `.env` files.
- GitHub reports `main-site-verify` and `Release evidence (main)` as successful on that SHA. The script reads the results itself; they cannot be passed in.
- `.next/` was built by this run (`--build-release`).
- `CLIPINSIGHTS_API_URL` is a bare `https://` backend origin (not loopback, test, `.invalid`, path-bearing, or frontend origin).
- Target matches `https://clipinsights.org`, `zubayr-ahmads-projects/clip-insights-main-site`, and `prj_EluXZfdq4C30qPF7PdSp4WLy6fvF` (rejecting `app.clipinsights.org` / `clip-insights-fe` cross-target errors).
- `.next/` is complete: every file its own manifests, traces and rendered pages refer to exists and is not empty, every `app/` route has server code, and the `/privacy-policy` and `/terms-and-conditions` redirects are compiled in. No deployed file contains a loopback, `.test` or `.invalid` URL. `artifact_sha256` covers every deployed file.
- Active rollback deployment ID and SHA were supplied by an operator.

After Vercel promotes the deployment, run the bounded read-only availability check:

```bash
./scripts/verify-live --json live-check.json
```

## 4. Rollback and Recovery Drill

If a deployment breaks public routes, canonical URLs, legacy WordPress/policy redirects, `www`->apex redirect, or the `/pricing?billing=annual` handoff into `app.clipinsights.org`:

1. **Confirm distinct Vercel target:** Open project `zubayr-ahmads-projects/clip-insights-main-site` (`prj_EluXZfdq4C30qPF7PdSp4WLy6fvF`). Do **not** touch `app.clipinsights.org` (`clip-insights-fe`).
2. **Restore previous compatible deployment:** Promote the operator-confirmed `previous_known_good_deployment_id` (`dpl_*`) in Vercel Instant Rollback / Deployments.
3. **Verify recovery:**
   - Run `./scripts/verify-live --json rollback-check.json` and confirm HTTP 200 on core routes, canonical URLs on `https://clipinsights.org`, 308 on `www.clipinsights.org` and all `redirects.json` entries, 404 on unknown routes, `/robots.txt`, `/sitemap.xml`, and `/sample-notes.pdf`.
   - Open `https://clipinsights.org/pricing?billing=annual` and confirm the Pro annual link resolves to `https://app.clipinsights.org/signup?plan=pro&billing=annual&utm_source=main-site&utm_content=pricing` and lands cleanly on the deployed dashboard sign-in flow.
   - Remember: if `/pricing` shows `"Plan details are temporarily unavailable."` while all other pages work, triage Cloud Run (`https://clipinsights-159611886407.europe-west1.run.app`) separately; rolling back `main-site` does not fix a backend outage.
4. **Reconcile Git state:** Revert the faulty PR on `Clip-Insights/main-site` `main` through a normal verified PR passing `main-site-verify`.

### Recovery rehearsal log

*No hosted Vercel rollback rehearsal has been executed yet. Do not pre-fill this table; record actual operator evidence when performed.*

| Date (UTC) | Operator | Vercel project ID | Rolled-back `dpl_*` (SHA) | Restored `dpl_*` (SHA) | `./scripts/verify-live` | Annual handoff to `app.clipinsights.org` | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| *Pending* | | `prj_EluXZfdq4C30qPF7PdSp4WLy6fvF` | | | | | |

## 5. Trigger Separation and Triage (L2)

| Trigger | Workflow / Command | Scope | Failure response |
| --- | --- | --- | --- |
| Commit / push | `prek` / `./scripts/verify` | Offline Velite strict build, `tsc --noEmit`, ESLint, unit + release negative tests, loopback pricing + link + SEO audits | Fix locally before pushing |
| Pull request / merge queue | `.github/workflows/verify.yml` (`main-site-verify`) | Fully offline deterministic checks; zero secrets | Blocks merge (ruleset `29739032`) |
| `main` push | `.github/workflows/verify.yml` (`release-evidence`) | Re-verifies merged SHA, emits `release-evidence.json` | Holds release |
| Scheduled / manual advisory | `.github/workflows/scheduled-advisory.yml` (`main-site-live-availability`, `main-site-dependency-advisories`) | Bounded read-only GET checks (`./scripts/verify-live`) and advisory `npm audit` | Never blocks PRs. Triage by category: `upstream_backend_availability` -> Cloud Run plans/billing outage; `provider_or_availability` -> Vercel/DNS (`zubayr-ahmad`); `site_regression` -> site routes/redirects/SEO/handoff (`anaswaleedtahir`); advisories -> reviewed dependency PR (`zubayr-ahmad`) |

**Controlled accounts and no-paid-calls policy (confirmed 21 December 2026):** Scheduled live qualification uses public read-only GET requests only — no accounts, secrets, or paid calls are used by `Clip-Insights/main-site`.
