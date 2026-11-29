// All thresholds are proposals. Tune them on real Bangladeshi CVs (Blueprint section 8).
export const MIN_READABLE_CHARS = 200;
export const MIN_SAMPLE_FOR_FONT_CHECK = 80;
export const LEGACY_ODD_RATIO = 0.08;
export const LEGACY_BENGALI_RATIO = 0.05;

const READABLE = /[\p{L}\p{M}\p{N}]/gu;
const BENGALI = /[\u0980-\u09FF]/g;
// Latin-1 symbols and Windows-1252 oddities typical of Bijoy/Sutonny extraction.
const ODD =
	/[\u00A1-\u00FF\u0152\u0153\u0160\u0161\u0178\u0192\u02C6\u02DC\u2020\u2021\u2030\u2039\u203A\u20AC\u2122]/g;

export type TextAssessment = {
	kind: "ok" | "scanned" | "legacy_font";
	readableChars: number;
	oddRatio: number;
	bengaliRatio: number;
};

function count(text: string, regex: RegExp): number {
	return (text.match(regex) ?? []).length;
}

export function assessText(text: string): TextAssessment {
	const readableChars = count(text, READABLE);
	const compact = text.replace(/\s/g, "");
	const total = compact.length;
	const oddRatio = total === 0 ? 0 : count(compact, ODD) / total;
	const bengaliRatio = total === 0 ? 0 : count(compact, BENGALI) / total;

	let kind: TextAssessment["kind"] = "ok";
	if (
		total >= MIN_SAMPLE_FOR_FONT_CHECK &&
		oddRatio >= LEGACY_ODD_RATIO &&
		bengaliRatio < LEGACY_BENGALI_RATIO
	) {
		kind = "legacy_font";
	} else if (readableChars < MIN_READABLE_CHARS) {
		kind = "scanned";
	}
	return { kind, readableChars, oddRatio, bengaliRatio };
}
