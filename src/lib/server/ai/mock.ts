import type { AIProvider, AiRequest, AiResponse } from "./types.js";

function between(text: string, tag: string): string {
	const match = text.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
	return match?.[1]?.trim() ?? "";
}

/** Deterministic fake provider for dev and tests. Never used in production. */
export function createMockProvider(): AIProvider {
	return {
		name: "mock",
		async complete(request: AiRequest): Promise<AiResponse> {
			const task = request.system.match(/^TASK:([ABC])/)?.[1];
			const cv = between(request.user, "cv");
			const jd = between(request.user, "jd");
			let body: unknown;
			if (task === "A") {
				const evidence = jd.slice(0, 40).trim();
				body = {
					requirements: evidence
						? [
								{
									term: "mock requirement",
									type: "skill",
									priority: "contextual",
									jdEvidence: evidence,
								},
							]
						: [],
					role: { category: "other", seniority: "mid", confidence: 0.3 },
				};
			} else if (task === "B") {
				const line = cv
					.split("\n")
					.map((l) => l.trim())
					.find((l) => l.length >= 25 && l.length <= 250);
				body = {
					rewrites: line
						? [
								{
									original: line,
									alternatives: [
										`${line} [add your real result]`,
										`Delivered: ${line}`,
									],
									changesExplained: ["mock rewrite"],
									needsUserMetric: true,
								},
							]
						: [],
				};
			} else {
				body = {
					en: "Mock summary generated without a real AI provider.",
					bn: "Mock summary generated without a real AI provider (Bangla placeholder).",
				};
			}
			return { text: JSON.stringify(body), tokensIn: 0, tokensOut: 0 };
		},
	};
}
