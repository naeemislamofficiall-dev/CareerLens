import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_URL: { description: 'The database connection string.' },
	GUEST_COOKIE_SECRET: {
		description: 'Secret (32+ chars) used to sign the guest cookie.'
	},
	UPSTASH_REDIS_REST_URL: {
		description: 'Upstash Redis REST URL. Empty = in-memory fallback (dev only).'
	},
	UPSTASH_REDIS_REST_TOKEN: {
		description: 'Upstash Redis REST token. Empty = in-memory fallback (dev only).'
	},
	BETTER_AUTH_SECRET: { description: 'Secret for Better Auth (32+ chars).' },
	BETTER_AUTH_URL: { description: 'Public base URL, e.g. http://localhost:5173' },
	GOOGLE_CLIENT_ID: { description: 'Google OAuth client id.' },
	GOOGLE_CLIENT_SECRET: { description: 'Google OAuth client secret.' },
	GITHUB_CLIENT_ID: { description: 'GitHub OAuth app client id.' },
		GITHUB_CLIENT_SECRET: { description: 'GitHub OAuth app client secret.' },
	AI_ENABLED: {
		description: 'true to use the local model for job post requirements. Empty or false = off.',
		schema: (value) => value ?? ''
	},
	AI_BASE_URL: {
		description: 'OpenAI-compatible base URL of the local model, e.g. http://localhost:11434/v1',
		schema: (value) => value ?? ''
	},
	AI_MODEL: {
		description: 'Model name on that server, e.g. llama3.2:3b',
		schema: (value) => value ?? ''
	}
});