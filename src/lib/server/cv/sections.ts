import { matchHeading, type SectionKey } from "./aliases.js";

/**
 * Cleans page text. Repeated header/footer lines (same line on every page)
 * are removed from pages after the first, so page 1 (name, contact) stays intact.
 */
export function normalizePages(pages: string[]): string {
	const pageLines = pages.map((page) =>
		page
			.normalize("NFC")
			.replace(/\r\n?/g, "\n")
			.replace(/[\t\u00A0]/g, " ")
			.split("\n")
			.map((line) => line.replace(/ {2,}/g, " ").trim()),
	);

	const repeated = new Set<string>();
	if (pageLines.length > 1) {
		const counts = new Map<string, number>();
		for (const lines of pageLines) {
			for (const line of new Set(lines)) {
				if (line.length > 0 && line.length < 80) {
					counts.set(line, (counts.get(line) ?? 0) + 1);
				}
			}
		}
		for (const [line, n] of counts) {
			if (n === pageLines.length) repeated.add(line);
		}
	}

	const kept = pageLines.map((lines, index) =>
		(index === 0 ? lines : lines.filter((line) => !repeated.has(line))).join(
			"\n",
		),
	);

	return kept
		.join("\n")
		.replace(/([A-Za-z])-\n([a-z])/g, "$1$2")
		.replace(/\n{3,}/g, "\n\n")
		.trim();
}

export type SplitCv = {
	header: string[];
	blocks: Partial<Record<SectionKey, string[]>>;
	found: SectionKey[];
};

const BULLET = /^[•\-–*·▪●]/u;
const MAX_SUBGROUP_LENGTH = 40;

function isBullet(line: string): boolean {
	return BULLET.test(line.trim());
}

function isSubGroupLabel(lines: string[], index: number): boolean {
	const text = (lines[index] ?? "").trim();
	if (text.length < 3 || text.length > MAX_SUBGROUP_LENGTH) return false;
	if (isBullet(text) || text.endsWith(".")) return false;

	for (let next = index + 1; next < lines.length; next++) {
		const candidate = (lines[next] ?? "").trim();
		if (candidate) return isBullet(candidate);
	}
	return false;
}

export function splitSections(text: string): SplitCv {
	const header: string[] = [];
	const blocks: Partial<Record<SectionKey, string[]>> = {};
	const found: SectionKey[] = [];
	let current: string[] = header;
	let currentKey: SectionKey | null = null;

	const open = (key: SectionKey): string[] => {
		const existing = blocks[key];
		if (existing) return existing;
		const created: string[] = [];
		blocks[key] = created;
		found.push(key);
		return created;
	};

	const lines = text.split("\n");
	for (const [index, line] of lines.entries()) {
		const heading = matchHeading(line);
		if (heading) {
			currentKey = heading.key;
			current = open(heading.key);
			if (heading.rest) current.push(heading.rest);
			continue;
		}
		if (currentKey === "languages" && isSubGroupLabel(lines, index)) {
			currentKey = "skills";
			current = open("skills");
		}
		current.push(line);
	}
	return { header, blocks, found };
}
