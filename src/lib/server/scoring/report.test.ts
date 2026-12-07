import { describe, expect, it } from "vitest";
import { DIMENSIONS_VERSION } from "./dimensions.js";
import { scoreMatch } from "./match.js";
import { scoreReport } from "./report.js";
import { SKILLS } from "./taxonomy.js";

const [first] = SKILLS;
if (!first) throw new Error("taxonomy is empty");
const alias = first.aliases[0] ?? first.label;
const NOW = new Date("2026-06-01T00:00:00Z");

describe("scoreReport", () => {
	it("equals the skills score when nothing else can be checked", () => {
		const jdText = `Required: ${alias}.`;
		const cvText = `Worked with ${alias} for years.`;
		const r = scoreReport({ cv: {}, cvText, jdText, now: NOW });
		expect(r.score).toBe(scoreMatch(cvText, jdText).score);
		expect(r.dimensions.coverage).toBe(0.4);
		expect(r.version).toBe(DIMENSIONS_VERSION);
	});

	it("blends in seniority when the job post and the CV dates allow it", () => {
		const jdText = `Required: ${alias}.\n5 years of experience required.`;
		const cvText = `Worked with ${alias}.`;
		const cv = { sections: { experience: [{ start: "2023", end: "2025" }] } };
		const skillsScore = scoreMatch(cvText, jdText).score;
		expect(skillsScore).not.toBeNull();
		// 2 years of 5 required = 40. Weights: skills 0.4, seniority 0.1.
		const expected = Math.round(((skillsScore ?? 0) * 0.4 + 40 * 0.1) / 0.5);
		const r = scoreReport({ cv, cvText, jdText, now: NOW });
		expect(r.score).toBe(expected);
		expect(r.dimensions.coverage).toBe(0.5);
	});

	it("gives no score when the job post has no skill we know, even if years are checkable", () => {
		const jdText = "Lorem ipsum dolor.\n5 years of experience required.";
		const cv = { sections: { experience: [{ start: "2023", end: "2025" }] } };
		const r = scoreReport({ cv, cvText: "Lorem ipsum.", jdText, now: NOW });
		expect(r.score).toBeNull();
		expect(r.dimensions.score).toBe(40);
	});

	it("keeps the matched and missing lists from the skills match", () => {
		const jdText = `Required: ${alias}.`;
		const cvText = "Nothing relevant here.";
		const r = scoreReport({ cv: {}, cvText, jdText, now: NOW });
		expect(r.matched).toEqual([]);
		expect(r.missing).toHaveLength(1);
		expect(r.score).toBe(0);
	});
});
