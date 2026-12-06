import type { z } from "zod";
import { type AIProvider, AiError, type AiRequest } from "./types.js";

export function extractJson(text: string): unknown {
	const cleaned = text.replace(/```json|```/g, "").trim();
	const start = cleaned.indexOf("{");
	const end = cleaned.lastIndexOf("}");
	if (start === -1 || end <= start) throw new AiError("AI_INVALID_OUTPUT");
	try {
		return JSON.parse(cleaned.slice(start, end + 1));
	} catch {
		throw new AiError("AI_INVALID_OUTPUT");
	}
}

const MIN_RETRY_MS = 1500;

/** Calls the provider, validates with Zod, retries once on invalid output. */
export async function askJson<T>(
	provider: AIProvider,
	schema: z.ZodType<T>,
	request: AiRequest,
): Promise<{ data: T; tokensIn: number; tokensOut: number }> {
	const deadline = Date.now() + request.timeoutMs;
	let tokensIn = 0;
	let tokensOut = 0;
	for (let attempt = 0; attempt < 2; attempt++) {
		const left = deadline - Date.now();
		if (attempt > 0 && left < MIN_RETRY_MS) break;
		const res = await provider.complete({ ...request, timeoutMs: left });
		tokensIn += res.tokensIn;
		tokensOut += res.tokensOut;
		try {
			const parsed = schema.safeParse(extractJson(res.text));
			if (parsed.success) return { data: parsed.data, tokensIn, tokensOut };
		} catch (error) {
			if (!(error instanceof AiError)) throw error;
		}
	}
	throw new AiError("AI_INVALID_OUTPUT");
}
