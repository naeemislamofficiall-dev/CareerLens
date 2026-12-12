import { randomUUID } from "node:crypto";
import { type RequestHandler, json } from "@sveltejs/kit";
import { z } from "zod";
import { AI_DAILY_TOKEN_BUDGET } from "$app/env/private";
import { getProvider } from "#lib/server/ai/index.js";
import type { CvBullet } from "#lib/server/ai/prompts.js";
import { runAi } from "#lib/server/ai/run.js";
import { redactText } from "#lib/server/cv/redact.js";
import { pickRelevantBullets } from "#lib/server/retrieval/bullets.js";
import {
    aiBudgetSpent,
    type GuardConfig,
    guard,
    recordAiTokens,
} from "#lib/server/guard/index.js";
import { flattenCv } from "#lib/server/scoring/flatten.js";

export const config = { maxDuration: 30 };

const MAX_BODY = 300 * 1024;
const MAX_CV_CHARS = 30000;
// PLACEHOLDER numbers, same status as the other guards.
const AI_GUARD: GuardConfig = { name: "ai", perMinute: 4, quota: 30 };

function extractBullets(cv: unknown): CvBullet[] {
    const out: CvBullet[] = [];
    const root = (cv as { sections?: unknown } | null)?.sections ?? cv;
    const exp = (cv as { experience?: unknown } | null)?.experience;
    if (!Array.isArray(exp)) return out;
    exp.forEach((entry, i) => {
        const bullets = (entry as { bullets?: unknown } | null)?.bullets;
        if (!Array.isArray(bullets)) return;
        bullets.forEach((b, j) => {
            if (typeof b !== "string") return;
            const text = redactText(b).trim();
            if (text.length >= 15 && text.length <= 300) {
                out.push({ ref: `exp${i}.b${j}`, text });
            }
        });
    });
    return out.slice(0, 60);
}

const bodySchema = z.object({
    cv: z.unknown(),
    jdText: z.string().min(100).max(20000),
    targetRole: z.string().max(100).optional(),
});

function failure(code: string, status: number, requestId: string, message: string) {
    return json(
        { ok: false, error: { code, message, requestId, retryable: status >= 500 } },
        { status, headers: { "X-Request-Id": requestId } },
    );
}

export const POST: RequestHandler = async (event) => {
    const { request } = event;
    const requestId = `req_${randomUUID().slice(0, 12)}`;

    const provider = getProvider();
    if (!provider) {
        return failure("AI_DISABLED", 503, requestId, "AI suggestions are off right now.");
    }
    // Daily cap: checked before the guard, so a capped request costs no guest quota.
    if (await aiBudgetSpent(Number(AI_DAILY_TOKEN_BUDGET))) {
        return failure("AI_DISABLED", 503, requestId, "AI suggestions are off right now.");
    }

    const declared = Number(request.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > MAX_BODY) {
        return failure("PAYLOAD_TOO_LARGE", 413, requestId, "The request is too large.");
    }

    const gate = await guard(event, AI_GUARD, requestId);
    if (!gate.ok) return gate.response;

    let input: {
        cvText: string;
        jdText: string;
        targetRole?: string;
        bullets?: CvBullet[];
    };
    try {
        const text = await request.text();
        if (text.length > MAX_BODY) throw new Error("too_large");
        const parsed = bodySchema.safeParse(JSON.parse(text));
        if (!parsed.success) throw new Error("invalid");
        const cvText = redactText(flattenCv(parsed.data.cv)).slice(0, MAX_CV_CHARS);
        if (cvText.length < 20) throw new Error("empty");
        const jdText = parsed.data.jdText.normalize("NFC").trim();
        const bullets = pickRelevantBullets(extractBullets(parsed.data.cv), jdText);
        input = {
            cvText,
            jdText,
            targetRole: parsed.data.targetRole,
            bullets: bullets.length ? bullets : undefined,
        };
    } catch {
        await gate.refund();
        return failure("VALIDATION_ERROR", 400, requestId, "The request is not valid.");
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
        async start(controller) {
            const send = (name: string, data: unknown) =>
                controller.enqueue(
                    encoder.encode(`event: ${name}\ndata: ${JSON.stringify(data)}\n\n`),
                );
            try {
                const started = Date.now();
                const outcome = await runAi(input, provider, (e) => send("stage", e));
                await recordAiTokens(outcome.usage.tokensIn + outcome.usage.tokensOut);
                // No CV/JD text here: only ids, time and token counts.
                console.log(
                    JSON.stringify({
                        event: "ai_usage",
                        requestId,
                        ms: Date.now() - started,
                        ...outcome.usage,
                    }),
                );
                const allFailed =
                    outcome.analyze.state === "failed" &&
                    outcome.rewrites.state === "failed" &&
                    outcome.summary.state === "failed";
                if (allFailed) await gate.refund();
                send("result", outcome);
                send("done", { requestId });
            } catch {
                await gate.refund();
                console.error(JSON.stringify({ event: "ai_route_error", requestId }));
                send("error", { code: "INTERNAL", requestId });
            } finally {
                controller.close();
            }
        },
    });

    return new Response(stream, {
        headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
            "X-Accel-Buffering": "no",
            "X-Request-Id": requestId,
        },
    });
};