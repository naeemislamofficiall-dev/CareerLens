export type SectionKey =
	| "summary"
	| "experience"
	| "education"
	| "skills"
	| "certifications"
	| "projects"
	| "languages"
	| "sensitive";

// Blueprint section 8 alias table (bdjobs-style headings). Extend over time.
export const SECTION_ALIASES: Record<SectionKey, readonly string[]> = {
	summary: [
		"summary",
		"profile",
		"professional summary",
		"career objective",
		"objective",
		"সারসংক্ষেপ",
		"ক্যারিয়ার উদ্দেশ্য",
		"উদ্দেশ্য",
	],
	experience: [
		"experience",
		"work experience",
		"employment history",
		"professional experience",
		"job experience",
		"employment experience",
		"employment",
		"work history",
		"অভিজ্ঞতা",
		"কর্ম অভিজ্ঞতা",
	],
	education: [
		"education",
		"academic qualification",
		"educational background",
		"educational qualification",
		"educational qualifications",
		"academic qualifications",
		"academic background",
		"শিক্ষা",
		"শিক্ষাগত যোগ্যতা",
	],
	skills: [
		"skills",
		"technical skills",
		"key skills",
		"computer skills",
		"special qualification",
		"soft skills",
		"interpersonal skills",
		"interpersonal & soft skills",
		"it skills",
		"core competencies",
		"দক্ষতা",
		"বিশেষ যোগ্যতা",
	],
	certifications: [
		"training summary",
		"certifications",
		"courses",
		"training",
		"প্রশিক্ষণ",
		"সনদ",
	],
	projects: ["projects", "প্রকল্প"],
	languages: ["languages", "language proficiency", "language skills", "ভাষা"],
	sensitive: [
		"personal details",
		"father's name",
		"mother's name",
		"date of birth",
		"nid",
		"religion",
		"marital status",
		"nationality",
		"references",
		"declaration",
		"statement",
		"personal information",
		"ব্যক্তিগত তথ্য",
		"পিতার নাম",
		"মাতার নাম",
		"জন্মতারিখ",
		"ধর্ম",
		"বৈবাহিক অবস্থা",
		"প্রত্যয়ন",
	],
};

const DECORATION = /^[\s\-–—_=*#|•·:>]+|[\s\-–—_=*#|•·:]+$/gu;
const MAX_HEADING_LENGTH = 40;

export function normalizeHeadingText(line: string): string {
	return line
		.normalize("NFC")
		.replace(/[’‘`]/g, "'")
		.replace(DECORATION, "")
		.replace(/\s+/g, " ")
		.toLowerCase();
}

const ALIAS_TO_KEY = new Map<string, SectionKey>();
for (const [key, aliases] of Object.entries(SECTION_ALIASES) as [
	SectionKey,
	readonly string[],
][]) {
	for (const alias of aliases) {
		ALIAS_TO_KEY.set(normalizeHeadingText(alias), key);
	}
}

export type HeadingMatch = { key: SectionKey; rest: string };

/** A heading alone on its line, or "Skills: React, TS" with inline content. */
export function matchHeading(line: string): HeadingMatch | null {
	const trimmed = line.trim();
	if (!trimmed) return null;

	const whole = ALIAS_TO_KEY.get(normalizeHeadingText(trimmed));
	if (whole && trimmed.length <= MAX_HEADING_LENGTH) {
		return { key: whole, rest: "" };
	}

	const inline = /^([^:]{2,40}?)\s*:\s*(.+)$/u.exec(trimmed);
	if (inline) {
		const key = ALIAS_TO_KEY.get(normalizeHeadingText(inline[1] ?? ""));
		if (key) return { key, rest: (inline[2] ?? "").trim() };
	}
	return null;
}
