const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

/** Maps Bengali digits to ASCII 1:1, so string indexes stay aligned with the original. */
export function toAsciiDigits(text: string): string {
	return text.replace(/[০-৯]/g, (ch) => String(BN_DIGITS.indexOf(ch)));
}

export function clip(text: string, max: number): string {
	return text.length > max ? text.slice(0, max) : text;
}
