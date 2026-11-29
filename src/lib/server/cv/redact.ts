import { toAsciiDigits } from "./text-utils.js";

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
const PHONE = /(?<!\d)\+?\d[\d\s().-]{8,16}\d(?!\d)/g;
const NID_LABELLED =
	/(?:\bnid\b|\bnational\s*id(?:\s*(?:no|number|card))?\b|জাতীয়\s*পরিচয়(?:\s*পত্র)?(?:\s*(?:নং|নম্বর))?)\s*[:.#-]?\s*\d[\d\s-]{7,19}\d/gi;
const NID_LONG = /(?<!\d)\d{17}(?!\d)/g;

// Label lines: keep the label, hide the value.
const LABEL_RULES: RegExp[] = [
	/^(\s*(?:father['’]?s?\s*name|mother['’]?s?\s*name|spouse['’]?s?\s*name|husband['’]?s?\s*name|wife['’]?s?\s*name|পিতার\s*নাম|মাতার\s*নাম|স্বামীর\s*নাম|স্ত্রীর\s*নাম)\s*[:\-–]\s*).+$/gimu,
	/^(\s*(?:religion|ধর্ম)\s*[:\-–]\s*).+$/gimu,
	/^(\s*(?:(?:present|permanent|current|mailing)\s+)?address\s*[:\-–]\s*).+$/gimu,
	/^(\s*(?:(?:বর্তমান|স্থায়ী)\s*)?ঠিকানা\s*[:\-–]\s*).+$/gmu,
];

/** Matches on an ASCII-digit copy, replaces in the original (indexes stay aligned). */
function replaceMatches(
	text: string,
	regex: RegExp,
	replacement: string,
	accept?: (matched: string) => boolean,
): string {
	const mapped = toAsciiDigits(text);
	let out = "";
	let last = 0;
	for (const match of mapped.matchAll(regex)) {
		if (accept && !accept(match[0])) continue;
		const start = match.index ?? 0;
		out += text.slice(last, start) + replacement;
		last = start + match[0].length;
	}
	return out + text.slice(last);
}

/** Removes email, phone, NID, parents/spouse names, religion and address values. */
export function redactText(text: string): string {
	let out = text;
	for (const rule of LABEL_RULES) out = out.replace(rule, "$1[REDACTED]");
	out = replaceMatches(out, NID_LABELLED, "[NID]");
	out = replaceMatches(out, NID_LONG, "[NID]");
	out = replaceMatches(out, EMAIL, "[EMAIL]");
	out = replaceMatches(out, PHONE, "[PHONE]", (matched) => {
		const digits = matched.replace(/\D/g, "");
		return digits.length >= 10 && digits.length <= 15;
	});
	return out;
}
