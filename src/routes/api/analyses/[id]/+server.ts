import { type RequestHandler, json } from "@sveltejs/kit";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { apiFail, isSameOrigin, newRequestId, requireUser } from "#lib/server/api.js";
import { db } from "#lib/server/db/index.js";
import { analysis, cvProfile } from "#lib/server/db/schema.js";

const idSchema = z.uuid();

export const GET: RequestHandler = async (event) => {
    const requestId = newRequestId();
    const gate = await requireUser(event, requestId);
    if (!gate.ok) return gate.response;
    const id = idSchema.safeParse(event.params.id);
    // Someone else's id and a missing id look the same on purpose.
    if (!id.success) return apiFail("NOT_FOUND", 404, requestId, "Not found.");
    try {
        const rows = await db
            .select()
            .from(analysis)
            .where(and(eq(analysis.id, id.data), eq(analysis.ownerId, gate.user.id)))
            .limit(1);
        const row = rows[0];
        if (!row) return apiFail("NOT_FOUND", 404, requestId, "Not found.");
        const cvRows = await db
            .select({
                sections: cvProfile.sections,
                confidence: cvProfile.confidence,
                parseQuality: cvProfile.parseQuality,
            })
            .from(cvProfile)
            .where(and(eq(cvProfile.id, row.cvProfileId), eq(cvProfile.ownerId, gate.user.id)))
            .limit(1);
        return json(
            {
                ok: true,
                data: {
                    id: row.id,
                    title: row.title,
                    status: row.status,
                    locale: row.locale,
                    targetRole: row.targetRole,
                    jdText: row.jdText,
                    score: row.score,
                    result: row.result,
                    ai: row.ai,
                    createdAt: row.createdAt.toISOString(),
                    cv: cvRows[0] ?? null,
                },
            },
            { headers: { "X-Request-Id": requestId } },
        );
    } catch (error) {
        console.error(
            JSON.stringify({
                event: "analysis_get_error",
                requestId,
                name: error instanceof Error ? error.name : "unknown",
            }),
        );
        return apiFail("INTERNAL", 500, requestId, "Something went wrong on our side.");
    }
};

export const DELETE: RequestHandler = async (event) => {
    const requestId = newRequestId();
    if (!isSameOrigin(event)) {
        return apiFail("FORBIDDEN_ORIGIN", 403, requestId, "This request is not allowed.");
    }
    const gate = await requireUser(event, requestId);
    if (!gate.ok) return gate.response;
    const id = idSchema.safeParse(event.params.id);
    if (!id.success) return apiFail("NOT_FOUND", 404, requestId, "Not found.");
    try {
        const rows = await db
            .select({ cv: analysis.cvProfileId })
            .from(analysis)
            .where(and(eq(analysis.id, id.data), eq(analysis.ownerId, gate.user.id)))
            .limit(1);
        const row = rows[0];
        if (!row) return apiFail("NOT_FOUND", 404, requestId, "Not found.");
        // Deleting the CV snapshot cascades to the analysis.
        await db
            .delete(cvProfile)
            .where(and(eq(cvProfile.id, row.cv), eq(cvProfile.ownerId, gate.user.id)));
        return new Response(null, { status: 204, headers: { "X-Request-Id": requestId } });
    } catch (error) {
        console.error(
            JSON.stringify({
                event: "analysis_delete_error",
                requestId,
                name: error instanceof Error ? error.name : "unknown",
            }),
        );
        return apiFail("INTERNAL", 500, requestId, "Something went wrong on our side.");
    }
};