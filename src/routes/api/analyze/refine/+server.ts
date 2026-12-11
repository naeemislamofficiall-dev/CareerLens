import { randomUUID } from "node:crypto";
import { type RequestHandler, json } from "@sveltejs/kit";
import { z } from "zod";
import { REFINE_GUARD, guard } from "#lib/server/guard/index.js";
import { flattenCv } from "#lib/server/scoring/flatten.js";
import { scoreReport } from "#lib/server/scoring/report.js";

const MAX_BODY = 300 * 1024;

// requirements is checked again inside scoreReport: every jdEvidence must be in the job post.
const bodySchema = z.object({
    cv: z.unknown(),
    jdText: z.string().min(100).max(20000),
    requirements: z.array(z.unknown()).max(40),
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

    const declared = Number(request.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > MAX_BODY) {
        return failure("PAYLOAD_TOO_LARGE", 413, requestId, "The request is too large.");
    }

    const gate = await guard(event, REFINE_GUARD, requestId);
    if (!gate.ok) return gate.response;

    try {
        const text = await request.text();
        if (text.length > MAX_BODY) {
            await gate.refund();
            return failure("PAYLOAD_TOO_LARGE", 413, requestId, "The request is too large.");
        }

        let raw: unknown;
        try {
            raw = JSON.parse(text);
        } catch {
            await gate.refund();
            return failure("VALIDATION_ERROR", 400, requestId, "The request is not valid.");
        }

        const parsed = bodySchema.safeParse(raw);
        if (!parsed.success) {
            await gate.refund();
            return failure("VALIDATION_ERROR", 400, requestId, "The request is not valid.");
        }

        const cvText = flattenCv(parsed.data.cv);
        if (cvText.length < 20) {
            await gate.refund();
            return failure("CV_EMPTY", 422, requestId, "Your reviewed CV has too little text.");
        }

        const jdText = parsed.data.jdText.normalize("NFC").trim();
        const result = scoreReport({
            cv: parsed.data.cv,
            cvText,
            jdText,
            requirements: parsed.data.requirements,
        });
        return json({ ok: true, data: result }, { headers: { "X-Request-Id": requestId } });
    } catch (error) {
        await gate.refund();
        // Never log CV/JD text, only request id and error type.
        console.error(
            JSON.stringify({
                event: "refine_internal_error",
                requestId,
                name: error instanceof Error ? error.name : "unknown",
            }),
        );
        return failure("INTERNAL", 500, requestId, "Something went wrong on our side.");
    }
};