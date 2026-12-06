import { randomUUID } from 'node:crypto';
import { sequence } from '@sveltejs/kit/hooks';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { building } from '$app/env';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';

type Handle = Parameters<typeof sequence>[0];

const handleParaglide: Handle = ({ event, resolve }) => paraglideMiddleware(event.request, ({ request, locale }) => {
    return resolve({ ...event, request }, {
        transformPageChunk: ({ html }) => html.replace('%paraglide.lang%', locale).replace('%paraglide.dir%', getTextDirection(locale))
    });
});

const handleAuth: Handle = async ({ event, resolve }) => {
    if (!event.url.pathname.startsWith('/api/auth')) return resolve(event);
    const { auth } = await import('#lib/server/auth.js');
    return svelteKitHandler({ event, resolve, auth, building });
};

const handleHeaders: Handle = async ({ event, resolve }) => {
    const response = await resolve(event);
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    response.headers.set(
        'Content-Security-Policy-Report-Only',
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
    );
    if (event.url.protocol === 'https:') {
        response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    return response;
};

export const handle: Handle = sequence(handleHeaders, handleAuth, handleParaglide);

/** Never return the stack or request body (CV text) to the browser or the log. */
    export const handleError = ({
        error,
        status,
        event
    }: {
        error: unknown;
        status: number;
        event: { request: Request; url: URL };
    }) => {
    const requestId = `req_${randomUUID().slice(0, 12)}`;
    console.error(
        JSON.stringify({
            event: 'unhandled_error',
            requestId,
            status,
            method: event.request.method,
            path: event.url.pathname,
            name: error instanceof Error ? error.name : 'unknown'
        })
    );
    return { message: 'Something went wrong. Please try again.' };
};