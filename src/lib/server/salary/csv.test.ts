import { describe, expect, it } from "vitest";
import { parseCsv, parseSeed } from "./csv.js";

const COLS =
	"role_category,role_title,seniority,location,employment_type,currency,period,min,median,mean,max,sample_size,source_name,source_url,collected_at,methodology,confidence,is_illustrative,dataset_version".split(
		",",
	);
const HEADER = COLS.join(",");

// Test-only fixture values. Not salary data.
const BASE: Record<string, string> = {
	role_category: "software-engineering",
	role_title: "Test role",
	seniority: "mid",
	location: "Dhaka",
	employment_type: "full_time",
	currency: "BDT",
	period: "month",
	min: "1",
	median: "2",
	mean: "2",
	max: "3",
	sample_size: "10",
	source_name: "Test source",
	source_url: "",
	collected_at: "2026-01",
	methodology: "test method",
	confidence: "low",
	is_illustrative: "true",
	dataset_version: "test-v1",
};

const cell = (v: string) =>
	/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
const line = (over: Record<string, string> = {}) =>
	COLS.map((c) => cell(over[c] ?? BASE[c] ?? "")).join(",");

describe("parseCsv", () => {
	it("reads quoted commas and escaped quotes", () => {
		const rows = parseCsv('a,"b, c","d ""e"""\n1,2,3');
		expect(rows[0]).toEqual(["a", "b, c", 'd "e"']);
		expect(rows[1]).toEqual(["1", "2", "3"]);
	});

	it("handles CRLF and a BOM, and skips blank lines", () => {
		const rows = parseCsv("\uFEFFa,b\r\n\r\n1,2\r\n");
		expect(rows).toEqual([
			["a", "b"],
			["1", "2"],
		]);
	});
});

describe("parseSeed", () => {
	it("header only gives no records and no errors", () => {
		expect(parseSeed(HEADER)).toEqual({ records: [], errors: [] });
	});

	it("parses a valid row with numbers and booleans", () => {
		const r = parseSeed(`${HEADER}\n${line()}`);
		expect(r.errors).toEqual([]);
		expect(r.records[0]).toMatchObject({
			roleCode: "software-engineering",
			min: 1,
			max: 3,
			sampleSize: 10,
			isIllustrative: true,
		});
	});

	it("keeps quoted commas inside a field", () => {
		const r = parseSeed(`${HEADER}\n${line({ methodology: 'a, b "c"' })}`);
		expect(r.records[0]?.methodology).toBe('a, b "c"');
	});

	it("rejects a row without a source and names the line", () => {
		const r = parseSeed(`${HEADER}\n${line({ source_name: "" })}`);
		expect(r.records).toHaveLength(0);
		expect(r.errors[0]).toContain("line 2");
		expect(r.errors[0]).toContain("sourceName");
	});

	it("rejects min > median", () => {
		const r = parseSeed(`${HEADER}\n${line({ min: "5" })}`);
		expect(r.records).toHaveLength(0);
		expect(r.errors).toHaveLength(1);
	});

	it("keeps good rows and reports only the bad one", () => {
		const r = parseSeed(
			`${HEADER}\n${line()}\n${line({ role_category: "nope" })}`,
		);
		expect(r.records).toHaveLength(1);
		expect(r.errors[0]).toContain("line 3");
	});
});
