## Issue

<!-- Link the ticket with #123, owner/repo#123 or a GitHub issue URL. -->

## What changed

<!-- Explain the user-visible outcome and why this change is needed. -->

## Acceptance criteria

<!-- One observable outcome per line. Use a test path relative to this repository.
- [x] A partial answer survives a disconnect | src/features/chat/useChat.test.ts
- [x] The previous answer remains readable | manual: disconnected after the first token and confirmed the text remained
-->
- [ ] <!-- Outcome --> | <!-- path to a test or manual: observation -->

## Before and after

<!-- Attach before and after videos for animation, routing or interaction changes.
For static layout or styling changes, attach paired screenshots. Use the same
viewport, data and steps. Include both formats when separate changes need them.
For nonvisual work, show comparable test or command output. Redact sensitive
data. Use links reviewers can open. Explain any missing evidence. -->

- Scenario and steps:
- Before (base revision and evidence):
- After (tested revision and evidence):
- Observed difference:

## Verification

- [ ] Ran `./scripts/verify`
<!-- Include failed cases before the fix, skips and anything CI cannot verify. -->

## Compatibility

<!-- List affected API, storage or routing behavior, companion PRs and release order. Explain when there is no impact. -->

## Recovery

<!-- How can the release owner detect a failure and restore the previous behavior? -->

## Review checklist

<!-- Check an item once it is reviewed, or say under Compatibility or Recovery why it does not apply. These boxes are not acceptance evidence. -->
- [ ] **Changed behavior & tests:** New or changed behavior is covered by unit tests (`lib/*.test.*`, `scripts/*.test.mjs`) and `./scripts/verify` loopback checks with no unapproved skips or retries ([validation](https://github.com/Clip-Insights/main-site/blob/main/docs/VALIDATION.md)).
- [ ] **Contracts & `lib/` boundaries:** Pure helpers under `lib/` do not import `#site/content`, `.velite`, `lib/content-index`, or `next/*` at runtime; `contracts/http/` was updated via `node scripts/http-contract.mjs` if catalog payloads changed; Pro annual handoff passes `lib/handoff.test.mjs` ([HTTP contracts](https://github.com/Clip-Insights/main-site/blob/main/contracts/http/README.md)).
- [ ] **User-facing states:** Monthly and annual pricing views render accurately and degrade safely when plan or billing catalogs are unreachable without breaking other routes.
- [ ] **Accessibility, SEO & routing:** Semantic markup, canonical URLs on `https://clipinsights.org`, strict Velite content schema (`npm run content:check`), and legacy redirects in `redirects.json` are preserved.
- [ ] **Rollback, release & operations:** Cross-repo release ordering (`web-app` before new plan slugs/query params), recovery steps, and any exception/incident record align with [release & recovery](https://github.com/Clip-Insights/main-site/blob/main/docs/RELEASE_AND_RECOVERY.md) and [operations](https://github.com/Clip-Insights/main-site/blob/main/docs/OPERATIONS.md).
