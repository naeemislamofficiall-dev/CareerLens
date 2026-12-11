import { describe, expect, it } from "vitest";
import { findSkills } from "./match.js";

const ids = (text: string) => findSkills(text).map((h) => h.skill.id);

describe("ambiguous skill words", () => {
	it("ignores common English words in lowercase", () => {
		expect(
			ids(
				"Ability to go the extra mile, excel under pressure and express ideas clearly in a swift spring.",
			),
		).toEqual([]);
	});

	it("still finds them written as names", () => {
		expect(ids("Go and Excel, Express and Swift, Spring")).toEqual(
			expect.arrayContaining(["golang", "excel", "express", "swift", "spring"]),
		);
	});

	it("still finds the other spellings in any case", () => {
		expect(ids("golang, MS Excel, express.js, Spring Boot")).toEqual(
			expect.arrayContaining(["golang", "excel", "express", "spring"]),
		);
	});

	it("keeps the quote a real slice of the text", () => {
		const text = "Line one.\nWe use Go for services.";
		const hit = findSkills(text).find((h) => h.skill.id === "golang");
		expect(hit?.quote).toBe("We use Go for services.");
		expect(text.includes(hit?.quote ?? "?")).toBe(true);
	});
});
