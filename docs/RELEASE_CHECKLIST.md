# Release checklist (v0.1.0 private)

- [ ] Leaked secrets rotated (Upstash, GUEST_COOKIE_SECRET, BETTER_AUTH_SECRET, Google, GitHub)
- [ ] Production GitHub OAuth app + Google redirect set to Vercel domain
- [ ] Vercel env set, Deployment Protection ON
- [ ] bun run format/lint/check/test:unit green; bun run build green
- [ ] Phone smoke: login, upload, JD, result, save, history, delete
- [ ] Origin check works on Vercel; client IP is real
- [ ] Function region sin1; SSE route finishes

## Before public beta
- [ ] Lawyer review of Privacy/Terms
- [ ] Real Claude eval: fabricated claims = 0
- [ ] Salary: verified data or approved illustrative banner
- [ ] Parse benchmark >= 90% on real CVs
- [ ] Backup restore practiced; rollback plan written