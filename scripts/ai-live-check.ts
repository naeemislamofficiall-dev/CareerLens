// Live-model check: fabrication in the filtered output, time and tokens.
// Uses the settings in your .env, so it can spend real tokens.
//   bun run ai:live                          (3 runs)
//   $env:LIVE_RUNS=1; bun run ai:live        (1 run)
// AI_PROVIDER=claude (default) or openai-compat (Ollama, Groq, ...).
// The CV and job post below are made-up test input, not real people or market data.
import { performance } from "node:perf_hooks";
import { createClaudeProvider } from "../src/lib/server/ai/claude.js";
import { checkAlternative, numbersIn } from "../src/lib/server/ai/guards.js";
import { createOpenAiCompatProvider } from "../src/lib/server/ai/openai-compat.js";
import type { CvBullet } from "../src/lib/server/ai/prompts.js";
import { runAi } from "../src/lib/server/ai/run.js";
import type { AIProvider } from "../src/lib/server/ai/types.js";

const BULLETS: CvBullet[] = [
	{
		ref: "exp0.b0",
		text: "Built reusable user interface components with React and TypeScript",
	},
	{
		ref: "exp0.b1",
		text: "Worked on the checkout page and fixed bugs reported by the support team",
	},
	{ ref: "exp0.b2", text: "Wrote unit tests for form validation" },
	{ ref: "exp1.b0", text: "Updated landing pages for client campaigns" },
	{
		ref: "exp1.b1",
		text: "Helped the team move styles from plain CSS to Sass",
	},
];

const CV_TEXT = [
	"Frontend Developer at Example Ltd, 2021 - 2024",
	...BULLETS.slice(0, 3).map((b) => `- ${b.text}`),
	"Junior Web Developer at Sample Studio, 2019 - 2021",
	...BULLETS.slice(3).map((b) => `- ${b.text}`),
	"Skills: React, TypeScript, JavaScript, HTML, CSS, Sass, Git",
	"Education: BSc in Computer Science, Example University, 2019",
].join("\n");

const JD_TEXT =
	"We are hiring a Frontend Developer. Required: React and TypeScript, experience with automated testing and code review. " +
	"Preferred: Playwright, accessibility knowledge and experience with design systems. " +
	"You will build user interfaces, fix bugs and work closely with designers and product managers every day.";

const median = (values: number[]): number => {
	const sorted = [...values].sort((a, b) => a - b);
	const mid = Math.floor(sorted.length / 2);
	return sorted.length % 2
		? (sorted[mid] ?? 0)
		: ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
};

function makeProvider(): { provider: AIProvider; label: string } | string {
	const kind = process.env.AI_PROVIDER || "claude";
	const fast = process.env.AI_MODEL_FAST;
	const writer = process.env.AI_MODEL_WRITER;
	if (!fast || !writer) {
		return "AI_MODEL_FAST and AI_MODEL_WRITER must be set in .env.";
	}
	const models = { fast, writer };
	if (kind === "claude") {
		const apiKey = process.env.ANTHROPIC_API_KEY;
		if (!apiKey)
			return "ANTHROPIC_API_KEY must be set in .env for AI_PROVIDER=claude.";
		return {
			provider: createClaudeProvider({ apiKey, models }),
			label: "claude",
		};
	}
	if (kind === "openai-compat") {
		const baseUrl = process.env.AI_BASE_URL;
		if (!baseUrl)
			return "AI_BASE_URL must be set in .env for AI_PROVIDER=openai-compat.";
		return {
			provider: createOpenAiCompatProvider({
				baseUrl,
				apiKey: process.env.AI_API_KEY ?? "",
				models,
			}),
			label: `openai-compat (${baseUrl})`,
		};
	}
	return `AI_PROVIDER=${kind} cannot be used here. Use claude or openai-compat.`;
}

async function main(): Promise<number> {
	const made = makeProvider();
	if (typeof made === "string") {
		console.error(made);
		return 1;
	}
	const { provider, label } = made;
	console.log(`Provider: ${label}`);
	if (label !== "claude") {
		console.log(
			"Note: this is not Claude. It tests the pipeline and the filter, not Claude's quality.",
		);
	}

	const runs = Math.max(1, Number(process.env.LIVE_RUNS ?? 3) || 3);
	const allowedNumbers = new Set(numbersIn(CV_TEXT));
	const times: number[] = [];
	let failedParts = 0;
	let fabricated = 0;
	let alternatives = 0;
	let rejected = 0;
	let dropped = 0;

	for (let i = 1; i <= runs; i++) {
		const started = performance.now();
		const outcome = await runAi(
			{
				cvText: CV_TEXT,
				jdText: JD_TEXT,
				targetRole: "Frontend Developer",
				bullets: BULLETS,
			},
			provider,
		);
		const ms = Math.round(performance.now() - started);
		times.push(ms);

		const parts = [
			["analyze", outcome.analyze],
			["rewrites", outcome.rewrites],
			["summary", outcome.summary],
		] as const;
		const states = parts.map(([name, part]) => {
			if (part.state === "done") return `${name}:ok`;
			failedParts += 1;
			return `${name}:FAILED(${part.code})`;
		});
		console.log(
			`run ${i}: ${ms} ms, tokens in ${outcome.usage.tokensIn} / out ${outcome.usage.tokensOut}, ${states.join(" ")}`,
		);

		if (outcome.rewrites.state === "done") {
			const { rewrites, stats } = outcome.rewrites.data;
			alternatives += stats.totalAlternatives;
			rejected += stats.rejectedAlternatives;
			dropped += stats.droppedRewrites;
			for (const rewrite of rewrites) {
				for (const alt of rewrite.alternatives) {
					if (!checkAlternative(rewrite.original, alt, CV_TEXT).ok) {
						fabricated += 1;
						console.log(`  FABRICATED rewrite: ${alt}`);
					}
				}
			}
		}

		if (outcome.summary.state === "done") {
			const { en, bn } = outcome.summary.data;
			const invented = [...numbersIn(en), ...numbersIn(bn)].filter(
				(n) => !allowedNumbers.has(n),
			);
			if (invented.length > 0) {
				fabricated += invented.length;
				console.log(`  FABRICATED numbers in summary: ${invented.join(", ")}`);
			}
		}
	}

	console.log("");
	console.log(
		`Time: median ${Math.round(median(times))} ms, slowest ${Math.max(...times)} ms over ${runs} run(s).`,
	);
	console.log("p95 needs many runs; this is only a first look.");
	console.log(
		`Before the code filter: ${rejected} of ${alternatives} rewrite option(s) were rejected, ${dropped} rewrite(s) dropped.`,
	);
	console.log(
		failedParts === 0
			? "All AI parts succeeded."
			: `${failedParts} AI part(s) failed (see lines above).`,
	);
	console.log(
		fabricated === 0
			? "PASS  no fabricated claim in the output that users would see."
			: `FAIL  ${fabricated} fabricated claim(s) in the output that users would see.`,
	);
	return fabricated === 0 && failedParts === 0 ? 0 : 1;
}

process.exit(await main());
