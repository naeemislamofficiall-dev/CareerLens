export type SalaryPosition = "below" | "within" | "above";

/** Where a value sits against a range. Not a percentile, not a verdict. */
export function positionInRange(
	value: number,
	min: number,
	max: number,
): { position: SalaryPosition; ratio: number } | null {
	if (![value, min, max].every(Number.isFinite) || min <= 0 || max < min) {
		return null;
	}
	const position: SalaryPosition =
		value < min ? "below" : value > max ? "above" : "within";
	const ratio =
		max === min ? 0.5 : Math.min(Math.max((value - min) / (max - min), 0), 1);
	return { position, ratio };
}
