import { randomUUID } from 'node:crypto';
import { sequence } from '@sveltejs/kit/hooks';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { building } from '$app/env';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';

type Handle = Parameters<typeof sequence>[0];

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) =>
		resolve(
			{ ...event, request },
			{
				transformPageChunk: ({ html }) =>
					html
						.replace('%paraglide.lang%', locale)
						.replace('%paraglide.dir%', getTextDirection(locale))
			}
		)
	);

const handleAuth: Handle = async ({ event, resolve }) => {
	if (!event.url.pathname.startsWith('/api/auth')) return resolve(event);
	const { auth } = await import('#lib/server/auth.js');
	return svelteKitHandler({ event, resolve, auth, building });
};

const CSP =
	"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
// Dev: report only, so Vite HMR is never blocked. Production: enforced.
const CSP_HEADER = import.meta.env.DEV
	? 'Content-Security-Policy-Report-Only'
	: 'Content-Security-Policy';

const handleHeaders: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('X-Frame-Options', 'DENY');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
	response.headers.set(CSP_HEADER, CSP);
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
		// A missing page is not an error worth a log line. A missing /api route is.
	if (status === 404 && !event.url.pathname.startsWith('/api/')) {
		return { message: 'Not found' };
	}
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