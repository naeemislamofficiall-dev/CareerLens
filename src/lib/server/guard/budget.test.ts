import { describe, expect, it } from "vitest";
import { addTokens, budgetKey, isBudgetSpent } from "./budget.js";
import { createStore } from "./store.js";

const DAY1 = new Date("2026-06-01T10:00:00Z");
const DAY2 = new Date("2026-06-02T10:00:00Z");

describe("counter", () => {
	it("starts at 0 and adds up", async () => {
		const store = createStore("", "");
		expect(await store.readCounter("c1")).toBe(0);
		expect(await store.addToCounter("c1", 100, 60)).toBe(100);
		expect(await store.addToCounter("c1", 50, 60)).toBe(150);
		expect(await store.readCounter("c1")).toBe(150);
	});

	it("parallel adds do not lose updates", async () => {
		const store = createStore("", "");
		await Promise.all(
			Array.from({ length: 10 }, () => store.addToCounter("c2", 10, 60)),
		);
		expect(await store.readCounter("c2")).toBe(100);
	});

	it("keys are separate", async () => {
		const store = createStore("", "");
		await store.addToCounter("a", 5, 60);
		expect(await store.readCounter("b")).toBe(0);
	});
});

describe("daily budget", () => {
	it("is spent exactly at the limit", async () => {
		const store = createStore("", "");
		expect(await isBudgetSpent(store, 1000, DAY1)).toBe(false);
		await addTokens(store, 999, DAY1);
		expect(await isBudgetSpent(store, 1000, DAY1)).toBe(false);
		await addTokens(store, 1, DAY1);
		expect(await isBudgetSpent(store, 1000, DAY1)).toBe(true);
	});

	it("a new UTC day starts fresh", async () => {
		const store = createStore("", "");
		await addTokens(store, 5000, DAY1);
		expect(await isBudgetSpent(store, 1000, DAY1)).toBe(true);
		expect(await isBudgetSpent(store, 1000, DAY2)).toBe(false);
		expect(budgetKey(DAY1)).not.toBe(budgetKey(DAY2));
	});

	it("a missing, zero or invalid limit counts as spent", async () => {
		const store = createStore("", "");
		expect(await isBudgetSpent(store, Number.NaN, DAY1)).toBe(true);
		expect(await isBudgetSpent(store, 0, DAY1)).toBe(true);
		expect(await isBudgetSpent(store, -5, DAY1)).toBe(true);
	});

	it("ignores zero, negative and invalid token counts", async () => {
		const store = createStore("", "");
		expect(await addTokens(store, 0, DAY1)).toBe(0);
		expect(await addTokens(store, -3, DAY1)).toBe(0);
		expect(await addTokens(store, Number.NaN, DAY1)).toBe(0);
		expect(await store.readCounter(budgetKey(DAY1))).toBe(0);
	});
});
