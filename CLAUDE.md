# CareerLens: rules for Claude Code

## Project
CV (PDF) + job description -> explainable match score, evidence, gaps, bullet rewrites, EN/Bangla summary.
Full spec: docs/CareerLens-Blueprint.pdf (written for Next.js/Mongo; we use SvelteKit/Postgres, see "Stack" below).
Read ONLY the sections relevant to the current task, not the whole PDF.

## Core rule
AI only reads and writes text. Score and evidence truth come from deterministic TypeScript code.
Never invent data (no fake numbers, salaries, trends, percentages).

## Stack (differs from the PDF)
- SvelteKit + Svelte 5 + TypeScript strict, Tailwind v4
- Route Handlers -> `+server.ts`; React Hook Form -> Superforms + Zod; i18n -> Paraglide
- Postgres (Neon) + Drizzle (NOT Mongo/Mongoose)
- Bun for install/scripts/test; deploy runtime is Node
- Biome for lint/format. Scope: src/lib/server, src/lib/schemas, scripts
- Vitest for unit tests; Playwright for E2E
- PDF export = browser print, not react-pdf

## Before writing code
- Check the installed versions in package.json and read the official docs for Svelte 5, SvelteKit, Drizzle, Superforms, Paraglide. Do not write from memory; syntax changes often.
- If you have not seen a file, read it. Do not guess its contents.

## Workflow
- Work on one ticket/step at a time. Small changes, small commits (conventional commits: feat(scope): ...).
- Pure logic (parsing, scoring, redaction) lives in src/lib/server/... with a Vitest test next to it.
- After every change run: `bun run format`, `bun run lint`, `bun run check`, `bun run test:unit -- --run`. Fix failures before saying done.
- Report: what changed, which files, the check results.

## Never
- Never touch `.env` or commit secrets.
- Never commit real CV files (fixtures/ is gitignored).
- Never `git push`, never force-push, never delete branches. I do that.
- Never add a dependency without telling me why.
- Never log CV text or personal data.
