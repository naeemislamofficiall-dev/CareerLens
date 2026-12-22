import { describe, expect, it } from "vitest";
import { extractRequirements } from "./jd-requirements.js";

const config = { baseUrl: "http://localhost:11434/v1", model: "test" };

function reply(requirements: unknown[]) {
	return async () =>
		new Response(
			JSON.stringify({
				choices: [{ message: { content: JSON.stringify({ requirements }) } }],
			}),
		);
}

describe("extractRequirements normalizing", () => {
	it("maps the model's own words and drops only bad items", async () => {
		const out = await extractRequirements(
			"We need PostgreSQL. Docker is a plus.",
			config,
			reply([
				{ term: "PostgreSQL", type: "database", priority: "required" },
				{ term: "Docker", type: "tool", priority: "plus" },
				{ term: "need", type: "banana", priority: "required" },
				{ term: "", type: "tool", priority: "required" },
			]),
		);
		expect(out?.map((r) => [r.term, r.type, r.priority])).toEqual([
			["PostgreSQL", "tool", "required"],
			["Docker", "tool", "preferred"],
		]);
	});
});
