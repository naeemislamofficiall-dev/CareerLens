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
    }
});