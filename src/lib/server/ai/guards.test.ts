import { describe, expect, it } from "vitest";
import { checkAlternative, filterRewrites, numbersIn } from "./guards.js";

const CV =
	"Built typed UI components with React and TypeScript. Reduced page load time by 30%.";

describe("numbersIn", () => {
	it("reads ascii and bangla digits", () => {
		expect(numbersIn("30% and 1,200")).toEqual(["30", "1200"]);
		expect(numbersIn("\u09E7\u09E8 jon")).toEqual(["12"]);
	});
});

describe("checkAlternative", () => {
	const original = "Reduced page load time by 30%.";
	it("accepts a rewrite that keeps the facts", () => {
		expect(
			checkAlternative(original, "Cut page load time by 30% using React.", CV)
				.ok,
		).toBe(true);
	});
	it("rejects a new number", () => {
		const v = checkAlternative(original, "Cut page load time by 45%.", CV);
		expect(v).toEqual({ ok: false, reason: "new_number" });
	});
	it("rejects a tool that is not in the CV", () => {
		const v = checkAlternative(
			original,
			"Cut page load time using Kubernetes.",
			CV,
		);
		expect(v).toEqual({ ok: false, reason: "unsupported_term" });
	});
	it("ignores the placeholder", () => {
		expect(
			checkAlternative(
				original,
				"Improved page load time [add your real result]",
				CV,
			).ok,
		).toBe(true);
	});
});

describe("filterRewrites", () => {
	it("drops fabricated alternatives and unknown originals", () => {
		const base = { changesExplained: [], needsUserMetric: false };
		const { rewrites, stats } = filterRewrites(
			[
				{
					...base,
					original: "Built typed UI components with React and TypeScript.",
					alternatives: [
						"Built typed UI components using React and TypeScript.",
						"Built typed UI components using Angular and Vue.",
					],
				},
				{
					...base,
					original: "Not in the CV at all",
					alternatives: ["Made something up."],
				},
			],
			CV,
		);
		expect(rewrites).toHaveLength(1);
		expect(rewrites[0]?.alternatives).toHaveLength(1);
		expect(stats).toEqual({
			totalAlternatives: 3,
			rejectedAlternatives: 2,
			droppedRewrites: 1,
		});
	});
});
