import type { GuardStore } from "./store.js";

const TTL_SEC = 60 * 60 * 48;

/** One counter per UTC day. */
export const budgetKey = (now: Date = new Date()) =>
	`ai-tokens:${now.toISOString().slice(0, 10)}`;

/** True when today's token budget is used up. A bad limit counts as spent (fails closed). */
export async function isBudgetSpent(
	store: GuardStore,
	limit: number,
	now?: Date,
): Promise<boolean> {
	if (!Number.isFinite(limit) || limit <= 0) return true;
	return (await store.readCounter(budgetKey(now))) >= limit;
}

export async function addTokens(
	store: GuardStore,
	tokens: number,
	now?: Date,
): Promise<number> {
	if (!Number.isFinite(tokens) || tokens <= 0) return 0;
	return store.addToCounter(budgetKey(now), Math.round(tokens), TTL_SEC);
}
