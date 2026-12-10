import { scoreMatch } from "./match.js";

export const DIMENSIONS_VERSION = "score-dim-v1";

export type DimensionKey =
	| "required_skills"
	| "experience"
	| "tools"
	| "seniority"
	| "education";

export type Dimension = {
	key: DimensionKey;
	weight: number;
	/** 0-100, or null when this dimension could not be evaluated. */
	score: number | null;
	evaluated: boolean;
	note: string;
};

export type DimensionResult = {
	version: typeof DIMENSIONS_VERSION;
	score: number | null;
	/** Share of the total weight that could be evaluated (0-1). */
	coverage: number;
	dimensions: Dimension[];
};

export type DimensionInput = {
	cvText: string;
	jdText: string;
	/** Text of the CV experience section only. Without it, seniority is not evaluated. */
	cvExperienceText?: string;
	/** Text of the CV education section only. Without it, education is not evaluated. */
	cvEducationText?: string;
	/** 0-100 scores already checked in code (e.g. AI call A after evidence verification). */
	verified?: { experience?: number; tools?: number };
	notes?: { experience?: string; tools?: string };
	now?: Date;
};

const WEIGHTS: Record<DimensionKey, number> = {
	required_skills: 0.4,
	experience: 0.25,
	tools: 0.15,
	seniority: 0.1,
	education: 0.1,
};

const MONTH =
	"(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?\\s+)?";
const DATE_RANGE = new RegExp(
	`\\b((?:19|20)\\d{2})\\s*(?:-|\u2013|\u2014|to)\\s*${MONTH}((?:19|20)\\d{2}|present|current|now|ongoing)\\b`,
	"gi",
);
const YEARS =
	/(\d{1,2})\s*(?:\+|(?:-|\u2013|to)\s*\d{1,2})?\s*(?:years?|yrs?)\b/gi;

const LEVELS = [
	{ level: 1, re: /\bdiploma\b/i },
	{
		level: 2,
		re: /\b(?:bachelor(?:'s|s)?|b\.?\s?sc|bba|b\.?\s?tech|b\.?\s?eng)\b/i,
	},
	{
		level: 3,
		re: /\b(?:master(?:'s|s)?\s+(?:degree|of)|m\.?\s?sc|mba|m\.?\s?tech)\b/i,
	},
	{ level: 4, re: /\b(?:ph\.?\s?d|doctorate)\b/i },
];

const evaluated = (
	key: DimensionKey,
	score: number,
	note: string,
): Dimension => ({
	key,
	weight: WEIGHTS[key],
	score,
	evaluated: true,
	note,
});

const skipped = (key: DimensionKey, note: string): Dimension => ({
	key,
	weight: WEIGHTS[key],
	score: null,
	evaluated: false,
	note,
});

function cleanScore(value: number | undefined): number | null {
	if (value === undefined || !Number.isFinite(value)) return null;
	return Math.round(Math.min(100, Math.max(0, value)));
}

/** Highest required years in lines that talk about experience. Null if none. */
function requiredYears(jdText: string): number | null {
	let max: number | null = null;
	for (const line of jdText.split(/\r?\n/)) {
		if (!/experience/i.test(line)) continue;
		for (const match of line.matchAll(YEARS)) {
			const n = Number(match[1]);
			if (n > 0 && n <= 30 && (max === null || n > max)) max = n;
		}
	}
	return max;
}

/** Years covered by dated ranges (overlaps merged, year granularity). Null if no dates. */
function yearsOfExperience(text: string, nowYear: number): number | null {
	const spans: Array<[number, number]> = [];
	for (const match of text.matchAll(DATE_RANGE)) {
		const [, startRaw = "", endRaw = ""] = match;
		const start = Number(startRaw);
		const end = /^\d/.test(endRaw) ? Number(endRaw) : nowYear;
		if (end >= start && start <= nowYear)
			spans.push([start, Math.min(end, nowYear)]);
	}
	if (spans.length === 0) return null;

	spans.sort((a, b) => a[0] - b[0]);
	let total = 0;
	let current: [number, number] | null = null;
	for (const span of spans) {
		if (current === null) {
			current = [span[0], span[1]];
		} else if (span[0] <= current[1]) {
			current[1] = Math.max(current[1], span[1]);
		} else {
			total += current[1] - current[0];
			current = [span[0], span[1]];
		}
	}
	if (current !== null) total += current[1] - current[0];
	return total;
}

function levelsIn(text: string): number[] {
	return LEVELS.filter((l) => l.re.test(text)).map((l) => l.level);
}

function seniorityDimension(
	jdText: string,
	cvExperienceText: string | undefined,
	nowYear: number,
): Dimension {
	const need = requiredYears(jdText);
	if (need === null) return skipped("seniority", "jd_has_no_years");
	if (cvExperienceText === undefined)
		return skipped("seniority", "no_experience_section");
	const have = yearsOfExperience(cvExperienceText, nowYear);
	if (have === null) return skipped("seniority", "no_dates_in_cv");
	return evaluated(
		"seniority",
		Math.round(Math.min(1, have / need) * 100),
		`cv_${have}y_vs_jd_${need}y`,
	);
}

function educationDimension(
	jdText: string,
	cvEducationText: string | undefined,
): Dimension {
	const jdLevels = levelsIn(jdText);
	if (jdLevels.length === 0) return skipped("education", "jd_has_no_degree");
	if (cvEducationText === undefined)
		return skipped("education", "no_education_section");
	const cvLevels = levelsIn(cvEducationText);
	if (cvLevels.length === 0)
		return skipped("education", "no_degree_found_in_cv");
	const need = Math.min(...jdLevels);
	const have = Math.max(...cvLevels);
	return evaluated(
		"education",
		have >= need ? 100 : 0,
		`cv_level_${have}_vs_jd_${need}`,
	);
}

export function scoreDimensions(input: DimensionInput): DimensionResult {
	const nowYear = (input.now ?? new Date()).getUTCFullYear();

	const skills = scoreMatch(input.cvText, input.jdText);
	const skillsDim =
		skills.score === null
			? skipped("required_skills", skills.note)
			: evaluated(
					"required_skills",
					skills.score,
					`${skills.matched.length}_of_${skills.matched.length + skills.missing.length}_found`,
				);

	const experience = cleanScore(input.verified?.experience);
	const tools = cleanScore(input.verified?.tools);

	const dimensions: Dimension[] = [
		skillsDim,
		experience === null
			? skipped(
					"experience",
					input.notes?.experience ?? "needs_verified_ai_extraction",
				)
			: evaluated(
					"experience",
					experience,
					input.notes?.experience ?? "verified",
				),
		tools === null
			? skipped("tools", input.notes?.tools ?? "needs_verified_ai_extraction")
			: evaluated("tools", tools, input.notes?.tools ?? "verified"),
		seniorityDimension(input.jdText, input.cvExperienceText, nowYear),
		educationDimension(input.jdText, input.cvEducationText),
	];

	const done = dimensions.filter((d) => d.evaluated && d.score !== null);
	const totalWeight = done.reduce((sum, d) => sum + d.weight, 0);
	const score =
		totalWeight === 0
			? null
			: Math.round(
					done.reduce((sum, d) => sum + (d.score ?? 0) * d.weight, 0) /
						totalWeight,
				);

	return {
		version: DIMENSIONS_VERSION,
		score,
		coverage: Number(totalWeight.toFixed(2)),
		dimensions,
	};
}
