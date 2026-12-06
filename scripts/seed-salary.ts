import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import { salaryBenchmark } from "../src/lib/server/db/schema.js";
import { parseSeed } from "../src/lib/server/salary/csv.js";

// bun run db:seed-salary              -> rows saved as "draft" (not shown to users)
// bun run db:seed-salary -- --publish -> rows saved as "published"
const FILE = "data/salary/seed.csv";

async function main() {
	const url = process.env.DATABASE_URL;
	if (!url) {
		console.error("DATABASE_URL is not set.");
		process.exit(1);
	}
	const status = process.argv.includes("--publish") ? "published" : "draft";
	const { records, errors } = parseSeed(readFileSync(FILE, "utf8"));

	if (errors.length > 0) {
		for (const message of errors) console.error(message);
		console.error(`Nothing was saved. Fix ${errors.length} row(s) in ${FILE}.`);
		process.exit(1);
	}
	if (records.length === 0) {
		console.log(`No rows in ${FILE}. Nothing to save.`);
		return;
	}

	const db = drizzle(neon(url));
	await db
		.insert(salaryBenchmark)
		.values(
			records.map((r) => ({
				roleCode: r.roleCode,
				roleTitle: r.roleTitle,
				seniority: r.seniority,
				location: r.location,
				employmentType: r.employmentType,
				min: r.min,
				median: r.median,
				max: r.max,
				sampleSize: r.sampleSize,
				sourceName: r.sourceName,
				sourceUrl: r.sourceUrl ?? null,
				collectedAt: r.collectedAt,
				methodology: r.methodology,
				confidence: r.confidence,
				isIllustrative: r.isIllustrative,
				datasetVersion: r.datasetVersion,
				status,
			})),
		)
		.onConflictDoUpdate({
			target: [
				salaryBenchmark.roleCode,
				salaryBenchmark.seniority,
				salaryBenchmark.location,
				salaryBenchmark.employmentType,
				salaryBenchmark.datasetVersion,
			],
			set: {
				roleTitle: sql`excluded.role_title`,
				min: sql`excluded.min`,
				median: sql`excluded.median`,
				max: sql`excluded.max`,
				sampleSize: sql`excluded.sample_size`,
				sourceName: sql`excluded.source_name`,
				sourceUrl: sql`excluded.source_url`,
				collectedAt: sql`excluded.collected_at`,
				methodology: sql`excluded.methodology`,
				confidence: sql`excluded.confidence`,
				isIllustrative: sql`excluded.is_illustrative`,
				status: sql`excluded.status`,
			},
		});
	console.log(`Saved ${records.length} row(s) as "${status}".`);
}

main().catch((error) => {
	console.error(error instanceof Error ? error.message : error);
	process.exit(1);
});
