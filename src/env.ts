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
    AI_ENABLED: { description: 'true or false. Kill-switch for all AI calls.' },
    AI_PROVIDER: { description: 'claude or mock. mock works only in dev.' },
    AI_MODEL_FAST: { description: 'Model id for the fast extraction call.' },
    AI_MODEL_WRITER: { description: 'Model id for rewrite and summary calls.' },
    ANTHROPIC_API_KEY: { description: 'Anthropic API key. Empty is fine with mock.' },
    BETTER_AUTH_SECRET: { description: 'Secret for Better Auth (32+ chars).' },
    BETTER_AUTH_URL: { description: 'Public base URL, e.g. http://localhost:5173' },
    GOOGLE_CLIENT_ID: { description: 'Google OAuth client id.' },
    GOOGLE_CLIENT_SECRET: { description: 'Google OAuth client secret.' },
    GITHUB_CLIENT_ID: { description: 'GitHub OAuth app client id.' },
    GITHUB_CLIENT_SECRET: { description: 'GitHub OAuth app client secret.' },
    
});