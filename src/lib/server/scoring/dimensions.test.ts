import { describe, expect, it } from "vitest";
import { type DimensionKey, scoreDimensions } from "./dimensions.js";

const NOW = new Date("2026-06-01T00:00:00Z");
const FILLER = "Lorem ipsum dolor sit amet.";

const find = (result: ReturnType<typeof scoreDimensions>, key: DimensionKey) =>
	result.dimensions.find((d) => d.key === key);

describe("scoreDimensions", () => {
	it("has five dimensions and weights sum to 1", () => {
		const r = scoreDimensions({ cvText: FILLER, jdText: FILLER, now: NOW });
		expect(r.dimensions).toHaveLength(5);
		expect(r.dimensions.reduce((s, d) => s + d.weight, 0)).toBeCloseTo(1);
	});

	it("returns null score and 0 coverage when nothing can be evaluated", () => {
		const r = scoreDimensions({ cvText: FILLER, jdText: FILLER, now: NOW });
		expect(r.score).toBeNull();
		expect(r.coverage).toBe(0);
	});

	it("normalizes over evaluated dimensions only", () => {
		const r = scoreDimensions({
			cvText: FILLER,
			jdText: FILLER,
			verified: { experience: 100, tools: 50 },
			now: NOW,
		});
		expect(r.coverage).toBe(0.4);
		expect(r.score).toBe(81);
	});

	it("uses a single verified dimension as the whole score", () => {
		const r = scoreDimensions({
			cvText: FILLER,
			jdText: FILLER,
			verified: { experience: 80 },
			now: NOW,
		});
		expect(r.score).toBe(80);
		expect(r.coverage).toBe(0.25);
	});

	it("clamps out-of-range and ignores non-finite verified scores", () => {
		const r = scoreDimensions({
			cvText: FILLER,
			jdText: FILLER,
			verified: { experience: 150, tools: Number.NaN },
			now: NOW,
		});
		expect(find(r, "experience")?.score).toBe(100);
		expect(find(r, "tools")?.evaluated).toBe(false);
	});
});

describe("seniority", () => {
	const jd = (years: number) =>
		`${FILLER}\n${years} years of experience required.`;

	it("full score when CV years meet the requirement", () => {
		const r = scoreDimensions({
			cvText: FILLER,
			jdText: jd(5),
			cvExperienceText: "Engineer, 2019 - 2024",
			now: NOW,
		});
		expect(find(r, "seniority")?.score).toBe(100);
	});

	it("counts Present up to the current year", () => {
		const r = scoreDimensions({
			cvText: FILLER,
			jdText: jd(8),
			cvExperienceText: "Engineer, 2022 - Present",
			now: NOW,
		});
		expect(find(r, "seniority")?.score).toBe(50);
	});

	it("merges overlapping ranges", () => {
		const r = scoreDimensions({
			cvText: FILLER,
			jdText: jd(6),
			cvExperienceText: "A 2018 - 2022\nB 2020 - 2024",
			now: NOW,
		});
		expect(find(r, "seniority")?.score).toBe(100);
	});

	it("reads month-year ranges", () => {
		const r = scoreDimensions({
			cvText: FILLER,
			jdText: jd(3),
			cvExperienceText: "Analyst, Jan 2020 \u2013 Mar 2023",
			now: NOW,
		});
		expect(find(r, "seniority")?.score).toBe(100);
	});

	it("is not evaluated without dates or without the section", () => {
		const noDates = scoreDimensions({
			cvText: FILLER,
			jdText: jd(3),
			cvExperienceText: "Worked at a company.",
			now: NOW,
		});
		const noSection = scoreDimensions({
			cvText: FILLER,
			jdText: jd(3),
			now: NOW,
		});
		expect(find(noDates, "seniority")?.evaluated).toBe(false);
		expect(find(noSection, "seniority")?.evaluated).toBe(false);
	});

	it("is not evaluated when the JD states no years", () => {
		const r = scoreDimensions({
			cvText: FILLER,
			jdText: FILLER,
			cvExperienceText: "Engineer, 2019 - 2024",
			now: NOW,
		});
		expect(find(r, "seniority")?.evaluated).toBe(false);
	});
});

describe("education", () => {
	const jd = `${FILLER}\nBachelor's degree in any discipline.`;

	it("passes when the CV level is at or above the JD level", () => {
		const r = scoreDimensions({
			cvText: FILLER,
			jdText: jd,
			cvEducationText: "MSc in Computer Science",
			now: NOW,
		});
		expect(find(r, "education")?.score).toBe(100);
	});

	it("fails when the CV level is below the JD level", () => {
		const r = scoreDimensions({
			cvText: FILLER,
			jdText: jd,
			cvEducationText: "Diploma in Engineering",
			now: NOW,
		});
		expect(find(r, "education")?.score).toBe(0);
	});

	it("does not treat Scrum Master as a degree, and does not guess", () => {
		const r = scoreDimensions({
			cvText: FILLER,
			jdText: jd,
			cvEducationText: "Certified Scrum Master",
			now: NOW,
		});
		expect(find(r, "education")?.evaluated).toBe(false);
	});

	it("is not evaluated without an education section", () => {
		const r = scoreDimensions({ cvText: FILLER, jdText: jd, now: NOW });
		expect(find(r, "education")?.evaluated).toBe(false);
	});
});
