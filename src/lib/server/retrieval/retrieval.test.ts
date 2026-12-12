import { describe, expect, it } from "vitest";
import { buildIndex, search } from "./bm25.js";
import { pickRelevantBullets } from "./bullets.js";
import { jdLines, relatedLines } from "./related.js";

describe("bm25 search", () => {
	const index = buildIndex([
		{ id: "a", text: "Prepared weekly stock reports" },
		{ id: "b", text: "Handled daily dispatch of parcels" },
		{ id: "c", text: "Counted stock and checked warehouse safety" },
	]);

	it("puts the chunk with the most shared words first", () => {
		const hits = search(index, "weekly stock reports for management", 3);
		expect(hits.map((h) => h.chunk.id)).toEqual(["a", "c"]);
		expect(hits[0]?.shared).toEqual(
			expect.arrayContaining(["weekly", "stock"]),
		);
	});

	it("returns nothing when no word is shared", () => {
		expect(search(index, "unrelated gardening topic", 3)).toEqual([]);
	});

	it("handles an empty index and an empty query", () => {
		expect(search(buildIndex([]), "stock", 3)).toEqual([]);
		expect(search(index, "", 3)).toEqual([]);
	});

	it("orders equal scores by id, so results do not change between runs", () => {
		const tie = buildIndex([
			{ id: "z", text: "invoice reconciliation" },
			{ id: "m", text: "invoice reconciliation" },
		]);
		expect(
			search(tie, "invoice reconciliation", 2).map((h) => h.chunk.id),
		).toEqual(["m", "z"]);
	});
});

describe("jdLines", () => {
	it("splits sentences, cuts bullet markers, drops short lines", () => {
		const jd =
			"- Build UI components for the dashboard.\n* Review code written by teammates daily.\n1) Ok.";
		expect(jdLines(jd)).toEqual([
			"Build UI components for the dashboard.",
			"Review code written by teammates daily.",
		]);
	});

	it("keeps a leading number that is part of the sentence", () => {
		expect(jdLines("5 years of experience required in sales work.")).toEqual([
			"5 years of experience required in sales work.",
		]);
	});
});

describe("relatedLines", () => {
	const BULLET = "Prepared weekly stock reports for the warehouse manager";
	const OTHER = "Handled daily dispatch and packing of orders";
	const CV_TEXT = `Warehouse Assistant\n- ${BULLET}\n- ${OTHER}`;
	const DUTY = "You will prepare weekly stock reports for the management team.";
	const JD = `We are hiring a coordinator.\n${DUTY}\nYou will organise company events every year.`;

	it("links a job post line to the closest CV line, with the shared words", () => {
		const related = relatedLines([BULLET, OTHER], CV_TEXT, JD);
		expect(related).toHaveLength(1);
		expect(related[0]?.jdLine).toBe(DUTY);
		expect(related[0]?.cvLine).toBe(BULLET);
		expect(related[0]?.shared).toEqual(
			expect.arrayContaining(["weekly", "stock"]),
		);
		for (const word of related[0]?.shared ?? [])
			expect(BULLET.includes(word)).toBe(true);
	});

	it("does not use lines that are not in the CV text", () => {
		expect(relatedLines([BULLET], "A CV without that line.", JD)).toEqual([]);
	});

	it("needs two shared words, so one common word is not enough", () => {
		expect(
			relatedLines(
				[OTHER],
				`x\n- ${OTHER}`,
				"You will dispatch the quarterly budget for finance.",
			),
		).toEqual([]);
	});
});

describe("pickRelevantBullets", () => {
	const filler = Array.from({ length: 20 }, (_, i) => ({
		ref: `exp0.b${i}`,
		text: `Generic task number ${i} done in the office`,
	}));
	const relevant = [
		{
			ref: "exp1.b0",
			text: "Reconciled supplier invoices every month using spreadsheets",
		},
		{
			ref: "exp1.b1",
			text: "Prepared monthly statements for finance managers",
		},
	];
	const JD =
		"Reconcile supplier invoices and prepare monthly statements for the finance team.";

	it("keeps short CVs as they are", () => {
		expect(pickRelevantBullets(relevant, JD)).toEqual(relevant);
	});

	it("puts the relevant bullets first and keeps their refs", () => {
		const picked = pickRelevantBullets([...filler, ...relevant], JD, 15);
		expect(
			picked
				.map((b) => b.ref)
				.slice(0, 2)
				.sort(),
		).toEqual(["exp1.b0", "exp1.b1"]);
		expect(picked.length).toBeLessThanOrEqual(15);
	});

	it("falls back to the first bullets when nothing matches", () => {
		const picked = pickRelevantBullets(
			filler,
			"Unrelated gardening and cooking topics here.",
			15,
		);
		expect(picked).toEqual(filler.slice(0, 15));
	});
});
