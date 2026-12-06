export type AiTier = "fast" | "writer";
export type AiErrorCode =
	| "AI_TIMEOUT"
	| "AI_UPSTREAM"
	| "AI_INVALID_OUTPUT"
	| "AI_DISABLED";

export type AiRequest = {
	tier: AiTier;
	system: string;
	user: string;
	maxTokens: number;
	timeoutMs: number;
};

export type AiResponse = { text: string; tokensIn: number; tokensOut: number };

export interface AIProvider {
	readonly name: string;
	complete(request: AiRequest): Promise<AiResponse>;
}

export class AiError extends Error {
	readonly code: AiErrorCode;
	constructor(code: AiErrorCode) {
		super(code);
		this.name = "AiError";
		this.code = code;
	}
}
