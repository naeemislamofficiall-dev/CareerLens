import { describe, expect, it } from "vitest";
import { z } from "zod";
import { askJson, extractJson } from "./json.js";
import type { AIProvider } from "./types.js";

describe("extractJson", () => {
	it("reads fenced json", () => {
		expect(extractJson('```json\n{"a":1}\n```')).toEqual({ a: 1 });
	});
	it("throws on non-json", () => {
		expect(() => extractJson("nope")).toThrow();
	});
});

describe("askJson", () => {
	it("retries once on invalid output", async () => {
		let calls = 0;
		const provider: AIProvider = {
			name: "fake",
			async complete() {
				calls += 1;
				return {
					text: calls === 1 ? "not json" : '{"a":1}',
					tokensIn: 1,
					tokensOut: 1,
				};
			},
		};
		const res = await askJson(provider, z.object({ a: z.number() }), {
			tier: "fast",
			system: "s",
			user: "u",
			maxTokens: 10,
			timeoutMs: 5000,
		});
		expect(res.data.a).toBe(1);
		expect(calls).toBe(2);
		expect(res.tokensIn).toBe(2);
	});
});
