import { describe, expect, it } from "vitest";
import { scoreMatch } from "./match.js";

// Bangla "required" (U+0986 ...) written as escapes to avoid console encoding issues.
const REQUIRED_BN = "\u0986\u09AC\u09B6\u09CD\u09AF\u0995";

describe("Bangla required marker", () => {
	it("weights a Bangla-required skill double", () => {
		const r = scoreMatch("Docker", `React ${REQUIRED_BN}\nDocker`);
		// react 2 (missing) + docker 1 (matched) -> 1/3
		expect(r.score).toBe(33);
	});
});
