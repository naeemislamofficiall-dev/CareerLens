import { describe, expect, it } from "vitest";
import { redactText } from "./redact.js";

describe("redactText", () => {
	const input = [
		"Email rahim@example.com",
		"Phone +880 1712 345678",
		"NID: 1234567890",
		"Father's Name: Abdul Karim",
		"Address: House 1, Dhaka",
		"Built typed UI components in 2020",
	].join("\n");
	const out = redactText(input);

	it("removes personal values", () => {
		expect(out).not.toContain("rahim@example.com");
		expect(out).not.toContain("1712 345678");
		expect(out).not.toContain("1234567890");
		expect(out).not.toContain("Abdul Karim");
		expect(out).not.toContain("House 1");
	});

	it("marks what was removed", () => {
		expect(out).toContain("[EMAIL]");
		expect(out).toContain("[PHONE]");
		expect(out).toContain("[NID]");
		expect(out).toContain("[REDACTED]");
	});

	it("keeps normal CV content, including years", () => {
		expect(out).toContain("Built typed UI components in 2020");
	});

	it("handles Bangla digits in phone numbers", () => {
		expect(redactText("ফোন ০১৭১২৩৪৫৬৭৮")).not.toContain("০১৭১২৩৪৫৬৭৮");
	});
});
