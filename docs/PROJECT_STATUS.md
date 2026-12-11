# CareerLens: what is verified and what is not

Updated: 2026-12. Run the commands to check any line yourself.

## Built and tested

- CV PDF upload, parse, review form, job post input, match report with evidence quotes.
- Score from code, not from AI. Same input gives the same score (`bun run test:unit`).
- Hallucination filter on AI rewrites and summaries (unit tests with a fake AI provider).
- AI is optional: kill-switch (`AI_ENABLED`), daily token budget, and the report still works when AI is off.
- Auth (Google, GitHub), saved history, delete analysis, delete account.
- Security: same-origin checks, rate limit and quota (`bun run smoke:security`),
  two-account isolation (`bun scripts/smoke-idor.ts`), enforced CSP in production.
- Accessibility at 360 px with axe (`bun run test:e2e`).
- CI: lint, type check, unit tests, secret scan, dependency audit.

## Not done, on purpose or for lack of input

- Live model evaluation (fabricated claims, Bangla quality): needs a paid API key.
  The code and `bun run ai:live` are ready.
- Parse benchmark on real CVs and golden-set evaluation: need real, consented CVs and human labels.
  `bun run bench:parse` and `bun run eval:golden` are ready.
- Salary data: no verified source yet, so no numbers are shipped. The panel says so.
- Sentry error tracking, load test, backup restore practice.
- Lawyer review of the privacy policy and terms (needed before a public beta).
- Server-side state machine and retry endpoint: see `docs/adr/0002-client-driven-analysis.md`.