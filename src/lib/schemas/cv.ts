import { z } from "zod";

export const CV_ERROR_CODES = [
	"FILE_TOO_LARGE",
	"NOT_PDF",
	"PARSE_FAILED",
	"LEGACY_FONT",
	"PDF_ENCRYPTED",
	"SCANNED_PDF",
	"TOO_MANY_PAGES",
] as const;
export type CvErrorCode = (typeof CV_ERROR_CODES)[number];

export const confidenceLevelSchema = z.enum(["high", "medium", "low"]);
export type ConfidenceLevel = z.infer<typeof confidenceLevelSchema>;

export const parseQualitySchema = z.enum(["good", "partial", "manual"]);
export type ParseQuality = z.infer<typeof parseQualitySchema>;

export const contactSchema = z.object({
	name: z.string().max(100).optional(),
	email: z.string().max(200).optional(),
	phone: z.string().max(40).optional(),
	location: z.string().max(200).optional(),
});
export type Contact = z.infer<typeof contactSchema>;

export const experienceEntrySchema = z.object({
	title: z.string().max(200),
	company: z.string().max(200),
	start: z.string().max(40).optional(),
	end: z.string().max(40).optional(),
	bullets: z.array(z.string().max(200)).max(80),
});
export type ExperienceEntry = z.infer<typeof experienceEntrySchema>;

export const educationEntrySchema = z.object({
	degree: z.string().max(200),
	institution: z.string().max(200),
	year: z.string().max(10).optional(),
});
export type EducationEntry = z.infer<typeof educationEntrySchema>;

export const sectionsSchema = z.object({
	contact: contactSchema,
	summary: z.string().max(2000),
	experience: z.array(experienceEntrySchema).max(40),
	education: z.array(educationEntrySchema).max(20),
	skills: z.array(z.string().max(60)).max(200),
});
export type CvSections = z.infer<typeof sectionsSchema>;

export const confidenceSchema = z.object({
	contact: confidenceLevelSchema,
	summary: confidenceLevelSchema,
	experience: confidenceLevelSchema,
	education: confidenceLevelSchema,
	skills: confidenceLevelSchema,
});

export const cvParseResultSchema = z.object({
	parseQuality: parseQualitySchema,
	sections: sectionsSchema,
	confidence: confidenceSchema,
	warnings: z.array(z.string().max(100)),
	pageCount: z.number().int().min(1).max(10),
	parserVersion: z.string().min(1).max(40),
});
export type CvParseResult = z.infer<typeof cvParseResultSchema>;
