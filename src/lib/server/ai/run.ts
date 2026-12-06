import {
	filterRewrites,
	isSubstring,
	numbersIn,
	type RewriteStats,
} from "./guards.js";
import { askJson } from "./json.js";
import {
	type CvBullet,
	PROMPT_VERSION,
	SYSTEM_A,
	SYSTEM_B,
	SYSTEM_C,
	userAB,
	userB,
	userC,
} from "./prompts.js";
import {
	type AnalyzeOut,
	analyzeSchema,
	type RewriteOut,
	rewriteSchema,
	type SummaryOut,
	summarySchema,
} from "./schemas.js";
import { type AIProvider, AiError, type AiErrorCode } from "./types.js";

const TIMEOUT_MS = 15000;

export type AiInput = {
	cvText: string;
	jdText: string;
	targetRole?: string;
	bullets?: CvBullet[];
};
export type AiStage = "analyze" | "rewrites" | "summary";
export type StageEvent = {
	stage: AiStage;
	state: "running" | "done" | "failed";
	code?: AiErrorCode;
};

export type Part<T> =
	| { state: "done"; data: T }
	| { state: "failed"; code: AiErrorCode };

export type AnalyzePart = {
	requirements: AnalyzeOut["requirements"];
	role: AnalyzeOut["role"];
	droppedRequirements: number;
};
export type RewritePart = {
	rewrites: RewriteOut["rewrites"];
	stats: RewriteStats;
};

export type AiOutcome = {
	analyze: Part<AnalyzePart>;
	rewrites: Part<RewritePart>;
	summary: Part<SummaryOut>;
	usage: {
		promptVersion: string;
		provider: string;
		tokensIn: number;
		tokensOut: number;
	};
};

async function stage<T>(
	name: AiStage,
	emit: (event: StageEvent) => void,
	work: () => Promise<T>,
): Promise<Part<T>> {
	emit({ stage: name, state: "running" });
	try {
		const data = await work();
		emit({ stage: name, state: "done" });
		return { state: "done", data };
	} catch (error) {
		const code: AiErrorCode =
			error instanceof AiError ? error.code : "AI_UPSTREAM";
		if (!(error instanceof AiError)) {
			console.error(
				JSON.stringify({
					event: "ai_stage_error",
					stage: name,
					name: error instanceof Error ? error.name : "unknown",
				}),
			);
		}
		emit({ stage: name, state: "failed", code });
		return { state: "failed", code };
	}
}

/** Runs calls A, B, C in parallel. A failing part never breaks the others. */
export async function runAi(
	input: AiInput,
	provider: AIProvider,
	emit: (event: StageEvent) => void = () => {},
): Promise<AiOutcome> {
	const usage = { tokensIn: 0, tokensOut: 0 };
	const count = (r: { tokensIn: number; tokensOut: number }) => {
		usage.tokensIn += r.tokensIn;
		usage.tokensOut += r.tokensOut;
	};
	const title = (
		input.targetRole?.trim() ||
		input.jdText.split("\n")[0] ||
		""
	).slice(0, 100);

	const [analyze, rewrites, summary] = await Promise.all([
		stage("analyze", emit, async (): Promise<AnalyzePart> => {
			const r = await askJson(provider, analyzeSchema, {
				tier: "fast",
				system: SYSTEM_A,
				user: userAB(input.cvText, input.jdText),
				maxTokens: 1800,
				timeoutMs: TIMEOUT_MS,
			});
			count(r);
			const verified = r.data.requirements.filter((q) =>
				isSubstring(q.jdEvidence, input.jdText),
			);
			return {
				requirements: verified,
				role: r.data.role,
				droppedRequirements: r.data.requirements.length - verified.length,
			};
		}),
		stage("rewrites", emit, async (): Promise<RewritePart> => {
			const r = await askJson(provider, rewriteSchema, {
				tier: "writer",
				system: SYSTEM_B,
				user: userB(input.cvText, input.jdText, input.bullets),
				maxTokens: 1500,
				timeoutMs: TIMEOUT_MS,
			});
			count(r);
			// Only real CV bullets may be rewritten (not job title / company lines).
			const allowed = input.bullets
				? new Set(input.bullets.map((b) => b.text.trim()))
				: null;
			const picked = allowed
				? r.data.rewrites.filter((w) => allowed.has(w.original.trim()))
				: r.data.rewrites;
			return filterRewrites(picked, input.cvText);
		}),
		stage("summary", emit, async (): Promise<SummaryOut> => {
			const r = await askJson(provider, summarySchema, {
				tier: "writer",
				system: SYSTEM_C,
				user: userC(input.cvText, title),
				maxTokens: 1600,
				timeoutMs: TIMEOUT_MS,
			});
			count(r);
			const allowed = new Set(numbersIn(input.cvText));
			const invented = [...numbersIn(r.data.en), ...numbersIn(r.data.bn)].some(
				(n) => !allowed.has(n),
			);
			if (invented) throw new AiError("AI_INVALID_OUTPUT");
			return r.data;
		}),
	]);

	return {
		analyze,
		rewrites,
		summary,
		usage: { promptVersion: PROMPT_VERSION, provider: provider.name, ...usage },
	};
}
