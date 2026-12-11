// Parse benchmark over your own CV PDFs. Nothing is uploaded; only counts and times are printed.
//   put PDFs in fixtures/private/cvs (this folder is in .gitignore), then:
//   bun run bench:parse
// File names are never printed (they can contain names): cvs are listed as cv-01, cv-02, ...
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CvError } from "../src/lib/server/cv/errors.js";
import { parseCvPdf } from "../src/lib/server/cv/parse.js";

const DIR = process.argv[2] ?? "fixtures/private/cvs";
// Known cases that end in a friendly message, not a failure.
const FRIENDLY = new Set([
	"SCANNED_PDF",
	"PDF_ENCRYPTED",
	"LEGACY_FONT",
	"FILE_TOO_LARGE",
	"NOT_PDF",
	"TOO_MANY_PAGES",
]);

const percentile = (sorted: number[], p: number): number =>
	sorted.length === 0
		? 0
		: (sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)] ??
			0);

async function main(): Promise<number> {
	if (!existsSync(DIR)) {
		console.error(
			`Folder not found: ${DIR}. Create it and put your CV PDFs in it.`,
		);
		return 1;
	}
	const files = readdirSync(DIR)
		.filter((f) => f.toLowerCase().endsWith(".pdf"))
		.sort();
	if (files.length === 0) {
		console.error(`No PDF files in ${DIR}.`);
		return 1;
	}

	const okTimes: number[] = [];
	let ok = 0;
	let friendly = 0;
	let failed = 0;
	const codes = new Map<string, number>();

	for (const [index, file] of files.entries()) {
		const label = `cv-${String(index + 1).padStart(2, "0")}`;
		const started = performance.now();
		try {
			const { result } = await parseCvPdf(
				new Uint8Array(readFileSync(join(DIR, file))),
			);
			const ms = Math.round(performance.now() - started);
			okTimes.push(ms);
			ok += 1;
			const quality = String(
				(result as { parseQuality?: unknown }).parseQuality ?? "ok",
			);
			console.log(`${label}  ok       ${ms} ms  quality=${quality}`);
		} catch (error) {
			const ms = Math.round(performance.now() - started);
			const code = error instanceof CvError ? error.code : "UNEXPECTED";
			codes.set(code, (codes.get(code) ?? 0) + 1);
			if (FRIENDLY.has(code)) {
				friendly += 1;
				console.log(`${label}  friendly ${ms} ms  ${code}`);
			} else {
				failed += 1;
				console.log(`${label}  FAILED   ${ms} ms  ${code}`);
			}
		}
	}

	okTimes.sort((a, b) => a - b);
	const attempted = ok + failed;
	const rate = attempted === 0 ? 0 : (ok / attempted) * 100;
	console.log("");
	console.log(
		`Files: ${files.length}. Parsed: ${ok}. Friendly message: ${friendly}. Failed: ${failed}.`,
	);
	console.log(
		`Success rate (parsed / parsed+failed): ${rate.toFixed(0)}%   target >= 90%`,
	);
	console.log(
		`Parse time: p50 ${percentile(okTimes, 0.5)} ms, p95 ${percentile(okTimes, 0.95)} ms   target p95 <= 2000 ms`,
	);
	if (codes.size > 0)
		console.log(`Codes: ${[...codes].map(([c, n]) => `${c}=${n}`).join(", ")}`);
	console.log(
		"Section accuracy (Contact/Experience/Skills >= 80%) needs a human look, this script cannot judge it.",
	);
	return failed === 0 && rate >= 90 ? 0 : 1;
}

process.exit(await main());
