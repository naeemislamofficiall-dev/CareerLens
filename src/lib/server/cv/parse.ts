import {
	type ConfidenceLevel,
	type Contact,
	type CvParseResult,
	type CvSections,
	cvParseResultSchema,
	type EducationEntry,
	type ExperienceEntry,
	type ParseQuality,
} from "../../schemas/cv.js";
import type { SectionKey } from "./aliases.js";
import {
	parseContact,
	parseEducation,
	parseExperience,
	parseSkills,
	parseSummary,
} from "./entries.js";
import { CvError } from "./errors.js";
import { extractPdfText } from "./extract.js";
import { MAX_PAGES, MAX_RAW_TEXT, PARSER_VERSION } from "./limits.js";
import { assessText } from "./quality.js";
import { redactText } from "./redact.js";
import { redactLinks } from "./redact-links.js";
import { normalizePages, type SplitCv, splitSections } from "./sections.js";

export type ParsedCv = {
	result: CvParseResult;
	/** Full normalized text. For evidence-quote checks later; never log, never send to AI. */
	rawText: string;
	/** Sensitive sections removed and PII redacted. The only text allowed to go to AI. */
	redactedText: string;
};

function contactConfidence(contact: Contact): ConfidenceLevel {
	const reachable = Boolean(contact.email || contact.phone);
	if (contact.name && reachable) return "high";
	if (contact.name || reachable) return "medium";
	return "low";
}

function skillsConfidence(found: boolean, skills: string[]): ConfidenceLevel {
	if (!found || skills.length === 0) return "low";
	return skills.length >= 2 ? "high" : "medium";
}

function experienceConfidence(
	found: boolean,
	entries: ExperienceEntry[],
): ConfidenceLevel {
	if (!found || entries.length === 0) return "low";
	return entries.some((e) => e.title && e.bullets.length > 0)
		? "high"
		: "medium";
}

function educationConfidence(
	found: boolean,
	entries: EducationEntry[],
): ConfidenceLevel {
	if (!found || entries.length === 0) return "low";
	return entries.some((e) => e.degree && e.institution) ? "high" : "medium";
}

function qualityOf(confidence: CvParseResult["confidence"]): ParseQuality {
	if (confidence.experience === "low" && confidence.skills === "low") {
		return "manual";
	}
	const required = [
		confidence.contact,
		confidence.experience,
		confidence.education,
		confidence.skills,
	];
	return required.every((level) => level !== "low") ? "good" : "partial";
}

const AI_SECTIONS: SectionKey[] = [
	"summary",
	"experience",
	"education",
	"skills",
	"certifications",
	"projects",
	"languages",
];

function buildRedactedText(split: SplitCv, fallback: string): string {
	const parts: string[] = [];
	for (const key of AI_SECTIONS) {
		const lines = split.blocks[key];
		if (lines?.some((line) => line.trim())) {
			parts.push(`${key.toUpperCase()}\n${lines.join("\n").trim()}`);
		}
	}
	return redactText(
		redactLinks(parts.length > 0 ? parts.join("\n\n") : fallback),
	);
}

export function parseCvFromPages(
	pages: string[],
	pageCount = pages.length,
): ParsedCv {
	const assessment = assessText(pages.join("\n"));
	if (assessment.kind === "legacy_font") throw new CvError("LEGACY_FONT");
	if (assessment.kind === "scanned") throw new CvError("SCANNED_PDF");

	const warnings: string[] = [];
	let rawText = normalizePages(pages);
	if (rawText.length > MAX_RAW_TEXT) {
		rawText = rawText.slice(0, MAX_RAW_TEXT);
		warnings.push("text_truncated");
	}

	const split = splitSections(rawText);
	const has = (key: SectionKey) => split.found.includes(key);

	const sections: CvSections = {
		contact: parseContact(split.header, rawText),
		summary: parseSummary(split.blocks.summary ?? []),
		experience: parseExperience(split.blocks.experience ?? []),
		education: parseEducation(split.blocks.education ?? []),
		skills: parseSkills(split.blocks.skills ?? []),
	};

	const confidence: CvParseResult["confidence"] = {
		contact: contactConfidence(sections.contact),
		summary: has("summary") && sections.summary.length >= 20 ? "high" : "low",
		experience: experienceConfidence(has("experience"), sections.experience),
		education: educationConfidence(has("education"), sections.education),
		skills: skillsConfidence(has("skills"), sections.skills),
	};

	for (const key of ["summary", "experience", "education", "skills"] as const) {
		if (confidence[key] === "low") warnings.push(`${key}_not_found`);
	}
	if (confidence.contact === "low") warnings.push("contact_not_found");

	const result = cvParseResultSchema.parse({
		parseQuality: qualityOf(confidence),
		sections,
		confidence,
		warnings,
		pageCount: Math.min(Math.max(pageCount, 1), MAX_PAGES),
		parserVersion: PARSER_VERSION,
	});

	return { result, rawText, redactedText: buildRedactedText(split, rawText) };
}

export async function parseCvPdf(bytes: Uint8Array): Promise<ParsedCv> {
	const { pages, pageCount } = await extractPdfText(bytes);
	return parseCvFromPages(pages, pageCount);
}
