import { z } from "zod";
import { isSubstring } from "./guards.js";

export type JdRequirement = {
	term: string;
	type: "tool" | "responsibility";
	priority: "required" | "preferred";
	/** A real slice of the job post, found by code. Never written by the model. */
	jdEvidence: string;
};

export type AiConfig = {
	baseUrl: string;
	model: string;
	timeoutMs?: number;
};

export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

const MAX_JD_CHARS = 6000;
const MAX_ITEMS = 20;

const modelOutput = z.object({
	requirements: z.array(z.unknown()).max(40),
});

const modelItem = z.object({
	term: z.string().trim().min(1).max(80),
	type: z.string(),
	priority: z.string().default("required"),
});

const TOOL_TYPES = new Set([
	"tool",
	"language",
	"framework",
	"technology",
	"database",
	"library",
	"platform",
	"skill",
]);
const RESPONSIBILITY_TYPES = new Set(["responsibility", "duty"]);
const PREFERRED_WORDS = new Set([
	"preferred",
	"plus",
	"nice to have",
	"nice-to-have",
	"optional",
	"bonus",
]);

function normalizeType(raw: string): JdRequirement["type"] | null {
	const value = raw.trim().toLowerCase();
	if (TOOL_TYPES.has(value)) return "tool";
	if (RESPONSIBILITY_TYPES.has(value)) return "responsibility";
	return null;
}

function normalizePriority(raw: string): JdRequirement["priority"] {
	return PREFERRED_WORDS.has(raw.trim().toLowerCase())
		? "preferred"
		: "required";
}

const SYSTEM_PROMPT = [
	"You read a job post and list what it asks for.",
	'Return only JSON like {"requirements":[{"term":"Excel","type":"tool","priority":"required"}]}.',
	"type is tool (a tool, language, framework or technology) or responsibility (a duty, as a short phrase).",
	"priority is required, or preferred when the post says plus, nice to have or preferred.",
	"Use words that appear in the job post. Do not invent anything. At most 20 items.",
].join(" ");

/** Finds the sentence or line of the job post that contains the term. */
export function evidenceFor(term: string, jdText: string): string | null {
	const needle = term.trim().toLowerCase();
	if (needle.length < 2) return null;
	const pieces = jdText.split(/(?<=[.!?])\s+|\r?\n+/);
	const hit = pieces.find((piece) => piece.toLowerCase().includes(needle));
	if (!hit) return null;
	const evidence = hit.trim().slice(0, 300);
	return isSubstring(evidence, jdText) ? evidence : null;
}

/**
 * Asks a local OpenAI-compatible model (for example Ollama) for the requirements.
 * Returns null on any problem, so the score still works without AI.
 */
export async function extractRequirements(
	jdText: string,
	config: AiConfig,
	doFetch: FetchLike = fetch,
): Promise<JdRequirement[] | null> {
	const text = jdText.slice(0, MAX_JD_CHARS);
	try {
		const res = await doFetch(
			`${config.baseUrl.replace(/\/+$/, "")}/chat/completions`,
			{
				method: "POST",
				headers: { "content-type": "application/json" },
				signal: AbortSignal.timeout(config.timeoutMs ?? 90_000),
				body: JSON.stringify({
					model: config.model,
					temperature: 0,
					response_format: { type: "json_object" },
					messages: [
						{ role: "system", content: SYSTEM_PROMPT },
						{ role: "user", content: text },
					],
				}),
			},
		);
		if (!res.ok) return null;
		const body = (await res.json()) as {
			choices?: { message?: { content?: unknown } }[];
		};
		const content = body.choices?.[0]?.message?.content;
		if (typeof content !== "string") return null;
		const parsed = modelOutput.safeParse(JSON.parse(content));
		if (!parsed.success) return null;

		const seen = new Set<string>();
		const out: JdRequirement[] = [];
		let readable = 0;
		for (const raw of parsed.data.requirements) {
			const item = modelItem.safeParse(raw);
			if (!item.success) continue;
			const type = normalizeType(item.data.type);
			if (!type) continue;
			readable++;
			const { term } = item.data;
			const key = term.toLowerCase();
			if (seen.has(key)) continue;
			const jdEvidence = evidenceFor(term, text);
			if (!jdEvidence) continue;
			seen.add(key);
			out.push({
				term,
				type,
				priority: normalizePriority(item.data.priority),
				jdEvidence,
			});
			if (out.length >= MAX_ITEMS) break;
		}
		if (readable === 0 && parsed.data.requirements.length > 0) return null;
		return out;
	} catch {
		// Never log the job post text. Any failure means: no AI this time.
		return null;
	}
}
