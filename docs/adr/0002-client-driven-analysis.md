# ADR 0002: Client-driven analysis flow for the beta

Status: proposed (needs owner approval)

## Context

The Blueprint (sections 2 and 4) describes one server pipeline: a single
POST /api/analyses runs parse, score and three AI calls, streams stages over
SSE, stores a status per stage, and offers POST /api/analyses/:id/retry.

What is built today:

- POST /api/cv/parse parses the PDF.
- POST /api/analyze scores the reviewed CV against the job post (no AI).
- (Removed) POST /api/analyze/ai used to run AI calls. AI features were removed, the report is rule-based.
  A failing call never breaks the others.
- POST /api/analyses saves the finished report for a signed-in user.
  Saved status is `completed` or `completed_partial`.
- The browser (sessionStorage) keeps the reviewed CV, the score and the AI
  result between the steps.

## Decision

Keep the client-driven flow for the beta.

## Consequences

- No durable `parsing`, `scoring`, `ai_enhancement` or `failed` states in the
  database, and no server retry endpoint. A failed AI part is retried by the
  user from the result page.
- A guest result lives only in the browser tab. Closing the tab loses it, so
  guests cannot reopen a report later.
- Saved reports are snapshots: `result` and `ai` are stored as they were shown.

## Revisit when

- p95 time to result is above 10 seconds, or
- we need background jobs or a server-side retry, or
- guest reports must survive a closed tab.