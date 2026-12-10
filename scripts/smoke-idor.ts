// Two-account isolation test. Run it from the terminal:
//   1. bun run dev            (keep it running in another terminal)
//   2. bun scripts/smoke-idor.ts
//
// It creates two throw-away users and sessions straight in the database from
// your .env (emails idor-*@example.test), calls the real HTTP routes as each
// of them, then deletes both users (their data goes by cascade).
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";

const BASE = process.env.SMOKE_BASE ?? "http://localhost:5173";
const ORIGIN = new URL(BASE).origin;
const HOST = new URL(BASE).hostname;

const databaseUrl = process.env.DATABASE_URL;
const authSecret = process.env.BETTER_AUTH_SECRET;
if (!databaseUrl || !authSecret) {
	console.error("DATABASE_URL and BETTER_AUTH_SECRET must be set in .env.");
	process.exit(1);
}
if (HOST !== "localhost" && HOST !== "127.0.0.1") {
	console.error(`Refusing to run against ${BASE}. Use a local dev server.`);
	process.exit(1);
}

const SECRET: string = authSecret;
const sql = neon(databaseUrl);

const COOKIE_NAMES = [
	"better-auth.session_token",
	"__Secure-better-auth.session_token",
];

const CV = {
	sections: {
		contact: { name: "Test User" },
		summary: "",
		experience: [
			{
				title: "Frontend Developer",
				company: "Example Ltd",
				bullets: ["Built typed user interfaces with TypeScript and React"],
			},
		],
		education: [],
		skills: ["TypeScript", "React"],
	},
	userCorrected: true,
};

const JD =
	"We are hiring a frontend developer. Required: TypeScript and React. " +
	"You will build typed user interfaces, review code and work with designers every day.";

type Account = { id: string; token: string };

const sign = (token: string, key: string) =>
	createHmac("sha256", key).update(token).digest("base64");

const cookieFor = (token: string, signature: string) => {
	const value = encodeURIComponent(`${token}.${signature}`);
	return COOKIE_NAMES.map((name) => `${name}=${value}`).join("; ");
};

async function createAccount(label: string): Promise<Account> {
	const id = randomUUID();
	const token = randomBytes(24).toString("base64url");
	const email = `idor-${label}-${randomBytes(4).toString("hex")}@example.test`;
	await sql`insert into "user" (id, name, email, email_verified) values (${id}, ${`idor-test-${label}`}, ${email}, true)`;
	await sql`insert into session (id, expires_at, token, updated_at, user_id) values (${randomUUID()}, now() + interval '1 hour', ${token}, now(), ${id})`;
	return { id, token };
}

const cleanup = () =>
	sql`delete from "user" where email like 'idor-%@example.test'`;

function call(
	cookie: string | null,
	path: string,
	init: { method?: string; body?: unknown } = {},
): Promise<Response> {
	const headers: Record<string, string> = { origin: ORIGIN };
	if (cookie) headers.cookie = cookie;
	const options: RequestInit = { method: init.method ?? "GET", headers };
	if (init.body !== undefined) {
		headers["content-type"] = "application/json";
		options.body = JSON.stringify(init.body);
	}
	return fetch(`${BASE}${path}`, options);
}

let failures = 0;

function report(name: string, ok: boolean, detail: string) {
	console.log(`${ok ? "PASS" : "FAIL"}  ${name}  (${detail})`);
	if (!ok) failures += 1;
}

async function expectStatus(
	name: string,
	want: number,
	response: Promise<Response>,
): Promise<Response | null> {
	try {
		const res = await response;
		report(name, res.status === want, `got ${res.status}, want ${want}`);
		return res;
	} catch (error) {
		report(
			name,
			false,
			error instanceof Error ? error.message : "request failed",
		);
		return null;
	}
}

async function main(): Promise<void> {
	try {
		await fetch(BASE);
	} catch {
		console.error(`Cannot reach ${BASE}. Start it first with: bun run dev`);
		failures += 1;
		return;
	}
	const a = await createAccount("a");
	const b = await createAccount("b");
	const cookieA = cookieFor(a.token, sign(a.token, SECRET));
	const cookieB = cookieFor(b.token, sign(b.token, SECRET));

	const saved = await call(cookieA, "/api/analyses", {
		method: "POST",
		body: { cv: CV, jdText: JD, locale: "en" },
	});
	const savedBody = (await saved.json().catch(() => null)) as {
		data?: { id?: string };
	} | null;
	const id = savedBody?.data?.id;
	if (saved.status !== 201 || !id) {
		report(
			"Setup: user A saves an analysis",
			false,
			`got ${saved.status}, want 201 (401 = the test cookie does not match this Better Auth version)`,
		);
		return;
	}
	report("Setup: user A saves an analysis", true, "201");
	const path = `/api/analyses/${id}`;

	await expectStatus(
		"A can read own report (positive control)",
		200,
		call(cookieA, path),
	);
	await expectStatus(
		"Forged cookie signature is refused",
		401,
		call(cookieFor(a.token, sign(a.token, "not-the-secret")), path),
	);
	await expectStatus("No login is refused", 401, call(null, path));
	await expectStatus("B cannot read A's report", 404, call(cookieB, path));
	await expectStatus(
		"B cannot read a malformed id",
		404,
		call(cookieB, "/api/analyses/not-an-id"),
	);

	const list = await expectStatus(
		"B can list own analyses",
		200,
		call(cookieB, "/api/analyses"),
	);
	if (list) {
		const body = (await list.json().catch(() => null)) as {
			data?: { items?: { id?: string }[] };
		} | null;
		const leaked = (body?.data?.items ?? []).some((item) => item.id === id);
		report(
			"A's report is not in B's list",
			!leaked,
			leaked ? "LEAKED" : "not present",
		);
	}

	await expectStatus(
		"B cannot delete A's report",
		404,
		call(cookieB, path, { method: "DELETE" }),
	);
	await expectStatus(
		"A's report survived B's delete attempt",
		200,
		call(cookieA, path),
	);

	await expectStatus(
		"B can delete own account",
		204,
		call(cookieB, "/api/me", { method: "DELETE", body: { confirm: "DELETE" } }),
	);
	await expectStatus(
		"A's report survived B's account deletion",
		200,
		call(cookieA, path),
	);
	await expectStatus(
		"B's session is gone after account deletion",
		401,
		call(cookieB, path),
	);

	await expectStatus(
		"A can delete own report",
		204,
		call(cookieA, path, { method: "DELETE" }),
	);
	await expectStatus("A's report is really gone", 404, call(cookieA, path));
}

try {
	await cleanup(); // leftovers from an interrupted earlier run
	await main();
} catch (error) {
	console.error(error instanceof Error ? error.message : error);
	failures += 1;
} finally {
	try {
		await cleanup();
	} catch {
		console.error(
			"Cleanup failed. Delete users with email like idor-%@example.test by hand.",
		);
		failures += 1;
	}
}

console.log(
	failures === 0 ? "All checks passed." : `${failures} check(s) failed.`,
);
process.exit(failures === 0 ? 0 : 1);
