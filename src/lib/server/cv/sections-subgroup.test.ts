import { describe, expect, it } from "vitest";
import { splitSections } from "./sections.js";

describe("splitSections sub-group labels", () => {
	it("moves bullet groups after Languages into skills", () => {
		const text = [
			"Language Proficiency",
			"Bangla (native)",
			"English (fluent)",
			"Supply Chain & Operations",
			"• Vendor coordination",
			"• Inventory planning",
			"Interpersonal & Soft Skills",
			"• Teamwork",
		].join("\n");
		const { blocks, found } = splitSections(text);
		expect(blocks.languages).toEqual(["Bangla (native)", "English (fluent)"]);
		expect(blocks.skills).toContain("• Vendor coordination");
		expect(blocks.skills).toContain("• Teamwork");
		expect(found).toEqual(["languages", "skills"]);
	});

	it("keeps plain language lines in languages", () => {
		const { blocks } = splitSections(
			["Languages", "Bangla", "English"].join("\n"),
		);
		expect(blocks.languages).toEqual(["Bangla", "English"]);
		expect(blocks.skills).toBeUndefined();
	});
});
