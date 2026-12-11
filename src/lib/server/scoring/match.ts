import { SKILLS, type Skill } from "./taxonomy.js";

export const SCORE_VERSION = "score-v1";
const MAX_SNIPPET = 160;
const STRONG_CONTEXT =
	/\b(required|requirements?|must|mandatory|essential|minimum|proficien\w*)\b|\u0986\u09AC\u09B6\u09CD\u09AF\u0995|\u0985\u09AC\u09B6\u09CD\u09AF\u0987|\u09AA\u09CD\u09B0\u09AF\u09BC\u09CB\u099C\u09A8/iu;

const escapeRegex = (value: string) =>
	value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Not preceded/followed by letter, digit, + or #, so "java" never matches "javascript".
// Not preceded/followed by letter, digit, + or #, so "java" never matches "javascript".
const boundary = (body: string, flags: string) =>
	new RegExp(`(?<![\\p{L}\\p{N}+#])(?:${body})(?![\\p{L}\\p{N}+#])`, flags);

const MATCHERS = SKILLS.map((skill) => {
	const exact = skill.exact ?? [];
	const exactLower = new Set(exact.map((e) => e.toLowerCase()));
	// An alias that only counts when written exactly (e.g. "Go") must not also match in lowercase.
	const loose = skill.aliases.filter((a) => !exactLower.has(a.toLowerCase()));
	return {
		skill,
		regexes: [
			...(loose.length > 0
				? [boundary(loose.map(escapeRegex).join("|"), "iu")]
				: []),
			...(exact.length > 0
				? [boundary(exact.map(escapeRegex).join("|"), "u")]
				: []),
		],
	};
});

export type Hit = { skill: Skill; quote: string };

/** Quote is always a slice of the original text, so it is a real substring. */
export function snippetAround(text: string, index: number): string {
	const start = text.lastIndexOf("\n", index) + 1;
	const nextBreak = text.indexOf("\n", index);
	const end = nextBreak === -1 ? text.length : nextBreak;
	const line = text.slice(start, end).trim();
	if (line.length <= MAX_SNIPPET) return line;

	const from = Math.max(start, index - 60);
	const to = Math.min(end, index + 100);
	let s = from;
	if (s > start) {
		const space = text.indexOf(" ", s);
		if (space !== -1 && space < index) s = space + 1;
	}
	let e = to;
	if (e < end) {
		const space = text.lastIndexOf(" ", e);
		if (space > index) e = space;
	}
	return text.slice(s, e).trim();
}

export function findSkills(text: string): Hit[] {
	const hits: Hit[] = [];
	for (const { skill, regexes } of MATCHERS) {
		let first: RegExpExecArray | null = null;
		for (const regex of regexes) {
			const match = regex.exec(text);
			if (match && (first === null || match.index < first.index)) first = match;
		}
		if (first) hits.push({ skill, quote: snippetAround(text, first.index) });
	}
	return hits;
}

export function verifyQuote(source: string, quote: string): boolean {
	return quote.length > 0 && source.includes(quote);
}

export type MatchedSkill = {
	skillId: string;
	label: string;
	weight: number;
	cvEvidence: string;
	jdEvidence: string;
};
export type MissingSkill = { skillId: string; label: string; weight: number };

export type ScoreResult = {
	version: typeof SCORE_VERSION;
	/** Match with this job post only. Not a hiring prediction. */
	score: number | null;
	matched: MatchedSkill[];
	missing: MissingSkill[];
	note: "ok" | "no_known_skills_in_jd";
};

export function scoreMatch(cvText: string, jdText: string): ScoreResult {
	const jdHits = findSkills(jdText);
	if (jdHits.length === 0) {
		return {
			version: SCORE_VERSION,
			score: null,
			matched: [],
			missing: [],
			note: "no_known_skills_in_jd",
		};
	}

	const cvBySkill = new Map(findSkills(cvText).map((h) => [h.skill.id, h]));
	const matched: MatchedSkill[] = [];
	const missing: MissingSkill[] = [];
	let total = 0;
	let earned = 0;

	for (const jd of jdHits) {
		const weight = STRONG_CONTEXT.test(jd.quote) ? 2 : 1;
		total += weight;
		const cv = cvBySkill.get(jd.skill.id);
		if (cv && verifyQuote(cvText, cv.quote) && verifyQuote(jdText, jd.quote)) {
			earned += weight;
			matched.push({
				skillId: jd.skill.id,
				label: jd.skill.label,
				weight,
				cvEvidence: cv.quote,
				jdEvidence: jd.quote,
			});
		} else {
			// "Not found in CV text", never "you don't know it".
			missing.push({ skillId: jd.skill.id, label: jd.skill.label, weight });
		}
	}

	return {
		version: SCORE_VERSION,
		score: Math.round((earned / total) * 100),
		matched,
		missing,
		note: "ok",
	};
}
