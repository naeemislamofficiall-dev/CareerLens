const BN_DIGIT = /[\u09E6-\u09EF]/g;

function normalizeDigits(text: string): string {
	return text.replace(BN_DIGIT, (c) => String(c.charCodeAt(0) - 0x09e6));
}

function normalize(text: string): string {
	return text
		.normalize("NFC")
		.replace(/[\u2018\u2019]/g, "'")
		.replace(/[\u201C\u201D]/g, '"')
		.replace(/[\u2013\u2014]/g, "-")
		.replace(/\s+/g, " ")
		.trim()
		.toLowerCase();
}

/** True if `needle` appears in `haystack` after light normalisation. */
export function isSubstring(needle: string, haystack: string): boolean {
	const n = normalize(needle);
	return n.length > 0 && normalize(haystack).includes(n);
}

export function numbersIn(text: string): string[] {
	const found = normalizeDigits(text).match(/\d+(?:[.,]\d+)*/g) ?? [];
	return found.map((x) => x.replace(/,/g, ""));
}

const WORD = /[A-Za-z][A-Za-z0-9+#.]*/g;
const stripDots = (w: string) => w.replace(/\.+$/, "");

function vocabulary(text: string): string[] {
	const words = (text.toLowerCase().match(WORD) ?? []).map(stripDots);
	return [...new Set(words)];
}

function isKnown(word: string, vocab: string[]): boolean {
	const w = word.toLowerCase();
	return vocab.some(
		(k) =>
			k === w ||
			(k.length >= 4 && w.length >= 4 && (k.startsWith(w) || w.startsWith(k))),
	);
}

/**
 * Heuristic: Latin words that look like names/tools (capitalised, or containing
 * digits, + or #) and never appear in the CV. First word is skipped (verbs).
 */
export function unsupportedTerms(text: string, source: string): string[] {
	const vocab = vocabulary(source);
	const words = text.replace(/\[[^\]]*\]/g, " ").match(WORD) ?? [];
	const out: string[] = [];
	words.forEach((raw, i) => {
		const word = stripDots(raw);
		if (word.length < 2) return;
		const hasMark = /[0-9+#]/.test(word);
		const looksProper = /^[A-Z]/.test(word) || hasMark;
		if (!looksProper || (i === 0 && !hasMark)) return;
		if (!isKnown(word, vocab)) out.push(word);
	});
	return out;
}

export type RewriteVerdict =
	| { ok: true }
	| { ok: false; reason: "new_number" | "unsupported_term" };

export function checkAlternative(
	original: string,
	alternative: string,
	cvText: string,
): RewriteVerdict {
	const allowed = new Set(numbersIn(original));
	if (numbersIn(alternative).some((n) => !allowed.has(n))) {
		return { ok: false, reason: "new_number" };
	}
	if (unsupportedTerms(alternative, cvText).length > 0) {
		return { ok: false, reason: "unsupported_term" };
	}
	return { ok: true };
}

export type RewriteStats = {
	totalAlternatives: number;
	rejectedAlternatives: number;
	droppedRewrites: number;
};

type RewriteLike = {
	original: string;
	alternatives: string[];
	changesExplained: string[];
	needsUserMetric: boolean;
};

export function filterRewrites<T extends RewriteLike>(
	items: T[],
	cvText: string,
): { rewrites: T[]; stats: RewriteStats } {
	const stats: RewriteStats = {
		totalAlternatives: 0,
		rejectedAlternatives: 0,
		droppedRewrites: 0,
	};
	const rewrites: T[] = [];
	for (const item of items) {
		stats.totalAlternatives += item.alternatives.length;
		if (!isSubstring(item.original, cvText)) {
			stats.rejectedAlternatives += item.alternatives.length;
			stats.droppedRewrites += 1;
			continue;
		}
		const good = item.alternatives.filter(
			(alt) => checkAlternative(item.original, alt, cvText).ok,
		);
		stats.rejectedAlternatives += item.alternatives.length - good.length;
		if (good.length === 0) {
			stats.droppedRewrites += 1;
			continue;
		}
		rewrites.push({ ...item, alternatives: good });
	}
	return { rewrites, stats };
}
