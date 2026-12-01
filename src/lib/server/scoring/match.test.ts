import { describe, expect, it } from "vitest";
import { findSkills, scoreMatch, verifyQuote } from "./match.js";

const CV =
	"Built dashboards with React and TypeScript.\nDeployed with Docker on AWS.\nWrote REST APIs in Node.js";
const JD = "Required: React, TypeScript, Kubernetes.\nNice to have: Docker";

describe("scoreMatch", () => {
	it("does not match java inside javascript", () => {
		const ids = findSkills("Strong JavaScript skills").map((h) => h.skill.id);
		expect(ids).toContain("javascript");
		expect(ids).not.toContain("java");
	});

	it("matches symbol skills", () => {
		const ids = findSkills("C++, C# and Node.js, ASP.NET").map(
			(h) => h.skill.id,
		);
		expect(ids).toEqual(
			expect.arrayContaining(["cpp", "csharp", "nodejs", "dotnet"]),
		);
	});

	it("weights required skills double and lists missing", () => {
		const r = scoreMatch(CV, JD);
		// react 2 + typescript 2 + kubernetes 2 (same line) + docker 1 = 7; earned 2+2+1 = 5
		expect(r.score).toBe(71);
		expect(r.missing.map((m) => m.skillId)).toEqual(["kubernetes"]);
	});

	it("every evidence quote is a substring of its source", () => {
		const r = scoreMatch(CV, JD);
		for (const m of r.matched) {
			expect(verifyQuote(CV, m.cvEvidence)).toBe(true);
			expect(verifyQuote(JD, m.jdEvidence)).toBe(true);
		}
	});

	it("returns null score instead of inventing one", () => {
		const r = scoreMatch(CV, "We need a hardworking person.");
		expect(r.score).toBeNull();
		expect(r.note).toBe("no_known_skills_in_jd");
	});
});
