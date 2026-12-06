import { and, desc, eq, lt } from "drizzle-orm";
import { db } from "./db/index.js";
import { analysis } from "./db/schema.js";

export type AnalysisItem = {
	id: string;
	title: string;
	score: number | null;
	status: string;
	createdAt: string;
};

export async function listAnalyses(
	ownerId: string,
	limit: number,
	cursor: Date | null,
) {
	const where = cursor
		? and(eq(analysis.ownerId, ownerId), lt(analysis.createdAt, cursor))
		: eq(analysis.ownerId, ownerId);
	const rows = await db
		.select({
			id: analysis.id,
			title: analysis.title,
			score: analysis.score,
			status: analysis.status,
			createdAt: analysis.createdAt,
		})
		.from(analysis)
		.where(where)
		.orderBy(desc(analysis.createdAt))
		.limit(limit + 1);
	const page = rows.slice(0, limit);
	const items: AnalysisItem[] = page.map((r) => ({
		...r,
		createdAt: r.createdAt.toISOString(),
	}));
	const last = page[page.length - 1];
	return {
		items,
		next: rows.length > limit && last ? last.createdAt.toISOString() : null,
	};
}
