import { randomUUID } from "node:crypto";
import { json, type RequestEvent } from "@sveltejs/kit";
import { getUser } from "./session.js";

export const newRequestId = () => `req_${randomUUID().slice(0, 12)}`;

export function apiFail(
	code: string,
	status: number,
	requestId: string,
	message: string,
	fieldErrors: Record<string, string> = {},
) {
	return json(
		{
			error: {
				code,
				message,
				requestId,
				retryable: status >= 500 || status === 429,
				fieldErrors,
			},
		},
		{ status, headers: { "X-Request-Id": requestId } },
	);
}

export function apiOk<T>(data: T, requestId: string, status = 200) {
	return json(
		{ ok: true, data },
		{ status, headers: { "X-Request-Id": requestId } },
	);
}

/** JSON posts are not covered by SvelteKit's form CSRF check, so compare origins. */
export function isSameOrigin(event: RequestEvent): boolean {
	return event.request.headers.get("origin") === event.url.origin;
}

export async function requireUser(event: RequestEvent, requestId: string) {
	const user = await getUser(event);
	if (!user) {
		return {
			ok: false as const,
			response: apiFail("UNAUTHORIZED", 401, requestId, "Please sign in."),
		};
	}
	return { ok: true as const, user };
}
