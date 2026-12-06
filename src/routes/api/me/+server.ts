import type { RequestHandler } from "@sveltejs/kit";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { apiFail, isSameOrigin, newRequestId, requireUser } from "#lib/server/api.js";
import { db } from "#lib/server/db/index.js";
import { user } from "#lib/server/db/schema.js";

const bodySchema = z.object({ confirm: z.literal("DELETE") });

/** Deletes the account. Sessions, CVs and analyses are removed by cascade. */
export const DELETE: RequestHandler = async (event) => {
    const requestId = newRequestId();
    if (!isSameOrigin(event)) {
        return apiFail("FORBIDDEN_ORIGIN", 403, requestId, "This request is not allowed.");
    }
    const gate = await requireUser(event, requestId);
    if (!gate.ok) return gate.response;
    let ok = false;
    try {
        ok = bodySchema.safeParse(await event.request.json()).success;
    } catch {
        ok = false;
    }
    if (!ok) return apiFail("VALIDATION_ERROR", 400, requestId, "The request is not valid.");
    try {
        await db.delete(user).where(eq(user.id, gate.user.id));
        return new Response(null, { status: 204, headers: { "X-Request-Id": requestId } });
    } catch (error) {
        console.error(
            JSON.stringify({
                event: "account_delete_error",
                requestId,
                name: error instanceof Error ? error.name : "unknown",
            }),
        );
        return apiFail("INTERNAL", 500, requestId, "Something went wrong on our side.");
    }
};