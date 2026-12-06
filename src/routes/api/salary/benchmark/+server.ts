import { type RequestHandler, json } from "@sveltejs/kit";
import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { roleCodes, seniorities } from "#lib/schemas/salary.js";
import { apiFail, newRequestId } from "#lib/server/api.js";
import { db } from "#lib/server/db/index.js";
import { salaryBenchmark } from "#lib/server/db/schema.js";
import { positionInRange } from "#lib/server/salary/position.js";

const LOW_SAMPLE = 10;

const querySchema = z.object({
	role: z.enum(roleCodes),
	seniority: z.enum(seniorities),
	current: z.coerce.number().positive().max(10_000_000).optional(),
	expected: z.coerce.number().positive().max(10_000_000).optional(),
});

/** Salary range for a role + seniority. Never a verdict, never estimated. */
export const GET: RequestHandler = async ({ url }) => {
	const requestId = newRequestId();
	const param = (key: string) => {
		const v = url.searchParams.get(key);
		return v === null || v.trim() === "" ? undefined : v;
	};
	const parsed = querySchema.safeParse({
		role: param("role"),
		seniority: param("seniority"),
		current: param("current"),
		expected: param("expected"),
	});
	if (!parsed.success) {
		return apiFail("VALIDATION_ERROR", 400, requestId, "The request is not valid.");
	}
	const { role, seniority, current, expected } = parsed.data;

	try {
		const rows =
			role === "other"
				? []
				: await db
						.select()
						.from(salaryBenchmark)
						.where(
							and(
								eq(salaryBenchmark.roleCode, role),
								eq(salaryBenchmark.seniority, seniority),
								eq(salaryBenchmark.employmentType, "full_time"),
								eq(salaryBenchmark.status, "published"),
							),
						)
						.orderBy(desc(salaryBenchmark.datasetVersion), desc(salaryBenchmark.sampleSize))
						.limit(1);

		const row = rows[0];
		if (!row) {
			return json(
				{ ok: true, data: { benchmark: null } },
				{ headers: { "X-Request-Id": requestId } },
			);
		}
		return json(
			{
				ok: true,
				data: {
					benchmark: {
						roleTitle: row.roleTitle,
						seniority: row.seniority,
						location: row.location,
						min: row.min,
						median: row.median,
						max: row.max,
						sampleSize: row.sampleSize,
						sourceName: row.sourceName,
						sourceUrl: row.sourceUrl,
						collectedAt: row.collectedAt,
						methodology: row.methodology,
						confidence: row.confidence,
						isIllustrative: row.isIllustrative,
						datasetVersion: row.datasetVersion,
					},
					lowSample: row.sampleSize < LOW_SAMPLE,
					current: current === undefined ? null : positionInRange(current, row.min, row.max),
					expected: expected === undefined ? null : positionInRange(expected, row.min, row.max),
				},
			},
			{ headers: { "X-Request-Id": requestId } },
		);
	} catch (error) {
		console.error(
			JSON.stringify({
				event: "salary_benchmark_error",
				requestId,
				name: error instanceof Error ? error.name : "unknown",
			}),
		);
		return apiFail("INTERNAL", 500, requestId, "Something went wrong on our side.");
	}
};