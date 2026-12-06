import { z } from "zod";

export const roleCategories = [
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

export const analyzeSchema = z.object({
	requirements: z
		.array(
			z.object({
				term: z.string().min(1).max(80),
				type: z.enum([
					"skill",
					"tool",
					"responsibility",
					"education",
					"experience",
					"domain",
				]),
				priority: z.enum(["required", "preferred", "contextual"]),
				jdEvidence: z.string().min(1).max(300),
			}),
		)
		.max(40),
	role: z.object({
		category: z.enum(roleCategories),
		seniority: z.enum(["entry", "mid", "senior", "lead"]),
		confidence: z.number().min(0).max(1),
	}),
});

export const rewriteSchema = z.object({
	rewrites: z
		.array(
			z.object({
				original: z.string().min(5).max(400),
				alternatives: z.array(z.string().min(5).max(400)).min(2).max(3),
				changesExplained: z.array(z.string().max(200)).max(5),
				needsUserMetric: z.boolean(),
			}),
		)
		.max(5),
});

export const summarySchema = z.object({
	en: z.string().min(20).max(1000),
	bn: z.string().min(20).max(1000),
});

export type AnalyzeOut = z.infer<typeof analyzeSchema>;
export type RewriteOut = z.infer<typeof rewriteSchema>;
export type SummaryOut = z.infer<typeof summarySchema>;
