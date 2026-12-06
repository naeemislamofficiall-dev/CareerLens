import { redirect } from "@sveltejs/kit";
import { listAnalyses } from "#lib/server/analyses.js";
import { getUser } from "#lib/server/session.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async (event) => {
    const user = await getUser(event);
    if (!user) redirect(303, "/login");
    const page = await listAnalyses(user.id, 20, null);
    return { name: user.name, email: user.email, items: page.items, next: page.next };
};