import { isSubstring } from "../ai/guards.js";
import { buildIndex, search } from "./bm25.js";
import { terms } from "./text.js";

export type RelatedLine = {
	jdLine: string;
	cvLine: string;
	/** Words of the CV line that matched. Always words that are in the CV line. */
	shared: string[];
};

const MIN_SHARED = 2;
const MAX_LINES = 12;

/** Lines and sentences of a job post, as slices of it. Bullet markers are cut off. */
export function jdLines(jdText: string): string[] {
	return jdText
		.split(/\r?\n|(?<=[.!?।])\s+/)
		.map((line) => line.replace(/^\s*(?:[-*•·]|\d+[.)])\s+/, "").trim())
		.filter((line) => line.length >= 25 && line.length <= 240);
}

function surfaceWords(line: string, stems: Set<string>): string[] {
	const seen = new Set<string>();
	const out: string[] = [];
	for (const word of line.match(/[\p{L}\p{M}\p{N}+#]+/gu) ?? []) {
		const stem = terms(word)[0];
		const key = word.toLowerCase();
		if (stem && stems.has(stem) && !seen.has(key)) {
			seen.add(key);
			out.push(word);
		}
	}
	return out;
}

/**
 * For some job post lines, the CV line that shares the most words with it.
 * A hint for the user. Never scored, and never proof that a skill is there.
 */
export function relatedLines(
	bullets: string[],
	cvText: string,
	jdText: string,
): RelatedLine[] {
	// Only lines that really are in the CV text can be shown.
	const usable = bullets
		.filter((text) => isSubstring(text, cvText))
		.map((text, i) => ({ id: `b${i}`, text }));
	if (usable.length === 0) return [];

	const index = buildIndex(usable);
	const out: RelatedLine[] = [];
	for (const jdLine of jdLines(jdText)) {
		if (out.length >= MAX_LINES) break;
		const best = search(index, jdLine, 1)[0];
		if (!best || best.shared.length < MIN_SHARED) continue;
		out.push({
			jdLine,
			cvLine: best.chunk.text,
			shared: surfaceWords(best.chunk.text, new Set(best.shared)),
		});
	}
	return out;
}
