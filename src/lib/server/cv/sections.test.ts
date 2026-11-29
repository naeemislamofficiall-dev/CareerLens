import { describe, expect, it } from "vitest";
import {
	parseContact,
	parseEducation,
	parseExperience,
	parseSkills,
} from "./entries.js";
import { normalizePages, splitSections } from "./sections.js";

const SAMPLE = [
	"Rahim Uddin",
	"rahim@example.com",
	"+880 1712 345678",
	"",
	"Summary",
	"Frontend developer with five years of experience.",
	"",
	"Work Experience",
	"Frontend Developer | Example Ltd",
	"Jan 2020 – Present",
	"• Built typed UI components",
	"• Reduced bundle size",
	"",
	"Education",
	"BSc in Computer Science and Engineering",
	"Example University",
	"2016",
	"",
	"Skills",
	"TypeScript, React, Playwright, TypeScript",
].join("\n");

describe("splitSections", () => {
	it("finds English headings in order", () => {
		const split = splitSections(SAMPLE);
		expect(split.found).toEqual([
			"summary",
			"experience",
			"education",
			"skills",
		]);
		expect(split.header[0]).toBe("Rahim Uddin");
	});

	it("finds Bangla headings", () => {
		const split = splitSections(
			["সারসংক্ষেপ", "আমি একজন ডেভেলপার।", "দক্ষতা", "React, TypeScript"].join("\n"),
		);
		expect(split.found).toEqual(["summary", "skills"]);
		expect(parseSkills(split.blocks.skills ?? [])).toEqual([
			"React",
			"TypeScript",
		]);
	});

	it("handles a heading with inline content", () => {
		const split = splitSections("Skills: React, Node.js");
		expect(split.found).toEqual(["skills"]);
		expect(parseSkills(split.blocks.skills ?? [])).toEqual([
			"React",
			"Node.js",
		]);
	});
});

describe("normalizePages", () => {
	it("drops repeated header lines after the first page only", () => {
		const text = normalizePages([
			"Header Line\nBody one",
			"Header Line\nBody two",
		]);
		expect(text.split("Header Line").length - 1).toBe(1);
		expect(text).toContain("Body one");
		expect(text).toContain("Body two");
	});
});

describe("entries", () => {
	const split = splitSections(SAMPLE);

	it("reads contact details that are written", () => {
		const contact = parseContact(split.header, SAMPLE);
		expect(contact.name).toBe("Rahim Uddin");
		expect(contact.email).toBe("rahim@example.com");
		expect(contact.phone).toBe("+880 1712 345678");
	});

	it("parses skills without duplicates", () => {
		expect(parseSkills(split.blocks.skills ?? [])).toEqual([
			"TypeScript",
			"React",
			"Playwright",
		]);
	});

	it("parses an experience entry with explicit dates only", () => {
		const entries = parseExperience(split.blocks.experience ?? []);
		expect(entries).toHaveLength(1);
		expect(entries[0]).toMatchObject({
			title: "Frontend Developer",
			company: "Example Ltd",
			start: "Jan 2020",
			end: "Present",
		});
		expect(entries[0]?.bullets).toEqual([
			"Built typed UI components",
			"Reduced bundle size",
		]);
	});

	it("parses an education entry", () => {
		const entries = parseEducation(split.blocks.education ?? []);
		expect(entries).toEqual([
			{
				degree: "BSc in Computer Science and Engineering",
				institution: "Example University",
				year: "2016",
			},
		]);
	});

	it("does not turn a year range into a single year", () => {
		const entries = parseEducation([
			"BSc in CSE",
			"Example University",
			"2016 - 2020",
		]);
		expect(entries[0]?.year).toBeUndefined();
	});
});
