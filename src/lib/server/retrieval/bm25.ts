import { terms } from "./text.js";

export type Chunk = { id: string; text: string };
/** score is only for ordering. It is not a percentage and is not shown to users. */
export type Hit = { chunk: Chunk; score: number; shared: string[] };
export type Index = {
	chunks: Chunk[];
	tf: Map<string, number>[];
	lengths: number[];
	df: Map<string, number>;
	avgLength: number;
};

const K1 = 1.2;
const B = 0.75;

export function buildIndex(chunks: Chunk[]): Index {
	const tf: Map<string, number>[] = [];
	const lengths: number[] = [];
	const df = new Map<string, number>();
	for (const chunk of chunks) {
		const counts = new Map<string, number>();
		const list = terms(chunk.text);
		for (const term of list) counts.set(term, (counts.get(term) ?? 0) + 1);
		for (const term of counts.keys()) df.set(term, (df.get(term) ?? 0) + 1);
		tf.push(counts);
		lengths.push(list.length);
	}
	const total = lengths.reduce((sum, n) => sum + n, 0);
	return {
		chunks,
		tf,
		lengths,
		df,
		avgLength: chunks.length === 0 ? 0 : total / chunks.length,
	};
}

/** Top k chunks for a query, best first. Chunks that share no term are never returned. */
export function search(index: Index, query: string, k: number): Hit[] {
	const queryTerms = [...new Set(terms(query))];
	const n = index.chunks.length;
	if (n === 0 || queryTerms.length === 0) return [];

	const hits: Hit[] = [];
	for (const [i, chunk] of index.chunks.entries()) {
		const counts = index.tf[i];
		if (!counts) continue;
		const length = index.lengths[i] ?? 0;
		const norm =
			index.avgLength === 0 ? 1 : 1 - B + (B * length) / index.avgLength;
		let score = 0;
		const shared: string[] = [];
		for (const term of queryTerms) {
			const f = counts.get(term);
			if (!f) continue;
			const d = index.df.get(term) ?? 0;
			const idf = Math.log(1 + (n - d + 0.5) / (d + 0.5));
			score += idf * ((f * (K1 + 1)) / (f + K1 * norm));
			shared.push(term);
		}
		if (shared.length > 0) hits.push({ chunk, score, shared });
	}
	return hits
		.sort((a, b) => b.score - a.score || a.chunk.id.localeCompare(b.chunk.id))
		.slice(0, k);
}
