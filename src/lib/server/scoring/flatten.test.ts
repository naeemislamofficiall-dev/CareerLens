import { describe, expect, it } from "vitest";
import { flattenCv } from "./flatten.js";

describe("flattenCv", () => {
	it("keeps content strings and skips contact data", () => {
		const text = flattenCv({
			contact: { name: "Fake Person", email: "fake@example.test" },
			skills: ["React", "Docker"],
			experience: [{ title: "Developer", bullets: ["Built APIs"] }],
		});
		expect(text).toBe("React\nDocker\nDeveloper\nBuilt APIs");
	});

	it("ignores non-string values safely", () => {
		expect(flattenCv({ a: 1, b: null, c: ["x"] })).toBe("x");
	});
});
