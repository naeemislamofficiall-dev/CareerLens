const SKIP_KEYS = new Set([
	"contact",
	"email",
	"phone",
	"linkedin",
	"github",
	"website",
	"url",
	"link",
	"location",
]);
const MAX_CHARS = 60000;
const MAX_DEPTH = 6;

/** Turns reviewed CV JSON into plain text, one string per line. Skips contact data. */
export function flattenCv(value: unknown): string {
	const lines: string[] = [];
	let total = 0;

	const walk = (node: unknown, depth: number): void => {
		if (depth > MAX_DEPTH || total >= MAX_CHARS) return;
		if (typeof node === "string") {
			const text = node.normalize("NFC").replace(/\s+/g, " ").trim();
			if (text) {
				lines.push(text);
				total += text.length + 1;
			}
		} else if (Array.isArray(node)) {
			for (const item of node) walk(item, depth + 1);
		} else if (node && typeof node === "object") {
			for (const [key, child] of Object.entries(node)) {
				if (!SKIP_KEYS.has(key)) walk(child, depth + 1);
			}
		}
	};

	walk(value, 0);
	return lines.join("\n").slice(0, MAX_CHARS);
}
