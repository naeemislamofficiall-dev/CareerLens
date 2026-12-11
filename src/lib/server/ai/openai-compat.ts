import {
	type AIProvider,
	AiError,
	type AiRequest,
	type AiResponse,
	type AiTier,
} from "./types.js";

type ChatReply = {
	choices?: { message?: { content?: unknown } }[];
	usage?: { prompt_tokens?: unknown; completion_tokens?: unknown };
};

const toCount = (v: unknown): number =>
	typeof v === "number" && Number.isFinite(v) ? v : 0;

/**
 * Any server that speaks the OpenAI "chat completions" format
 * (Ollama, Groq, OpenRouter, Gemini's compatible endpoint, ...).
 * For testing the pipeline with made-up input. Not a replacement for the Claude eval.
 */
export function createOpenAiCompatProvider(options: {
	baseUrl: string;
	apiKey: string;
	models: Record<AiTier, string>;
}): AIProvider {
	const base = options.baseUrl.replace(/\/+$/, "");
	return {
		name: "openai-compat",
		async complete(request: AiRequest): Promise<AiResponse> {
			let res: Response;
			try {
				res = await fetch(`${base}/chat/completions`, {
					method: "POST",
					headers: {
						"content-type": "application/json",
						...(options.apiKey
							? { authorization: `Bearer ${options.apiKey}` }
							: {}),
					},
					body: JSON.stringify({
						model: options.models[request.tier],
						max_tokens: request.maxTokens,
						temperature: 0,
						messages: [
							{ role: "system", content: request.system },
							{ role: "user", content: request.user },
						],
					}),
					signal: AbortSignal.timeout(request.timeoutMs),
				});
			} catch (error) {
				if (
					error instanceof Error &&
					(error.name === "TimeoutError" || error.name === "AbortError")
				) {
					throw new AiError("AI_TIMEOUT");
				}
				throw new AiError("AI_UPSTREAM");
			}
			// Never log the body: it may echo request content.
			if (!res.ok) throw new AiError("AI_UPSTREAM");
			let data: ChatReply;
			try {
				data = (await res.json()) as ChatReply;
			} catch {
				throw new AiError("AI_UPSTREAM");
			}
			const text = data.choices?.[0]?.message?.content;
			if (typeof text !== "string") throw new AiError("AI_UPSTREAM");
			return {
				text,
				tokensIn: toCount(data.usage?.prompt_tokens),
				tokensOut: toCount(data.usage?.completion_tokens),
			};
		},
	};
}
