import { describe, expect, it } from "vitest";
import { hashValue, newGuestCookie, readGuestId } from "./guest.js";

const SECRET = "a".repeat(40);

describe("guest cookie", () => {
	it("accepts a cookie it signed", () => {
		const cookie = newGuestCookie(SECRET);
		expect(readGuestId(cookie, SECRET)).toBe(cookie.split(".")[0]);
	});

	it("rejects a tampered id", () => {
		const [id, sig] = newGuestCookie(SECRET).split(".");
		expect(readGuestId(`x${id}.${sig}`, SECRET)).toBeNull();
	});

	it("rejects a different secret, empty and malformed values", () => {
		const cookie = newGuestCookie(SECRET);
		expect(readGuestId(cookie, "b".repeat(40))).toBeNull();
		expect(readGuestId(undefined, SECRET)).toBeNull();
		expect(readGuestId("nodot", SECRET)).toBeNull();
	});

	it("hashes to a stable 32-char hex", () => {
		expect(hashValue("1.2.3.4")).toBe(hashValue("1.2.3.4"));
		expect(hashValue("1.2.3.4")).toMatch(/^[0-9a-f]{32}$/);
	});
});
