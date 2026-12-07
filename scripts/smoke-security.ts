// Start the dev server first (bun run dev), then in another terminal:
//   bun run smoke:security
const BASE = process.env.SMOKE_BASE ?? "http://localhost:5173";
const ORIGIN = new URL(BASE).origin;
const SOME_ID = "11111111-1111-4111-8111-111111111111";

let failures = 0;

function report(name: string, ok: boolean, detail: string) {
	console.log(`${ok ? "PASS" : "FAIL"}  ${name}  (${detail})`);
	if (!ok) failures += 1;
}

async function check(
	name: string,
	expected: number,
	call: () => Promise<Response>,
) {
	try {
		const res = await call();
		report(
			name,
			res.status === expected,
			`got ${res.status}, want ${expected}`,
		);
	} catch (error) {
		report(
			name,
			false,
			error instanceof Error ? error.message : "request failed",
		);
	}
}

const postJson = (body: string) => ({
	method: "POST",
	headers: { origin: ORIGIN, "content-type": "application/json" },
	body,
});

try {
	await fetch(BASE);
} catch {
	console.error(`Cannot reach ${BASE}. Start it first with: bun run dev`);
	process.exit(1);
}

const big = new FormData();
big.append(
	"file",
	new Blob([new Uint8Array(20 * 1024 * 1024)], { type: "application/pdf" }),
	"big.pdf",
);
await check("20 MB PDF is rejected", 413, () =>
	fetch(`${BASE}/api/cv/parse`, {
		method: "POST",
		headers: { origin: ORIGIN },
		body: big,
	}),
);

const fake = new FormData();
fake.append(
	"file",
	new Blob(["hello, this is not a pdf"], { type: "application/pdf" }),
	"cv.pdf",
);
await check("Text file renamed to .pdf is rejected", 415, () =>
	fetch(`${BASE}/api/cv/parse`, {
		method: "POST",
		headers: { origin: ORIGIN },
		body: fake,
	}),
);

await check("Wrong origin is blocked", 403, () =>
	fetch(`${BASE}/api/analyze`, {
		method: "POST",
		headers: {
			origin: "https://evil.example",
			"content-type": "application/json",
		},
		body: "{}",
	}),
);

await check("Broken JSON is rejected", 400, () =>
	fetch(`${BASE}/api/analyze`, postJson("{not json")),
);

await check("Job post over 20,000 characters is rejected", 400, () =>
	fetch(
		`${BASE}/api/analyze`,
		postJson(
			JSON.stringify({
				cv: { sections: { skills: ["x"] } },
				jdText: "a".repeat(20001),
			}),
		),
	),
);

await check("Oversized JSON body is rejected", 413, () =>
	fetch(
		`${BASE}/api/analyze`,
		postJson(JSON.stringify({ cv: {}, jdText: "a".repeat(400 * 1024) })),
	),
);

await check("Saving without login is refused", 401, () =>
	fetch(`${BASE}/api/analyses`, postJson("{}")),
);

await check("Listing without login is refused", 401, () =>
	fetch(`${BASE}/api/analyses`),
);

await check("Reading a report without login is refused", 401, () =>
	fetch(`${BASE}/api/analyses/${SOME_ID}`),
);

await check("Deleting a report without login is refused", 401, () =>
	fetch(`${BASE}/api/analyses/${SOME_ID}`, {
		method: "DELETE",
		headers: { origin: ORIGIN },
	}),
);

await check("Deleting an account without login is refused", 401, () =>
	fetch(`${BASE}/api/me`, {
		method: "DELETE",
		headers: { origin: ORIGIN, "content-type": "application/json" },
		body: JSON.stringify({ confirm: "DELETE" }),
	}),
);

try {
	const home = await fetch(`${BASE}/`);
	const csp =
		home.headers.get("content-security-policy") ??
		home.headers.get("content-security-policy-report-only");
	report(
		"Security headers on /",
		home.headers.get("x-frame-options") === "DENY" &&
			home.headers.get("x-content-type-options") === "nosniff" &&
			Boolean(csp),
		"x-frame-options, nosniff and a CSP header",
	);
} catch {
	report("Security headers on /", false, "request failed");
}

console.log(
	failures === 0 ? "All checks passed." : `${failures} check(s) failed.`,
);
process.exit(failures === 0 ? 0 : 1);
