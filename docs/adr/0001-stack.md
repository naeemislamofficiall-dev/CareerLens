# ADR 0001: Stack

Decision: SvelteKit 3, Postgres (Neon), Drizzle, Better Auth. No AI provider: scoring is rule-based.
Reason: team choice; Blueprint Next/Mongo/Auth.js mapped 1:1 to this stack.
Consequences: Neon HTTP driver has no transactions (use db.batch); Better Auth is beta.
Guest data lives only in the browser (analysis.ownerId is NOT NULL).