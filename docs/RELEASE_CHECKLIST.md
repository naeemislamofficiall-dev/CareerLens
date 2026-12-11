# Release checklist (v0.1.0 private)

- [ ] Leaked secrets rotated (Upstash, GUEST_COOKIE_SECRET, BETTER_AUTH_SECRET, Google, GitHub)
- [ ] Production GitHub OAuth app + Google redirect set to Vercel domain
- [ ] BETTER_AUTH_URL is exactly the deployed origin (otherwise /api/auth/* returns 404)
- [ ] Vercel env set, Deployment Protection ON
- [ ] bun run format/lint/check/test:unit green; bun run build green
- [ ] Phone smoke: login, upload, JD, result, save, history, delete
- [ ] Origin check works on Vercel; client IP is real
- [ ] Function region sin1; SSE route finishes
- [ ] Function region sin1; SSE route finishes
- [ ] Vercel env: AI_PROVIDER=claude (not mock), AI_ENABLED=true, AI_DAILY_TOKEN_BUDGET set, real model ids
- [ ] Production CSP header present (check the Vercel URL) and no "Refused to" in the browser console
- [ ] bun run smoke:security and bun scripts/smoke-idor.ts green; two-account IDOR check by hand on the Vercel URL
- [ ] bun run test:e2e green (accessibility at 360px)
- [ ] bun run ai:live: no fabricated claim; time and tokens noted
- [ ] db:push applied to the production database

## Before public beta
- [ ] Lawyer review of Privacy/Terms
- [ ] Real Claude eval: fabricated claims = 0
- [ ] Salary: verified data or approved illustrative banner
- [ ] Parse benchmark >= 90% on real CVs
- [ ] Backup restore practiced; rollback plan written