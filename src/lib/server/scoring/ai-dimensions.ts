import { isSubstring } from "../ai/guards.js";
import { type AnalyzeOut, analyzeSchema } from "../ai/schemas.js";
import { findSkills, snippetAround } from "./match.js";

export type Requirement = AnalyzeOut["requirements"][number];

export type PartItem = {
	term: string;
	weight: number;
	/** 0-1 */
	score: number;
	/** A slice of the CV text, or null when nothing was found. */
	cvEvidence: string | null;
	jdEvidence: string;
};

export type PartResult = {
	/** 0-100, or null when this part could not be checked. */
	score: number | null;
	note: string;
	items: PartItem[];
};

export type AiPartsInput = {
	cvText: string;
	jdText: string;
	/** Work bullets of the reviewed CV. */
	bullets: string[];
	/** Untrusted: validated here, and every jdEvidence is checked against the job post. */
	requirements: unknown;
};

const MAX_TOOLS = 12;
const MAX_RESPONSIBILITIES = 8;

// Heuristic word lists. Tune on the golden set, never by feel.
export const STOP = new Set([
	"and",
	"the",
	"for",
	"with",
	"you",
	"your",
	"our",
	"will",
	"are",
	"from",
	"that",
	"this",
	"have",
	"has",
	"into",
	"able",
	"all",
	"any",
	"can",
	"per",
	"who",
	"how",
	"its",
	"may",
	"must",
	"should",
	"also",
	"such",
	"other",
	"than",
	"then",
	"they",
	"their",
	"them",
	"work",
	"working",
	"strong",
	"good",
	"ability",
	"skills",
	"skill",
	"team",
	"using",
	"use",
	"used",
	"experience",
	"experienced",
	"knowledge",
	"understanding",
	"responsible",
	"responsibility",
	"responsibilities",
	"ensure",
	"ensuring",
	"এবং",
	"ও",
	"বা",
	"এর",
	"এই",
	"একটি",
	"জন্য",
	"সাথে",
	"করা",
	"করতে",
	"থেকে",
	"হবে",
	"আছে",
]);

const weightOf = (r: Requirement) => (r.priority === "required" ? 2 : 1);
const byPriority = (a: Requirement, b: Requirement) =>
	weightOf(b) - weightOf(a);

const escapeRegex = (value: string) =>
	value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function termRegex(term: string): RegExp {
	const body = escapeRegex(term.trim()).replace(/\s+/g, "\\s+");
	return new RegExp(`(?<![\\p{L}\\p{N}+#])${body}(?![\\p{L}\\p{N}+#])`, "iu");
}

// Very small stemmer for English words only: "prepared", "prepares", "prepare" meet.
export function stem(word: string): string {
	if (!/^[a-z]+$/.test(word)) return word;
	for (const suffix of ["ing", "ed", "es", "s", "e"]) {
		if (word.endsWith(suffix) && word.length - suffix.length >= 4) {
			return word.slice(0, -suffix.length);
		}
	}
	return word;
}

function tokens(text: string): Set<string> {
	const out = new Set<string>();
	const words =
		text
			.normalize("NFC")
			.toLowerCase()
			.match(/[\p{L}\p{M}\p{N}+#]+/gu) ?? [];
	for (const raw of words) {
		if ([...raw].length < 3 || STOP.has(raw) || /^\d+$/.test(raw)) continue;
		out.add(stem(raw));
	}
	return out;
}

/** Keeps only requirements whose jdEvidence is really in the job post. */
export function readRequirements(raw: unknown, jdText: string): Requirement[] {
	const parsed = analyzeSchema.shape.requirements.safeParse(raw);
	if (!parsed.success) return [];
	return parsed.data.filter((r) => isSubstring(r.jdEvidence, jdText));
}

function finish(
	items: PartItem[],
	prefix: string,
	emptyNote: string,
): PartResult {
	if (items.length === 0) return { score: null, note: emptyNote, items };
	const total = items.reduce((sum, i) => sum + i.weight, 0);
	const earned = items.reduce((sum, i) => sum + i.weight * i.score, 0);
	const hit = items.filter((i) => i.score > 0).length;
	return {
		score: Math.round((earned / total) * 100),
		note: `${prefix}_${hit}_of_${items.length}`,
		items,
	};
}

function scoreTools(
	cvText: string,
	jdText: string,
	requirements: Requirement[],
): PartResult {
	const jdSkillIds = new Set(findSkills(jdText).map((h) => h.skill.id));
	const seen = new Set<string>();
	const items: PartItem[] = [];
	const candidates = requirements
		.filter((r) => r.type === "tool" || r.type === "domain")
		.sort(byPriority);

	for (const r of candidates) {
		if (items.length >= MAX_TOOLS) break;
		const key = r.term.trim().toLowerCase();
		if (!key || seen.has(key)) continue;
		seen.add(key);
		// Known skills are already counted in the required-skills part.
		if (findSkills(r.term).some((h) => jdSkillIds.has(h.skill.id))) continue;

		const match = termRegex(r.term).exec(cvText);
		const evidence = match ? snippetAround(cvText, match.index) : null;
		const verified = evidence !== null && cvText.includes(evidence);
		items.push({
			term: r.term,
			weight: weightOf(r),
			score: verified ? 1 : 0,
			cvEvidence: verified ? evidence : null,
			jdEvidence: r.jdEvidence,
		});
	}
	return finish(items, "tools", "jd_has_no_tools");
}

function scoreExperience(
	cvText: string,
	bullets: string[],
	requirements: Requirement[],
): PartResult {
	const responsibilities = requirements
		.filter((r) => r.type === "responsibility")
		.sort(byPriority)
		.slice(0, MAX_RESPONSIBILITIES);
	if (responsibilities.length === 0) {
		return { score: null, note: "jd_has_no_responsibilities", items: [] };
	}

	// Only bullets that really are in the CV text can be evidence.
	const usable = bullets
		.filter((text) => isSubstring(text, cvText))
		.map((text) => ({ text, words: tokens(text) }));
	if (usable.length === 0)
		return { score: null, note: "no_cv_bullets", items: [] };

	const items: PartItem[] = [];
	for (const r of responsibilities) {
		const wanted = tokens(r.term);
		if (wanted.size === 0) continue;
		const need = Math.min(3, wanted.size);
		let best: { text: string; shared: number } | null = null;
		for (const bullet of usable) {
			let shared = 0;
			for (const word of wanted) if (bullet.words.has(word)) shared += 1;
			if (shared > 0 && (best === null || shared > best.shared)) {
				best = { text: bullet.text, shared };
			}
		}
		items.push({
			term: r.term,
			weight: weightOf(r),
			score: best ? Math.min(1, best.shared / need) : 0,
			cvEvidence: best ? best.text : null,
			jdEvidence: r.jdEvidence,
		});
	}
	return finish(items, "exp", "jd_has_no_responsibilities");
}

export function scoreAiParts(input: AiPartsInput): {
	experience: PartResult;
	tools: PartResult;
} {
	const requirements = readRequirements(input.requirements, input.jdText);
	if (requirements.length === 0) {
		const none: PartResult = {
			score: null,
			note: "ai_not_available",
			items: [],
		};
		return { experience: none, tools: { ...none } };
	}
	return {
		experience: scoreExperience(input.cvText, input.bullets, requirements),
		tools: scoreTools(input.cvText, input.jdText, requirements),
	};
}
