import { z } from "zod";

export const roleCodes = [
	"software-engineering",
	"data-ai",
	"qa-testing",
	"design-ux",
	"product-project",
	"marketing-digital",
	"sales-business-dev",
	"accounts-finance",
	"hr-admin",
	"customer-support",
	"banking-financial-services",
	"operations-supply-chain",
	"merchandising-garments",
	"education-training",
	"other",
] as const;

export const seniorities = ["entry", "mid", "senior", "lead"] as const;

export const salaryRecordSchema = z
	.object({
		roleCode: z.enum(roleCodes),
		roleTitle: z.string().min(1).max(100),
		seniority: z.enum(seniorities),
		location: z.string().min(1).max(60),
		employmentType: z.enum(["full_time", "contract"]),
		currency: z.literal("BDT"),
		period: z.literal("month"),
		min: z.number().positive(),
		median: z.number().positive(),
		max: z.number().positive(),
		sampleSize: z.number().int().min(1),
		sourceName: z.string().min(1).max(200),
		sourceUrl: z.string().url().optional(),
		collectedAt: z.string().min(4).max(40),
		methodology: z.string().min(1).max(500),
		confidence: z.enum(["high", "medium", "low"]),
		isIllustrative: z.boolean(),
		datasetVersion: z.string().min(1).max(40),
	})
	.refine((r) => r.min <= r.median && r.median <= r.max, {
		message: "min <= median <= max required",
	});

export type SalaryRecord = z.infer<typeof salaryRecordSchema>;
