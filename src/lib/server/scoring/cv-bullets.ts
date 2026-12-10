const rec = (v: unknown): Record<string, unknown> =>
	v && typeof v === "object" && !Array.isArray(v)
		? (v as Record<string, unknown>)
		: {};
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** Accepts the sections object itself or the { sections, ... } wrapper. */
function sectionsOf(cv: unknown): Record<string, unknown> {
	const top = rec(cv);
	return "sections" in top ? rec(top.sections) : top;
}

const MIN_LENGTH = 10;

/** Work bullets and project description lines: the text responsibilities are matched against. */
export function cvBullets(cv: unknown): string[] {
	const sections = sectionsOf(cv);
	const out: string[] = [];
	for (const entry of list(sections.experience)) {
		for (const bullet of list(rec(entry).bullets)) {
			if (typeof bullet === "string") out.push(bullet.trim());
		}
	}
	for (const project of list(sections.projects)) {
		const description = rec(project).description;
		if (typeof description === "string") {
			for (const line of description.split(/\r?\n/)) out.push(line.trim());
		}
	}
	return out.filter((line) => line.length >= MIN_LENGTH);
}
