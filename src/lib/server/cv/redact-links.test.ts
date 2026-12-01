import { describe, expect, it } from "vitest";
import { redactLinks } from "./redact-links.js";

describe("redactLinks", () => {
	it("removes scheme, www and known bare profile links", () => {
		const input =
			"Profile: https://www.linkedin.com/in/fake-person and github.com/fakeuser, site www.example.test";
		expect(redactLinks(input)).toBe("Profile: [LINK] and [LINK], site [LINK]");
	});

	it("leaves tech names and emails alone", () => {
		const input = "Built with Node.js and ASP.NET, mail user@example.com";
		expect(redactLinks(input)).toBe(input);
	});
});
