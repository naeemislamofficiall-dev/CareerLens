import {
	AI_API_KEY,
	AI_BASE_URL,
	AI_ENABLED,
	AI_MODEL_FAST,
	AI_MODEL_WRITER,
	AI_PROVIDER,
	ANTHROPIC_API_KEY,
} from "$app/env/private";
import { createClaudeProvider } from "./claude.js";
import { createMockProvider } from "./mock.js";
import { createOpenAiCompatProvider } from "./openai-compat.js";
import type { AIProvider } from "./types.js";

const dev = import.meta.env.DEV;
let cached: AIProvider | null | undefined;

/** null = AI off (kill-switch, missing settings, or a dev-only provider outside dev). */
export function getProvider(): AIProvider | null {
	if (AI_ENABLED !== "true") return null;
	if (cached === undefined) {
		if (
			AI_PROVIDER === "claude" &&
			ANTHROPIC_API_KEY &&
			AI_MODEL_FAST &&
			AI_MODEL_WRITER
		) {
			cached = createClaudeProvider({
				apiKey: ANTHROPIC_API_KEY,
				models: { fast: AI_MODEL_FAST, writer: AI_MODEL_WRITER },
			});
		} else if (
			// Dev only: a free or local server must never see real user CVs.
			AI_PROVIDER === "openai-compat" &&
			dev &&
			AI_BASE_URL &&
			AI_MODEL_FAST &&
			AI_MODEL_WRITER
		) {
			cached = createOpenAiCompatProvider({
				baseUrl: AI_BASE_URL,
				apiKey: AI_API_KEY,
				models: { fast: AI_MODEL_FAST, writer: AI_MODEL_WRITER },
			});
		} else if (AI_PROVIDER === "mock" && dev) {
			cached = createMockProvider();
		} else {
			cached = null;
		}
	}
	return cached;
}
