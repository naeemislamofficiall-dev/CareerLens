import { describe, expect, it } from "vitest";
import { scoreMatch } from "./match.js";
import { scoreReport } from "./report.js";
import { SKILLS } from "./taxonomy.js";

const [first] = SKILLS;
if (!first) throw new Error("taxonomy is empty");
const alias = first.aliases[0] ?? first.label;

const DUTY = "You will prepare weekly stock reports for the management team.";
const TOOL = "Experience with LabelMaker Pro is required.";
const JD = [`Required: ${alias}.`, DUTY, TOOL].join("\n");
const BULLET = "Prepared weekly stock reports for the warehouse manager";
const CV_TEXT = [`Worked with ${alias}.`, BULLET].join("\n");
const CV = {
	sections: { experience: [{ title: "Assistant", bullets: [BULLET] }] },
};

const REQUIREMENTS = [
	{
		term: "Prepare weekly stock reports",
		type: "responsibility",
		priority: "required",
		jdEvidence: DUTY,
	},
	{
		term: "LabelMaker Pro",
		type: "tool",
		priority: "required",
		jdEvidence: TOOL,
	},
];

describe("scoreReport with AI requirements", () => {
	it("is unchanged without requirements", () => {
		const r = scoreReport({ cv: CV, cvText: CV_TEXT, jdText: JD });
		expect(r.aiParts).toBeUndefined();
		expect(r.dimensions.coverage).toBe(0.4);
	});

	it("blends experience and tools into the score, with evidence", () => {
		const r = scoreReport({
			cv: CV,
			cvText: CV_TEXT,
			jdText: JD,
			requirements: REQUIREMENTS,
		});
		const skills = scoreMatch(CV_TEXT, JD).score ?? 0;
		// skills 0.4, experience 0.25 (100), tools 0.15 (0: LabelMaker Pro is not in this CV)
		expect(r.score).toBe(
			Math.round((skills * 0.4 + 100 * 0.25 + 0 * 0.15) / 0.8),
		);
		expect(r.dimensions.coverage).toBe(0.8);
		expect(r.aiParts?.experience[0]?.cvEvidence).toBe(BULLET);
		expect(r.aiParts?.tools[0]?.cvEvidence).toBeNull();
	});

	it("still gives no score when skills cannot be checked", () => {
		const duty = "You will prepare weekly stock reports.";
		const r = scoreReport({
			cv: CV,
			cvText: CV_TEXT,
			jdText: duty,
			requirements: [
				{
					term: "Prepare weekly stock reports",
					type: "responsibility",
					priority: "required",
					jdEvidence: duty,
				},
			],
		});
		expect(r.score).toBeNull();
		expect(r.dimensions.score).toBe(100);
	});
});
