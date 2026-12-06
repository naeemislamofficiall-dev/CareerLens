import { describe, expect, it } from "vitest";
import { createMockProvider } from "./mock.js";
import { runAi } from "./run.js";
import { type AIProvider, AiError } from "./types.js";

const CV =
	"Built typed UI components with React and TypeScript for the checkout flow.\nWorked with the design team.";
const JD =
	"We are hiring a Frontend Developer with strong TypeScript experience and React knowledge for our team.";

describe("runAi", () => {
	it("completes all three parts with the mock provider", async () => {
		const out = await runAi({ cvText: CV, jdText: JD }, createMockProvider());
		expect(out.analyze.state).toBe("done");
		expect(out.summary.state).toBe("done");
		expect(out.rewrites.state).toBe("done");
		if (out.rewrites.state === "done") {
			expect(out.rewrites.data.rewrites).toHaveLength(1);
			expect(out.rewrites.data.rewrites[0]?.alternatives).toHaveLength(2);
		}
	});

	it("returns three failed parts, never throws, when the provider is down", async () => {
		const down: AIProvider = {
			name: "down",
			async complete() {
				throw new AiError("AI_TIMEOUT");
			},
		};
		const out = await runAi({ cvText: CV, jdText: JD }, down);
		expect(out.analyze).toEqual({ state: "failed", code: "AI_TIMEOUT" });
		expect(out.rewrites).toEqual({ state: "failed", code: "AI_TIMEOUT" });
		expect(out.summary).toEqual({ state: "failed", code: "AI_TIMEOUT" });
	});

	it("one bad part does not break the others", async () => {
		const mock = createMockProvider();
		const flaky: AIProvider = {
			name: "flaky",
			async complete(request) {
				if (request.system.startsWith("TASK:B")) {
					return { text: "garbage", tokensIn: 0, tokensOut: 0 };
				}
				return mock.complete(request);
			},
		};
		const out = await runAi({ cvText: CV, jdText: JD }, flaky);
		expect(out.rewrites).toEqual({
			state: "failed",
			code: "AI_INVALID_OUTPUT",
		});
		expect(out.analyze.state).toBe("done");
		expect(out.summary.state).toBe("done");
	});
});
