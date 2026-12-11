// Checks skill matching against human labels. No AI, no network.
//   bun run eval:golden -- fixtures/private/golden.json
// The file is a JSON array of cases:
//   { "id": "g01", "persona": "fresh-graduate", "cvText": "...", "jdText": "...",
//     "requiredSkills": ["react", "typescript"], "cvHas": ["react"], "match": 4 }
// requiredSkills and cvHas use taxonomy ids (src/lib/server/scoring/taxonomy.ts).
// match is the human rating, 1 to 5. Keep this file in fixtures/private (it is in .gitignore).
import { readFileSync } from "node:fs";
import { z } from "zod";
import { scoreMatch } from "../src/lib/server/scoring/match.js";

const caseSchema = z.object({
	id: z.string(),
	persona: z.string().default("unknown"),
	cvText: z.string(),
	jdText: z.string(),
	requiredSkills: z.array(z.string()),
	cvHas: z.array(z.string()),
	match: z.number().min(1).max(5),
});

function ranks(values: number[]): number[] {
	const order = values
		.map((value, index) => ({ value, index }))
		.sort((a, b) => a.value - b.value);
	const out = new Array<number>(values.length).fill(0);
	let start = 0;
	while (start < order.length) {
		let end = start;
		while (
			end + 1 < order.length &&
			order[end + 1]?.value === order[start]?.value
		)
			end += 1;
		const rank = (start + end) / 2 + 1;
		for (let k = start; k <= end; k++) {
			const item = order[k];
			if (item) out[item.index] = rank;
		}
		start = end + 1;
	}
	return out;
}

function pearson(a: number[], b: number[]): number | null {
	const n = a.length;
	if (n < 2) return null;
	const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / n;
	const ma = mean(a);
	const mb = mean(b);
	let num = 0;
	let da = 0;
	let db = 0;
	for (let i = 0; i < n; i++) {
		const x = (a[i] ?? 0) - ma;
		const y = (b[i] ?? 0) - mb;
		num += x * y;
		da += x * x;
		db += y * y;
	}
	return da === 0 || db === 0 ? null : num / Math.sqrt(da * db);
}

function main(): number {
	const path = process.argv[2];
	if (!path) {
		console.error("Usage: bun run eval:golden -- path/to/golden.json");
		return 1;
	}
	const parsed = z
		.array(caseSchema)
		.safeParse(JSON.parse(readFileSync(path, "utf8")));
	if (!parsed.success) {
		console.error(
			"The file does not match the format:",
			parsed.error.issues.slice(0, 3),
		);
		return 1;
	}
	const cases = parsed.data;

	let predicted = 0;
	let gold = 0;
	let hit = 0;
	let presenceRight = 0;
	let presenceTotal = 0;
	const scores: number[] = [];
	const ratings: number[] = [];
	let noScore = 0;
	const personas = new Map<string, number>();

	for (const c of cases) {
		personas.set(c.persona, (personas.get(c.persona) ?? 0) + 1);
		const r = scoreMatch(c.cvText, c.jdText);
		const required = new Set(
			[...r.matched, ...r.missing]
				.filter((s) => s.weight > 1)
				.map((s) => s.skillId),
		);
		const goldSet = new Set(c.requiredSkills);
		predicted += required.size;
		gold += goldSet.size;
		for (const id of required) if (goldSet.has(id)) hit += 1;

		const found = new Set(r.matched.map((m) => m.skillId));
		const has = new Set(c.cvHas);
		for (const id of goldSet) {
			presenceTotal += 1;
			if (found.has(id) === has.has(id)) presenceRight += 1;
		}

		if (r.score === null) {
			noScore += 1;
		} else {
			scores.push(r.score);
			ratings.push(c.match);
		}
	}

	const precision = predicted === 0 ? 0 : (hit / predicted) * 100;
	const recall = gold === 0 ? 0 : (hit / gold) * 100;
	const presence =
		presenceTotal === 0 ? 0 : (presenceRight / presenceTotal) * 100;
	const rho =
		scores.length >= 10 ? pearson(ranks(scores), ranks(ratings)) : null;

	console.log(
		`Cases: ${cases.length}  (${[...personas].map(([p, n]) => `${p}=${n}`).join(", ")})`,
	);
	console.log(
		`Required skills precision: ${precision.toFixed(0)}%   target >= 85%`,
	);
	console.log(
		`Required skills recall:    ${recall.toFixed(0)}%   target >= 85%`,
	);
	console.log(`CV presence correct:       ${presence.toFixed(0)}%`);
	console.log(
		rho === null
			? `Score vs human rating: needs at least 10 scored cases (have ${scores.length}).`
			: `Score vs human rating (Spearman): ${rho.toFixed(2)}   target >= 0.70`,
	);
	if (noScore > 0)
		console.log(
			`${noScore} case(s) had no known skill in the job post, so no score.`,
		);
	return precision >= 85 && recall >= 85 ? 0 : 1;
}

process.exit(main());
