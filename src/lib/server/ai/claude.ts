import Anthropic from "@anthropic-ai/sdk";
import {
	type AIProvider,
	AiError,
	type AiRequest,
	type AiResponse,
	type AiTier,
} from "./types.js";

export function createClaudeProvider(options: {
	apiKey: string;
	models: Record<AiTier, string>;
}): AIProvider {
	const client = new Anthropic({ apiKey: options.apiKey, maxRetries: 0 });
	return {
		name: "claude",
		async complete(request: AiRequest): Promise<AiResponse> {
			try {
				const res = await client.messages.create(
					{
						model: options.models[request.tier],
						max_tokens: request.maxTokens,
						system: request.system,
						messages: [{ role: "user", content: request.user }],
					},
					{ timeout: request.timeoutMs },
				);
				const text = res.content
					.map((block) => (block.type === "text" ? block.text : ""))
					.join("");
				return {
					text,
					tokensIn: res.usage.input_tokens,
					tokensOut: res.usage.output_tokens,
				};
			} catch (error) {
				if (error instanceof Anthropic.APIConnectionTimeoutError) {
					throw new AiError("AI_TIMEOUT");
				}
				// Never log the message: it may echo request content.
				throw new AiError("AI_UPSTREAM");
			}
		},
	};
}
