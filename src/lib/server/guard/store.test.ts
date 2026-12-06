import { describe, expect, it } from "vitest";
import { createStore } from "./store.js";

// Empty url/token = in-memory store (same quota rules as Redis).
describe("guard store", () => {
	it("uses the in-memory store without Redis settings", () => {
		expect(createStore("", "").kind).toBe("memory");
	});

	it("two parallel requests on a quota of 1: only one wins", async () => {
		const store = createStore("", "");
		const results = await Promise.all([
			store.useQuota("guest-a", 1, 60),
			store.useQuota("guest-a", 1, 60),
		]);
		expect(results.filter(Boolean)).toHaveLength(1);
	});

	it("ten parallel requests on a quota of 3: exactly three win", async () => {
		const store = createStore("", "");
		const results = await Promise.all(
			Array.from({ length: 10 }, () => store.useQuota("guest-b", 3, 60)),
		);
		expect(results.filter(Boolean)).toHaveLength(3);
	});

	it("a refund frees the quota again", async () => {
		const store = createStore("", "");
		expect(await store.useQuota("guest-c", 1, 60)).toBe(true);
		expect(await store.useQuota("guest-c", 1, 60)).toBe(false);
		await store.refundQuota("guest-c");
		expect(await store.useQuota("guest-c", 1, 60)).toBe(true);
	});

	it("quotas of different guests do not affect each other", async () => {
		const store = createStore("", "");
		expect(await store.useQuota("guest-d", 1, 60)).toBe(true);
		expect(await store.useQuota("guest-e", 1, 60)).toBe(true);
	});

	it("rate limit blocks after the limit", async () => {
		const store = createStore("", "");
		const a = await store.rateLimit("ip-1", 2, 60);
		const b = await store.rateLimit("ip-1", 2, 60);
		const c = await store.rateLimit("ip-1", 2, 60);
		expect([a, b, c]).toEqual([true, true, false]);
	});
});
