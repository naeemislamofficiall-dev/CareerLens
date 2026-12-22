import { describe, expect, it } from "vitest";
import { evidenceFor, extractRequirements } from "./jd-requirements.js";

const JD =
	"We need a backend engineer with 3 years of Node.js and PostgreSQL. You will build REST APIs and write unit tests. Docker is a plus.";
const config = { baseUrl: "http://localhost:11434/v1", model: "test-model" };

function fakeFetch(content: string, status = 200) {
	return async () =>
		new Response(JSON.stringify({ choices: [{ message: { content } }] }), {
			status,
		});
}

describe("evidenceFor", () => {
	it("returns the sentence that contains the term", () => {
		expect(evidenceFor("Docker", JD)).toBe("Docker is a plus.");
	});

	it("returns null when the term is not in the job post", () => {
		expect(evidenceFor("Kubernetes", JD)).toBeNull();
	});
});

describe("extractRequirements", () => {
	it("keeps verified terms and drops invented ones", async () => {
		const content = JSON.stringify({
			requirements: [
				{ term: "Node.js", type: "tool", priority: "required" },
				{ term: "Kubernetes", type: "tool", priority: "required" },
				{ term: "unit tests", type: "responsibility", priority: "required" },
			],
		});
		const out = await extractRequirements(JD, config, fakeFetch(content));
		expect(out?.map((r) => r.term)).toEqual(["Node.js", "unit tests"]);
		expect(out?.[0]?.jdEvidence).toBe(
			"We need a backend engineer with 3 years of Node.js and PostgreSQL.",
		);
	});

	it("returns null when the model does not return JSON", async () => {
		expect(
			await extractRequirements(JD, config, fakeFetch("not json")),
		).toBeNull();
	});

	it("returns null when the shape is wrong", async () => {
		const content = JSON.stringify({
			requirements: [{ term: "x", type: "banana", priority: "required" }],
		});
		expect(
			await extractRequirements(JD, config, fakeFetch(content)),
		).toBeNull();
	});

	it("returns null when the server answers with an error", async () => {
		expect(
			await extractRequirements(JD, config, fakeFetch("{}", 500)),
		).toBeNull();
	});
});
