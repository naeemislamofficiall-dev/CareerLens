import { describe, expect, it } from "vitest";
import { scoreAiParts } from "./ai-dimensions.js";
import { cvBullets } from "./cv-bullets.js";

const JD = [
	"We are hiring a warehouse coordinator.",
	"You will prepare weekly stock reports for the management team.",
	"You will reconcile supplier invoices every month.",
	"Experience with LabelMaker Pro and ShipTrack is required.",
].join("\n");

const TOOLS_EVIDENCE =
	"Experience with LabelMaker Pro and ShipTrack is required.";
const REQUIREMENTS = [
	{
		term: "Prepare weekly stock reports",
		type: "responsibility",
		priority: "required",
		jdEvidence:
			"You will prepare weekly stock reports for the management team.",
	},
	{
		term: "Reconcile supplier invoices",
		type: "responsibility",
		priority: "preferred",
		jdEvidence: "You will reconcile supplier invoices every month.",
	},
	{
		term: "LabelMaker Pro",
		type: "tool",
		priority: "required",
		jdEvidence: TOOLS_EVIDENCE,
	},
	{
		term: "ShipTrack",
		type: "tool",
		priority: "required",
		jdEvidence: TOOLS_EVIDENCE,
	},
];

const BULLET = "Prepared weekly stock reports for the warehouse manager";
const BULLETS = [BULLET, "Handled daily dispatch and packing of orders"];
const CV = [
	"Warehouse Assistant",
	`- ${BULLETS[0]}`,
	`- ${BULLETS[1]}`,
	"Tools: LabelMaker Pro",
].join("\n");

const run = (over: Partial<Parameters<typeof scoreAiParts>[0]> = {}) =>
	scoreAiParts({
		cvText: CV,
		jdText: JD,
		bullets: BULLETS,
		requirements: REQUIREMENTS,
		...over,
	});

describe("scoreAiParts", () => {
	it("scores experience by word overlap, weighted by priority", () => {
		const { experience } = run();
		// required (weight 2) fully matched, preferred (weight 1) not found: 2/3
		expect(experience.score).toBe(67);
		expect(experience.note).toBe("exp_1_of_2");
		expect(experience.items[0]?.cvEvidence).toBe(BULLET);
		expect(experience.items[1]?.cvEvidence).toBeNull();
	});

	it("scores tools by finding the term in the CV, with a quote", () => {
		const { tools } = run();
		expect(tools.score).toBe(50);
		expect(tools.note).toBe("tools_1_of_2");
		expect(tools.items[0]?.cvEvidence).toBe("Tools: LabelMaker Pro");
		expect(tools.items[1]?.cvEvidence).toBeNull();
	});

	it("drops a requirement whose evidence is not in the job post", () => {
		const invented = {
			term: "Lead a team of ten",
			type: "responsibility",
			priority: "required",
			jdEvidence: "You will lead a team of ten people.",
		};
		const { experience } = run({ requirements: [...REQUIREMENTS, invented] });
		expect(experience.items).toHaveLength(2);
		expect(experience.score).toBe(67);
	});

	it("is not checked when the AI reading is missing or malformed", () => {
		for (const requirements of [[], "oops", null, [{ term: 1 }]]) {
			const r = run({ requirements });
			expect(r.experience).toEqual({
				score: null,
				note: "ai_not_available",
				items: [],
			});
			expect(r.tools.score).toBeNull();
		}
	});

	it("is not checked when the job post has no responsibilities or no tools", () => {
		const onlyTools = run({
			requirements: REQUIREMENTS.filter((r) => r.type === "tool"),
		});
		expect(onlyTools.experience.note).toBe("jd_has_no_responsibilities");
		const onlyDuties = run({
			requirements: REQUIREMENTS.filter((r) => r.type === "responsibility"),
		});
		expect(onlyDuties.tools.note).toBe("jd_has_no_tools");
	});

	it("ignores bullets that are not in the CV text", () => {
		const r = run({ bullets: ["A bullet that is not in this CV at all"] });
		expect(r.experience).toEqual({
			score: null,
			note: "no_cv_bullets",
			items: [],
		});
	});

	it("does not count a known skill twice", () => {
		const jd = "Experience with TypeScript is required.";
		const r = scoreAiParts({
			cvText: "Used TypeScript daily.",
			jdText: jd,
			bullets: [],
			requirements: [
				{
					term: "TypeScript",
					type: "tool",
					priority: "required",
					jdEvidence: jd,
				},
			],
		});
		expect(r.tools).toEqual({
			score: null,
			note: "jd_has_no_tools",
			items: [],
		});
	});

	it("matches Bangla words", () => {
		const jd = "আপনি প্রতি মাসে বিক্রয়ের রিপোর্ট তৈরি করবেন।";
		const bullet = "প্রতি মাসে বিক্রয়ের রিপোর্ট তৈরি করেছি";
		const r = scoreAiParts({
			cvText: bullet,
			jdText: jd,
			bullets: [bullet],
			requirements: [
				{
					term: "বিক্রয়ের রিপোর্ট তৈরি",
					type: "responsibility",
					priority: "required",
					jdEvidence: jd,
				},
			],
		});
		expect(r.experience.score).toBe(100);
	});
});

describe("cvBullets", () => {
	it("reads the wrapper and the bare sections, and drops short lines", () => {
		const experience = [{ bullets: ["Built reusable components", "ok"] }];
		const projects = [{ description: "A small tool for invoices\nx" }];
		expect(cvBullets({ sections: { experience, projects } })).toEqual([
			"Built reusable components",
			"A small tool for invoices",
		]);
		expect(cvBullets({ experience })).toEqual(["Built reusable components"]);
	});

	it("is empty for anything else", () => {
		expect(cvBullets(null)).toEqual([]);
		expect(cvBullets("text")).toEqual([]);
	});
});
