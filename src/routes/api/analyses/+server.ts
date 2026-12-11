import { createHash, randomUUID } from "node:crypto";
import { type RequestHandler, json } from "@sveltejs/kit";
import { and, count, eq } from "drizzle-orm";
import { z } from "zod";
import { apiFail, isSameOrigin, newRequestId, requireUser } from "#lib/server/api.js";
import { listAnalyses } from "#lib/server/analyses.js";
import { db } from "#lib/server/db/index.js";
import { analysis, cvProfile } from "#lib/server/db/schema.js";
import { flattenCv } from "#lib/server/scoring/flatten.js";
import { scoreReport } from "#lib/server/scoring/report.js";

const MAX_BODY = 400 * 1024;
const MAX_PER_USER = 200;

const bodySchema = z.object({
    cv: z.record(z.string(), z.unknown()),
    confidence: z.unknown().optional(),
    parseQuality: z.string().max(20).optional(),
    userCorrected: z.boolean().optional(),
    jdText: z.string().min(100).max(20000),
    targetRole: z.string().max(100).optional(),
    locale: z.enum(["en", "bn"]).default("en"),
    ai: z.unknown().optional(),
});

async function findByHash(ownerId: string, hash: string): Promise<string | null> {
    const rows = await db
        .select({ id: analysis.id })
        .from(analysis)
        .where(and(eq(analysis.ownerId, ownerId), eq(analysis.contentHash, hash)))
        .limit(1);
    return rows[0]?.id ?? null;
}

function requirementsFrom(ai: unknown): unknown {
    const part = (ai as { analyze?: { state?: unknown; data?: { requirements?: unknown } } } | null)
        ?.analyze;
    return part?.state === "done" && Array.isArray(part.data?.requirements)
        ? part.data.requirements
        : undefined;
}

function scoreOf(result: unknown): number | null {
    if (typeof result !== "object" || result === null) return null;
    const v = (result as { score?: unknown }).score;
    if (typeof v === "number" && Number.isFinite(v)) return Math.round(v);
    if (typeof v === "object" && v !== null) {
        const inner = (v as { value?: unknown }).value;
        if (typeof inner === "number" && Number.isFinite(inner)) return Math.round(inner);
    }
    return null;
}

function statusFromAi(ai: unknown): "completed" | "completed_partial" {
    if (typeof ai !== "object" || ai === null) return "completed";
    const record = ai as Record<string, unknown>;
    const done = ["analyze", "rewrites", "summary"].every((key) => {
        const part = record[key];
        return typeof part === "object" && part !== null && (part as { state?: unknown }).state === "done";
    });
    return done ? "completed" : "completed_partial";
}

function created(id: string, requestId: string) {
    return json({ ok: true, data: { id } }, { status: 201, headers: { "X-Request-Id": requestId } });
}

export const POST: RequestHandler = async (event) => {
    const requestId = newRequestId();
    if (!isSameOrigin(event)) {
        return apiFail("FORBIDDEN_ORIGIN", 403, requestId, "This request is not allowed.");
    }
    const gate = await requireUser(event, requestId);
    if (!gate.ok) return gate.response;

    const declared = Number(event.request.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > MAX_BODY) {
        return apiFail("PAYLOAD_TOO_LARGE", 413, requestId, "The request is too large.");
    }

    let body: z.infer<typeof bodySchema>;
    try {
        const text = await event.request.text();
        if (text.length > MAX_BODY) {
            return apiFail("PAYLOAD_TOO_LARGE", 413, requestId, "The request is too large.");
        }
        const parsed = bodySchema.safeParse(JSON.parse(text));
        if (!parsed.success) {
            return apiFail("VALIDATION_ERROR", 400, requestId, "The request is not valid.");
        }
        body = parsed.data;
    } catch {
        return apiFail("VALIDATION_ERROR", 400, requestId, "The request is not valid.");
    }

    const cvText = flattenCv(body.cv);
    if (cvText.length < 20) {
        return apiFail("CV_EMPTY", 422, requestId, "Your reviewed CV has too little text.");
    }
    const jdText = body.jdText.normalize("NFC").trim();
    const result = scoreReport({
        cv: body.cv,
        cvText,
        jdText,
        requirements: requirementsFrom(body.ai),
    });
    const contentHash = createHash("sha256").update(`${cvText}\n---\n${jdText}`).digest("hex");

    try {
        const existing = await findByHash(gate.user.id, contentHash);
        if (existing) return created(existing, requestId);

        const owned = await db
            .select({ total: count() })
            .from(analysis)
            .where(eq(analysis.ownerId, gate.user.id));
        if ((owned[0]?.total ?? 0) >= MAX_PER_USER) {
            return apiFail("LIMIT_REACHED", 429, requestId, "You have saved the maximum number of analyses.");
        }

        const cvId = randomUUID();
        const id = randomUUID();
        const title = (body.targetRole?.trim() || jdText.split("\n")[0] || "Analysis").slice(0, 80);
        await db.batch([
            db.insert(cvProfile).values({
                id: cvId,
                ownerId: gate.user.id,
                sections: body.cv,
                confidence: body.confidence ?? null,
                parseQuality: body.parseQuality ?? null,
                userCorrected: body.userCorrected ?? true,
            }),
            db.insert(analysis).values({
                id,
                ownerId: gate.user.id,
                cvProfileId: cvId,
                status: statusFromAi(body.ai),
                locale: body.locale,
                title,
                targetRole: body.targetRole ?? null,
                jdText,
                contentHash,
                score: scoreOf(result),
                result,
                ai: body.ai ?? null,
            }),
        ]);
        return created(id, requestId);
    } catch (error) {
        // Parallel double-click: the unique index rejected the second batch. Return the first.
        try {
            const dup = await findByHash(gate.user.id, contentHash);
            if (dup) return created(dup, requestId);
        } catch {
            // fall through to the normal error below
        }
        // Never log query params: they contain CV/JD text.
        console.error(
            JSON.stringify({
                event: "analysis_save_error",
                requestId,
                name: error instanceof Error ? error.name : "unknown",
            }),
        );
        return apiFail("INTERNAL", 500, requestId, "Something went wrong on our side.");
    }
};

export const GET: RequestHandler = async (event) => {
    const requestId = newRequestId();
    const gate = await requireUser(event, requestId);
    if (!gate.ok) return gate.response;

    const limit = Math.min(Math.max(Number(event.url.searchParams.get("limit")) || 20, 1), 20);
    const cursorRaw = event.url.searchParams.get("cursor");
    const cursor = cursorRaw ? new Date(cursorRaw) : null;
    if (cursor && Number.isNaN(cursor.getTime())) {
        return apiFail("VALIDATION_ERROR", 400, requestId, "The request is not valid.");
    }
    try {
        const page = await listAnalyses(gate.user.id, limit, cursor);
        return json({ ok: true, data: page }, { headers: { "X-Request-Id": requestId } });
    } catch (error) {
        console.error(
            JSON.stringify({
                event: "analysis_list_error",
                requestId,
                name: error instanceof Error ? error.name : "unknown",
            }),
        );
        return apiFail("INTERNAL", 500, requestId, "Something went wrong on our side.");
    }
};