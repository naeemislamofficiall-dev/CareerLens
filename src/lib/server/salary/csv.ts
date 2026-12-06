import { type SalaryRecord, salaryRecordSchema } from "../../schemas/salary.js";

/** Small CSV reader: quoted fields, "" escapes, CRLF, BOM. */
export function parseCsv(input: string): string[][] {
	const text = input.replace(/^\uFEFF/, "");
	const rows: string[][] = [];
	let row: string[] = [];
	let field = "";
	let quoted = false;

	for (let i = 0; i < text.length; i++) {
		const c = text.charAt(i);
		if (quoted) {
			if (c === '"') {
				if (text.charAt(i + 1) === '"') {
					field += '"';
					i++;
				} else {
					quoted = false;
				}
			} else {
				field += c;
			}
		} else if (c === '"') {
			quoted = true;
		} else if (c === ",") {
			row.push(field);
			field = "";
		} else if (c === "\n" || c === "\r") {
			if (c === "\r" && text.charAt(i + 1) === "\n") i++;
			row.push(field);
			field = "";
			rows.push(row);
			row = [];
		} else {
			field += c;
		}
	}
	if (field !== "" || row.length > 0) {
		row.push(field);
		rows.push(row);
	}
	return rows.filter((r) => r.some((cell) => cell.trim() !== ""));
}

const FIELD_MAP: Record<string, string> = {
	role_category: "roleCode",
	role_title: "roleTitle",
	seniority: "seniority",
	location: "location",
	employment_type: "employmentType",
	currency: "currency",
	period: "period",
	min: "min",
	median: "median",
	max: "max",
	sample_size: "sampleSize",
	source_name: "sourceName",
	source_url: "sourceUrl",
	collected_at: "collectedAt",
	methodology: "methodology",
	confidence: "confidence",
	is_illustrative: "isIllustrative",
	dataset_version: "datasetVersion",
};

const NUMERIC = new Set(["min", "median", "max", "sampleSize"]);

export type SeedResult = { records: SalaryRecord[]; errors: string[] };

/** Validates every row. Unknown columns (e.g. mean) are ignored. */
export function parseSeed(csv: string): SeedResult {
	const [header, ...body] = parseCsv(csv);
	const result: SeedResult = { records: [], errors: [] };
	if (!header) return result;
	const keys = header.map((h) => FIELD_MAP[h.trim()] ?? null);

	body.forEach((cells, index) => {
		const line = index + 2;
		const raw: Record<string, unknown> = {};
		keys.forEach((key, col) => {
			if (!key) return;
			const value = (cells[col] ?? "").trim();
			if (value === "") return;
			if (NUMERIC.has(key)) {
				raw[key] = Number(value);
			} else if (key === "isIllustrative") {
				const lower = value.toLowerCase();
				raw[key] = lower === "true" ? true : lower === "false" ? false : value;
			} else {
				raw[key] = value;
			}
		});
		const parsed = salaryRecordSchema.safeParse(raw);
		if (parsed.success) {
			result.records.push(parsed.data);
		} else {
			const why = parsed.error.issues
				.map((i) => `${i.path.join(".") || "row"}: ${i.message}`)
				.join("; ");
			result.errors.push(`line ${line}: ${why}`);
		}
	});
	return result;
}
