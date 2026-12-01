import {
	createHash,
	createHmac,
	randomBytes,
	timingSafeEqual,
} from "node:crypto";

export const GUEST_COOKIE = "cl_guest";
export const GUEST_MAX_AGE = 60 * 60 * 24 * 30;

function sign(id: string, secret: string): string {
	return createHmac("sha256", secret).update(id).digest("base64url");
}

/** New cookie value: "<random id>.<signature>". */
export function newGuestCookie(secret: string): string {
	const id = randomBytes(16).toString("base64url");
	return `${id}.${sign(id, secret)}`;
}

/** Returns the guest id if the signature is valid, else null. */
export function readGuestId(
	value: string | undefined,
	secret: string,
): string | null {
	if (!value) return null;
	const dot = value.indexOf(".");
	if (dot < 1 || dot > 64) return null;
	const id = value.slice(0, dot);
	const given = Buffer.from(value.slice(dot + 1));
	const expected = Buffer.from(sign(id, secret));
	if (given.length !== expected.length) return null;
	return timingSafeEqual(given, expected) ? id : null;
}

/** One-way hash so raw ids / IPs are never stored in Redis keys. */
export function hashValue(value: string): string {
	return createHash("sha256").update(value).digest("hex").slice(0, 32);
}
