import { describe, expect, it } from "vitest";
import { CvError } from "./errors.js";
import { parseCvFromPages } from "./parse.js";

const SAMPLE = [
	"Rahim Uddin",
	"rahim@example.com",
	"+880 1712 345678",
	"",
	"Summary",
	"Frontend developer with five years of experience building typed user interfaces for web products.",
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

function codeOf(fn: () => unknown): string | undefined {
	try {
		fn();
	} catch (error) {
		return error instanceof CvError ? error.code : undefined;
	}
	return undefined;
}

describe("parseCvFromPages", () => {
	it("parses a well-formed English CV", () => {
		const { result } = parseCvFromPages([SAMPLE]);
		expect(result.parseQuality).toBe("good");
		expect(result.sections.skills).toEqual([
			"TypeScript",
			"React",
			"Playwright",
		]);
		expect(result.confidence).toEqual({
			contact: "high",
			summary: "high",
			experience: "high",
			education: "high",
			skills: "high",
		});
		expect(result.warnings).toEqual([]);
		expect(result.parserVersion).toBe("parse-v1");
	});

	it("never puts contact details into the AI-bound text", () => {
		const { redactedText } = parseCvFromPages([SAMPLE]);
		expect(redactedText).not.toContain("rahim@example.com");
		expect(redactedText).not.toContain("1712");
		expect(redactedText).not.toContain("Rahim Uddin");
		expect(redactedText).toContain("EXPERIENCE");
	});

	it("rejects legacy-font text", () => {
		const legacy = "‡cÖvMÖvgvi ‡Kv¤úvbx ‡mevi AwfÁZv ¯‹zj ".repeat(4);
		expect(codeOf(() => parseCvFromPages([legacy]))).toBe("LEGACY_FONT");
	});

	it("rejects scanned PDFs", () => {
		expect(codeOf(() => parseCvFromPages(["  "]))).toBe("SCANNED_PDF");
	});

	it("reports partial quality when sections are missing", () => {
		const text =
			"Rahim Uddin\nrahim@example.com\n\nSkills\nReact, TypeScript\n\n" +
			"Some long free text that is not under any known heading. ".repeat(6);
		const { result } = parseCvFromPages([text]);
		expect(result.parseQuality).toBe("partial");
		expect(result.warnings).toContain("experience_not_found");
	});
});
