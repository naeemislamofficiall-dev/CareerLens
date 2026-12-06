import { describe, expect, it } from "vitest";
import { SKILLS } from "./taxonomy.js";

describe("taxonomy", () => {
	it("has unique ids", () => {
		const ids = SKILLS.map((x) => x.id);
		expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
	});

	it("has no alias shared by two skills", () => {
		const owner = new Map<string, string>();
		const clash: string[] = [];
		for (const skill of SKILLS) {
			for (const alias of new Set(
				skill.aliases.map((a) => a.toLowerCase().trim()),
			)) {
				const previous = owner.get(alias);
				if (previous && previous !== skill.id)
					clash.push(`${alias}: ${previous} / ${skill.id}`);
				owner.set(alias, skill.id);
			}
		}
		expect(clash).toEqual([]);
	});

	it("has no empty or one-letter aliases", () => {
		const bad = SKILLS.flatMap((x) =>
			x.aliases.filter((a) => a.trim().length < 2).map((a) => `${x.id}:${a}`),
		);
		expect(bad).toEqual([]);
	});

	it("has at least 250 skills", () => {
		expect(SKILLS.length).toBeGreaterThanOrEqual(250);
	});
});
