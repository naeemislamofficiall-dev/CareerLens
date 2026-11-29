import type {
	Contact,
	EducationEntry,
	ExperienceEntry,
} from "../../schemas/cv.js";
import { normalizeHeadingText } from "./aliases.js";
import { clip, toAsciiDigits } from "./text-utils.js";

const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const PHONE_RE = /(?<!\d)\+?\d[\d\s().-]{8,16}\d(?!\d)/g;
const TITLE_LINES = new Set([
	"curriculum vitae",
	"resume",
	"cv",
	"bio-data",
	"biodata",
	"জীবনবৃত্তান্ত",
	"বায়োডাটা",
]);

export function findPhone(line: string): string | undefined {
	const mapped = toAsciiDigits(line);
	for (const match of mapped.matchAll(PHONE_RE)) {
		const digits = match[0].replace(/\D/g, "");
		if (digits.length >= 10 && digits.length <= 15) {
			const start = match.index ?? 0;
			return line.slice(start, start + match[0].length).trim();
		}
	}
	return undefined;
}

function findPhoneInLines(lines: string[]): string | undefined {
	for (const line of lines) {
		const phone = findPhone(line);
		if (phone) return phone;
	}
	return undefined;
}

function guessName(lines: string[]): string | undefined {
	for (const raw of lines.slice(0, 8)) {
		const line = raw.trim();
		if (!line) continue;
		if (TITLE_LINES.has(normalizeHeadingText(line))) continue;
		if (
			line.includes("@") ||
			/https?:\/\/|www\./i.test(line) ||
			/\d/.test(toAsciiDigits(line)) ||
			findPhone(line)
		) {
			continue;
		}
		if (line.length > 60 || line.split(/\s+/).length > 6) continue;
		return line;
	}
	return undefined;
}

/** Only what is explicitly written. Location is not guessed. */
export function parseContact(header: string[], fullText: string): Contact {
	const headerText = header.join("\n");
	const email = EMAIL_RE.exec(headerText)?.[0] ?? EMAIL_RE.exec(fullText)?.[0];
	const phone =
		findPhoneInLines(header) ?? findPhoneInLines(fullText.split("\n"));
	const name = guessName(header);

	const contact: Contact = {};
	if (name) contact.name = clip(name, 100);
	if (email) contact.email = clip(email, 200);
	if (phone) contact.phone = clip(phone, 40);
	return contact;
}

export function parseSummary(lines: string[]): string {
	return clip(lines.join(" ").replace(/\s+/g, " ").trim(), 2000);
}

const BULLET_PREFIX = /^[\s•·▪●◦■□*>\-–—]+/u;

export function parseSkills(lines: string[]): string[] {
	const seen = new Set<string>();
	const skills: string[] = [];
	for (const line of lines) {
		let text = line.replace(BULLET_PREFIX, "").trim();
		if (!text) continue;
		const colon = text.indexOf(":");
		if (colon > 0 && colon <= 30) text = text.slice(colon + 1);
		for (const part of text.split(/[,;|•·●▪◦]/u)) {
			const skill = part.replace(/^[\s\-–—]+|[\s.]+$/gu, "").trim();
			const key = skill.toLowerCase();
			if (
				skill.length === 0 ||
				skill.length > 60 ||
				/^\d+$/.test(skill) ||
				seen.has(key)
			) {
				continue;
			}
			seen.add(key);
			skills.push(skill);
			if (skills.length >= 200) return skills;
		}
	}
	return skills;
}

// ---- Experience -----------------------------------------------------------

const BULLET_RE = /^\s*(?:[•·▪●◦■□▶➢✓✔]\s*|[*>–—-]\s+)/u;
const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?";
const DATE = `(?:${MONTH}\\s+\\d{4}|\\d{1,2}[/.-]\\d{4}|\\d{4})`;
const PRESENT = "(?:present|current|now|ongoing|till date|to date|চলমান|বর্তমান)";
const RANGE_RE = new RegExp(
	`(${DATE})\\s*(?:-|–|—|to|থেকে)\\s*(${DATE}|${PRESENT})`,
	"iu",
);

type Range = { start: string; end: string; rest: string };

function findRange(line: string): Range | undefined {
	const mapped = toAsciiDigits(line);
	const match = RANGE_RE.exec(mapped);
	if (!match) return undefined;
	const from = match.index;
	const to = from + match[0].length;
	const startText = match[1] ?? "";
	const endText = match[2] ?? "";
	const rest = `${line.slice(0, from)} ${line.slice(to)}`
		.replace(/\s+/g, " ")
		.replace(/^[\s|,;\-–—]+|[\s|,;\-–—]+$/gu, "")
		.trim();
	return {
		start: line.slice(from, from + startText.length),
		end: line.slice(to - endText.length, to),
		rest,
	};
}

type ExperienceDraft = {
	header: string[];
	bullets: string[];
	start?: string;
	end?: string;
	hasRange: boolean;
};

function attach(draft: ExperienceDraft, line: string, range?: Range): void {
	if (range) {
		draft.start = range.start;
		draft.end = range.end;
		draft.hasRange = true;
	}
	const text = range ? range.rest : line;
	if (!text) return;
	if (draft.header.length >= 3) draft.bullets.push(text);
	else draft.header.push(text);
}

function toExperienceEntry(
	draft: ExperienceDraft,
): ExperienceEntry | undefined {
	if (draft.header.length === 0 && draft.bullets.length === 0) return undefined;
	const [first = "", second = ""] = draft.header;
	let title = first;
	let company = second;
	if (!second) {
		const parts = first.split(/\s+\|\s+|\s+@\s+|\s+at\s+/iu);
		if (parts.length >= 2) {
			title = parts[0] ?? first;
			company = parts.slice(1).join(" ").trim();
		}
	}
	const entry: ExperienceEntry = {
		title: clip(title, 200),
		company: clip(company, 200),
		bullets: draft.bullets.slice(0, 80).map((b) => clip(b, 200)),
	};
	if (draft.start) entry.start = clip(draft.start, 40);
	if (draft.end) entry.end = clip(draft.end, 40);
	return entry;
}

/**
 * Conservative parse: dates only when explicitly written, no guessing.
 * Title/company order is assumed (first line = title); the review step lets the user fix it.
 */
export function parseExperience(lines: string[]): ExperienceEntry[] {
	const drafts: ExperienceDraft[] = [];
	const newDraft = (): ExperienceDraft => {
		const draft: ExperienceDraft = { header: [], bullets: [], hasRange: false };
		drafts.push(draft);
		return draft;
	};

	let current: ExperienceDraft | undefined;
	let gap = false;

	for (const raw of lines) {
		const line = raw.trim();
		if (!line) {
			gap = true;
			continue;
		}

		if (BULLET_RE.test(line)) {
			current ??= newDraft();
			current.bullets.push(line.replace(BULLET_RE, "").trim());
			gap = false;
			continue;
		}

		const range = findRange(line);
		if (!current) {
			current = newDraft();
		} else if (current.bullets.length > 0) {
			if (gap || range) {
				current = newDraft();
			} else {
				const last = current.bullets.pop() ?? "";
				current.bullets.push(`${last} ${line}`);
				gap = false;
				continue;
			}
		} else if (
			(range && current.hasRange) ||
			(gap && current.header.length >= 2)
		) {
			current = newDraft();
		}
		attach(current, line, range);
		gap = false;
	}

	return drafts
		.map(toExperienceEntry)
		.filter((entry): entry is ExperienceEntry => entry !== undefined)
		.slice(0, 40);
}

// ---- Education ------------------------------------------------------------

const DEGREE_RE =
	/\b(?:b\.?\s?sc|m\.?\s?sc|b\.?\s?a|m\.?\s?a|bba|mba|b\.?\s?tech|m\.?\s?tech|bachelor|master|ph\.?d|diploma|hsc|ssc|h\.s\.c|s\.s\.c|honou?rs|certificate)\b|স্নাতকোত্তর|স্নাতক|এইচএসসি|এসএসসি|ডিপ্লোমা/iu;
const INSTITUTION_RE =
	/(?:university|college|school|institute|polytechnic|academy|বিশ্ববিদ্যালয়|কলেজ|স্কুল|ইনস্টিটিউট|পলিটেকনিক|একাডেমি)/iu;
const YEAR_RE = /\b(?:19|20)\d{2}\b/g;

function toEducationEntry(lines: string[]): EducationEntry | undefined {
	if (lines.length === 0) return undefined;
	const degreeLine = lines.find((l) => DEGREE_RE.test(l)) ?? lines[0] ?? "";
	const institution =
		lines.find((l) => l !== degreeLine && INSTITUTION_RE.test(l)) ??
		lines.find((l) => l !== degreeLine && !/\d/.test(toAsciiDigits(l))) ??
		"";
	const years = new Set(toAsciiDigits(lines.join(" ")).match(YEAR_RE) ?? []);

	const entry: EducationEntry = {
		degree: clip(degreeLine, 200),
		institution: clip(institution, 200),
	};
	// Only when exactly one year is written; a range is not turned into a guess.
	const [onlyYear] = years.size === 1 ? [...years] : [];
	if (onlyYear) entry.year = onlyYear;
	return entry;
}

export function parseEducation(lines: string[]): EducationEntry[] {
	const groups: string[][] = [];
	let current: string[] | undefined;
	let gap = false;

	for (const raw of lines) {
		const line = raw.trim();
		if (!line) {
			gap = true;
			continue;
		}
		const isDegree = DEGREE_RE.test(line);
		const currentHasDegree = current?.some((l) => DEGREE_RE.test(l)) ?? false;
		if (!current || gap || (isDegree && currentHasDegree)) {
			current = [];
			groups.push(current);
		}
		current.push(line);
		gap = false;
	}

	return groups
		.map(toEducationEntry)
		.filter((entry): entry is EducationEntry => entry !== undefined)
		.slice(0, 20);
}
