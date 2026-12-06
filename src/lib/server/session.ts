import type { RequestEvent } from "@sveltejs/kit";
import { auth } from "./auth.js";

export async function getUser(event: Pick<RequestEvent, "request">) {
	const session = await auth.api.getSession({ headers: event.request.headers });
	return session?.user ?? null;
}
