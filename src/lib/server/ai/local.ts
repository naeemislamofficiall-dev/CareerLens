import { AI_BASE_URL, AI_ENABLED, AI_MODEL } from "$app/env/private";
import { extractRequirements, type JdRequirement } from "./jd-requirements.js";

/**
 * Requirements from the local model, or undefined when AI is off or it failed.
 * undefined means: score without the AI parts, exactly as before.
 */
export async function requirementsForJd(
	jdText: string,
): Promise<JdRequirement[] | undefined> {
	if (AI_ENABLED !== "true" || !AI_BASE_URL || !AI_MODEL) return undefined;
	const out = await extractRequirements(jdText, {
		baseUrl: AI_BASE_URL,
		model: AI_MODEL,
	});
	return out ?? undefined;
}
