import { randomUUID } from "node:crypto";
import { type RequestHandler, json } from "@sveltejs/kit";
import { CvError } from "#lib/server/cv/errors.js";
import { MAX_BYTES } from "#lib/server/cv/limits.js";
import { parseCvPdf } from "#lib/server/cv/parse.js";
import { PARSE_GUARD, guard } from "#lib/server/guard/index.js";

const STATUS: Record<string, number> = {
    VALIDATION_ERROR: 400,
    FILE_TOO_LARGE: 413,
    NOT_PDF: 415,
    PARSE_FAILED: 422,
    LEGACY_FONT: 422,
    PDF_ENCRYPTED: 422,
    SCANNED_PDF: 422,
    TOO_MANY_PAGES: 422,
    INTERNAL: 500,
};

const MESSAGE: Record<string, string> = {
    VALIDATION_ERROR: "The request is not valid.",
    FILE_TOO_LARGE: "This file is larger than 4 MB.",
    NOT_PDF: "Only PDF files are supported.",
    PARSE_FAILED: "We couldn't read this PDF.",
    LEGACY_FONT: "This PDF uses an old font we can't read.",
    PDF_ENCRYPTED: "This PDF is password-protected.",
    SCANNED_PDF: "This PDF looks like a scan, so its text can't be read.",
    TOO_MANY_PAGES: "This PDF has more than 10 pages.",
    INTERNAL: "Something went wrong on our side.",
};

function failure(
    code: string,
    requestId: string,
    fieldErrors: Record<string, string> = {},
) {
    return json(
        {
            ok: false,
            error: {
                code,
                message: MESSAGE[code] ?? "Something went wrong on our side.",
                requestId,
                retryable: code === "INTERNAL",
                fieldErrors,
            },
        },
        { status: STATUS[code] ?? 500, headers: { "X-Request-Id": requestId } },
    );
}

export const POST: RequestHandler = async (event) => {
    const { request } = event;
    const requestId = `req_${randomUUID().slice(0, 12)}`;

    // Reject obviously oversized bodies before reading them.
    const declared = Number(request.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > MAX_BYTES + 512 * 1024) {
        return failure("FILE_TOO_LARGE", requestId);
    }

    const gate = await guard(event, PARSE_GUARD, requestId);
    if (!gate.ok) return gate.response;

    try {
        let form: FormData;
        try {
            form = await request.formData();
        } catch {
            await gate.refund();
            return failure("VALIDATION_ERROR", requestId, { file: "required" });
        }

        const file = form.get("file");
        if (!(file instanceof File)) {
            await gate.refund();
            return failure("VALIDATION_ERROR", requestId, { file: "required" });
        }

        const bytes = new Uint8Array(await file.arrayBuffer());
        const { result } = await parseCvPdf(bytes);
        return json(
            { ok: true, data: result },
            { headers: { "X-Request-Id": requestId } },
        );
    } catch (error) {
        // A failed parse should not burn the guest's quota.
        await gate.refund();
        if (error instanceof CvError) return failure(error.code, requestId);
        // Never log CV text or file names, only the request id and error type.
        console.error(
            JSON.stringify({
                event: "cv_parse_internal_error",
                requestId,
                name: error instanceof Error ? error.name : "unknown",
            }),
        );
        return failure("INTERNAL", requestId);
    }
};