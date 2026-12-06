import { describe, expect, it } from "vitest";
import { salaryRecordSchema } from "../../schemas/salary.js";
import { positionInRange } from "./position.js";

describe("positionInRange", () => {
	it("below, within, above", () => {
		expect(positionInRange(5, 10, 20)?.position).toBe("below");
		expect(positionInRange(15, 10, 20)?.position).toBe("within");
		expect(positionInRange(25, 10, 20)?.position).toBe("above");
	});
	it("clamps ratio to 0..1", () => {
		expect(positionInRange(5, 10, 20)?.ratio).toBe(0);
		expect(positionInRange(25, 10, 20)?.ratio).toBe(1);
	});
	it("returns null for bad input", () => {
		expect(positionInRange(Number.NaN, 10, 20)).toBeNull();
		expect(positionInRange(5, 20, 10)).toBeNull();
	});
});

describe("salaryRecordSchema", () => {
	const base = {
		roleCode: "data-ai",
		roleTitle: "Test role",
		seniority: "mid",
		location: "Dhaka",
		employmentType: "full_time",
		currency: "BDT",
		period: "month",
		min: 1,
		median: 2,
		max: 3,
		sampleSize: 1,
		sourceName: "test source",
		collectedAt: "2026-01",
		methodology: "test",
		confidence: "low",
		isIllustrative: true,
		datasetVersion: "test-v0",
	};
	it("accepts a valid record", () => {
		expect(salaryRecordSchema.safeParse(base).success).toBe(true);
	});
	it("rejects a record without a source", () => {
		expect(
			salaryRecordSchema.safeParse({ ...base, sourceName: "" }).success,
		).toBe(false);
	});
	it("rejects min > median", () => {
		expect(salaryRecordSchema.safeParse({ ...base, min: 5 }).success).toBe(
			false,
		);
	});
});
