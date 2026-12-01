const PLACEHOLDER = "[LINK]";
const URL_END = `[^\\s<>"')\\],;]*`;

const KNOWN_HOSTS =
	"(?:linkedin|github|gitlab|bitbucket|behance|dribbble|medium|facebook|fb|twitter|instagram|youtube|kaggle|leetcode|codeforces|hackerrank)";

/** http(s):// or www. links. */
const SCHEME_OR_WWW = new RegExp(`\\b(?:https?://|www\\.)${URL_END}`, "giu");

/**
 * Bare profile links like "linkedin.com/in/name". Only known hosts, so
 * "Node.js" and "ASP.NET" are never touched. Not preceded by @ (emails).
 */
const BARE_KNOWN = new RegExp(
	`(?<![@\\w./-])(?:[a-z0-9-]+\\.)?${KNOWN_HOSTS}\\.(?:com|net|org|io|me)(?:/${URL_END})?`,
	"giu",
);

/** Removes URLs (LinkedIn, GitHub, portfolio) before text can go to AI. */
export function redactLinks(text: string): string {
	return text
		.replace(SCHEME_OR_WWW, PLACEHOLDER)
		.replace(BARE_KNOWN, PLACEHOLDER);
}
