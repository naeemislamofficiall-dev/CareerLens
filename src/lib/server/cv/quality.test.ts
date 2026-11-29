import { describe, expect, it } from "vitest";
import { assessText } from "./quality.js";

describe("assessText", () => {
	it("accepts readable English text", () => {
		const text =
			"Frontend developer with experience building typed user interfaces. ".repeat(
				6,
			);
		expect(assessText(text).kind).toBe("ok");
	});

	it("accepts Unicode Bangla text", () => {
		const text = "আমার নাম করিম। আমি একজন সফটওয়্যার ডেভেলপার। ".repeat(12);
		expect(assessText(text).kind).toBe("ok");
	});

	it("flags legacy-font (Bijoy-like) output", () => {
		const text = "‡cÖvMÖvgvi ‡Kv¤úvbx ‡mevi AwfÁZv ¯‹zj ".repeat(4);
		expect(assessText(text).kind).toBe("legacy_font");
	});

	it("flags scanned or empty PDFs", () => {
		expect(assessText("  1  ").kind).toBe("scanned");
		expect(assessText("").kind).toBe("scanned");
	});
});
