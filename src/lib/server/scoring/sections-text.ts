const rec = (v: unknown): Record<string, unknown> =>
	v && typeof v === "object" && !Array.isArray(v)
		? (v as Record<string, unknown>)
		: {};
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const text = (v: unknown): string =>
	typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "";

/** Accepts the sections object itself or the { sections, ... } wrapper. */
function sectionsOf(cv: unknown): Record<string, unknown> {
	const top = rec(cv);
	return "sections" in top ? rec(top.sections) : top;
}

/**
 * Only the date range of each job ("2020 - 2023"), so years of experience
 * are never read from bullets or education. undefined = no experience entries.
 */
export function experienceDatesText(cv: unknown): string | undefined {
	const entries = list(sectionsOf(cv).experience).map(rec);
	if (entries.length === 0) return undefined;
	return entries
		.map((e) => {
			const start = text(e.start);
			const end = e.current === true ? "Present" : text(e.end);
			return start && end ? `${start} - ${end}` : "";
		})
		.filter(Boolean)
		.join("\n");
}

/** Degree, field and institution per entry. undefined = no education entries. */
export function educationText(cv: unknown): string | undefined {
	const entries = list(sectionsOf(cv).education).map(rec);
	if (entries.length === 0) return undefined;
	return entries
		.map((e) =>
			[text(e.degree), text(e.field), text(e.institution)]
				.filter(Boolean)
				.join(" "),
		)
		.filter(Boolean)
		.join("\n");
}
