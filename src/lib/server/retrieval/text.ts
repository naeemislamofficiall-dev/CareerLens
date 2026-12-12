import { STOP, stem } from "../scoring/ai-dimensions.js";

/** Search terms of a text: lowercase, no stop words, light stemming. Repeats are kept (term frequency). */
export function terms(text: string): string[] {
	const out: string[] = [];
	const words =
		text
			.normalize("NFC")
			.toLowerCase()
			.match(/[\p{L}\p{M}\p{N}+#]+/gu) ?? [];
	for (const raw of words) {
		if ([...raw].length < 3 || STOP.has(raw) || /^\d+$/.test(raw)) continue;
		out.push(stem(raw));
	}
	return out;
}
