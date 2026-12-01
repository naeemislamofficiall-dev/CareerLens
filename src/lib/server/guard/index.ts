import { json, type RequestEvent } from "@sveltejs/kit";
import {
	GUEST_COOKIE_SECRET,
	UPSTASH_REDIS_REST_TOKEN,
	UPSTASH_REDIS_REST_URL,
} from "$app/env/private";
import {
	GUEST_COOKIE,
	GUEST_MAX_AGE,
	hashValue,
	newGuestCookie,
	readGuestId,
} from "./guest.js";
import { createStore, type GuardStore } from "./store.js";

export type GuardConfig = {
	name: "parse" | "analyze";
	perMinute: number; // per IP and per guest
	quota: number; // per guest per 30 days
};

// PLACEHOLDER numbers. Final quota/retention is an open decision (Blueprint s17).
export const PARSE_GUARD: GuardConfig = {
	name: "parse",
	perMinute: 6,
	quota: 10,
};
export const ANALYZE_GUARD: GuardConfig = {
	name: "analyze",
	perMinute: 12,
	quota: 30,
};

const QUOTA_TTL_SEC = 60 * 60 * 24 * 30;
const dev = import.meta.env.DEV;

let store: GuardStore | null = null;
function getStore(): GuardStore {
	store ??= createStore(UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN);
	return store;
}

const FAILURES = {
	FORBIDDEN_ORIGIN: { status: 403, message: "This request is not allowed." },
	RATE_LIMITED: {
		status: 429,
		message: "Too many requests. Please wait a minute and try again.",
	},
	QUOTA_EXCEEDED: {
		status: 429,
		message: "You have reached the free usage limit.",
	},
	GUARD_UNAVAILABLE: {
		status: 503,
		message: "The service is temporarily unavailable.",
	},
} as const;

type FailureCode = keyof typeof FAILURES;

function fail(code: FailureCode, requestId: string): Response {
	const { status, message } = FAILURES[code];
	const headers: Record<string, string> = { "X-Request-Id": requestId };
	if (code === "RATE_LIMITED") headers["Retry-After"] = "60";
	return json(
		{
			ok: false,
			error: {
				code,
				message,
				requestId,
				retryable: code === "RATE_LIMITED" || code === "GUARD_UNAVAILABLE",
				fieldErrors: {},
			},
		},
		{ status, headers },
	);
}

export type GuardResult =
	| { ok: true; refund: () => Promise<void> }
	| { ok: false; response: Response };

export async function guard(
	event: RequestEvent,
	config: GuardConfig,
	requestId: string,
): Promise<GuardResult> {
	// 1. Same-origin only (JSON posts are not covered by SvelteKit's form CSRF check).
	if (event.request.headers.get("origin") !== event.url.origin) {
		return { ok: false, response: fail("FORBIDDEN_ORIGIN", requestId) };
	}

	// 2. Misconfiguration must never silently disable the guard.
	const secret = GUEST_COOKIE_SECRET;
	const s = getStore();
	if (!secret || secret.length < 32 || (s.kind === "memory" && !dev)) {
		console.error(JSON.stringify({ event: "guard_misconfigured", requestId }));
		return { ok: false, response: fail("GUARD_UNAVAILABLE", requestId) };
	}

	try {
		// 3. Signed guest cookie (created if missing or invalid).
		let guestId = readGuestId(event.cookies.get(GUEST_COOKIE), secret);
		if (!guestId) {
			const value = newGuestCookie(secret);
			guestId = value.split(".")[0] ?? value;
			event.cookies.set(GUEST_COOKIE, value, {
				path: "/",
				httpOnly: true,
				sameSite: "lax",
				secure: !dev,
				maxAge: GUEST_MAX_AGE,
			});
		}
		const guestHash = hashValue(guestId);

		let ip = "unknown";
		try {
			ip = event.getClientAddress();
		} catch {
			// keep "unknown"
		}
		const ipHash = hashValue(ip);

		// 4. Rate limits: per IP and per guest.
		const okIp = await s.rateLimit(
			`${config.name}:ip:${ipHash}`,
			config.perMinute,
			60,
		);
		const okGuest = await s.rateLimit(
			`${config.name}:g:${guestHash}`,
			config.perMinute,
			60,
		);
		if (!okIp || !okGuest) {
			return { ok: false, response: fail("RATE_LIMITED", requestId) };
		}

		// 5. Guest quota.
		const quotaKey = `${config.name}:${guestHash}`;
		const allowed = await s.useQuota(quotaKey, config.quota, QUOTA_TTL_SEC);
		if (!allowed) {
			return { ok: false, response: fail("QUOTA_EXCEEDED", requestId) };
		}

		return { ok: true, refund: () => s.refundQuota(quotaKey).catch(() => {}) };
	} catch {
		// Fail closed if the store is down. Never log text/PII.
		console.error(JSON.stringify({ event: "guard_store_error", requestId }));
		return { ok: false, response: fail("GUARD_UNAVAILABLE", requestId) };
	}
}
