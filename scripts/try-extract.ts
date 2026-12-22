import { extractRequirements } from "../src/lib/server/ai/jd-requirements.js";

// Fictional job post, only for this test.
const jd =
	"We need a backend engineer with 3 years of Node.js and PostgreSQL. You will build REST APIs and write unit tests. Docker is a plus.";

const loggingFetch = async (
	url: string,
	init?: RequestInit,
): Promise<Response> => {
	const res = await fetch(url, init);
	console.log("HTTP status:", res.status);
	console.log(await res.clone().text());
	return res;
};

const started = Date.now();
const out = await extractRequirements(
	jd,
	{ baseUrl: "http://localhost:11434/v1", model: "llama3.2:3b" },
	loggingFetch,
);
console.log(`${((Date.now() - started) / 1000).toFixed(1)} s`);
console.log(JSON.stringify(out, null, 2));
