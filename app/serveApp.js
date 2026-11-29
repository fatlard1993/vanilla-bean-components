import { join } from 'path';

import { ConflictError } from './errors';
import { serveStatic } from './serveStatic';

/**
 * Serve a single-page app: its index page, revalidated on every load (the hashed chunks it names change with each
 * build, so a cached index points at files that are gone), the built files and package assets through serveStatic, and
 * the index again for any other GET, so the client's router has every path. Paths under `api` are never answered with
 * the page: an unknown endpoint gets undefined here, and a 404 from the caller, rather than 200 and HTML. Nor is a
 * path naming a file: a chunk that is gone after a deploy is a 404, not HTML the browser refuses as a script.
 * @param {Request} request - Any incoming request
 * @param {object} [options] - Options
 * @param {string} [options.root] - The build output directory
 * @param {string} [options.api] - The prefix the page is never served under; false serves it everywhere
 * @param {object} [options.headers] - Further headers for the page, such as a Content-Security-Policy
 * @param {string[]} [options.packages] - Passed on to serveStatic
 * @returns {Promise<Response|undefined>} The page or file, or undefined
 */
export const serveApp = async (request, { root = 'client/build', api = '/api/', headers, packages } = {}) => {
	if (request.method !== 'GET' && request.method !== 'HEAD') return;

	const { pathname } = new URL(request.url);
	const page = () =>
		new Response(Bun.file(join(root, 'index.html')), {
			headers: { 'content-type': 'text/html;charset=utf-8', 'cache-control': 'no-cache', ...headers },
		});

	if (pathname === '/' || pathname === '/index.html') return page();

	const file = await serveStatic(request, { root, packages });

	if (file) return file;

	if (api && (pathname.startsWith(api) || pathname === api.replace(/\/$/, ''))) return;

	// A file that isn't there (a chunk from before the last build) is a 404, not the page under its name
	if (/\.[^/]+$/.test(pathname)) return;

	return page();
};

/**
 * Wrap a router so a thrown error becomes an answer: a body that isn't JSON answers 400, and a ValidationError (or any
 * error with a 4xx `status`) answers that status with `{ error }`, its message shown to the client, a ConflictError answers 409 with `_conflict: true` and the stored record as `current`, and
 * anything else is logged and answers 500 without its details.
 * @example Bun.serve({ fetch: withErrors(router) });
 * @param {Function} router - (request, server) => Response, maybe async
 * @param {object} [options] - Options
 * @param {Function} [options.log] - Where unexpected errors go
 * @returns {Function} The wrapped router
 */
export const withErrors =
	(router, { log = console.error } = {}) =>
	async (request, server) => {
		try {
			return await router(request, server);
		} catch (error) {
			// A body that isn't JSON; a SyntaxError from anywhere else is the server's own fault
			if (error instanceof SyntaxError && /JSON/i.test(error.message)) {
				return Response.json({ error: 'Invalid JSON' }, { status: 400 });
			}
			if (error instanceof ConflictError) {
				return Response.json({ error: error.message, _conflict: true, current: error.current }, { status: 409 });
			}
			if (Number.isInteger(error?.status) && error.status >= 400 && error.status < 500) {
				return Response.json({ error: error.message }, { status: error.status });
			}

			log(`${request.method} ${new URL(request.url).pathname} failed\n`, error);

			return new Response('Server Error', { status: 500 });
		}
	};

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

/**
 * Whether a request may act here. A write or a socket upgrade sent by another site's page carries an Origin that isn't
 * this host. WebSockets get no CORS protection at all, so this is the check that keeps a page the browser happens to
 * visit from attaching to one. Reads, and requests from outside a browser (no Origin), pass. A page whose own name was
 * rebound to this machine sends that name as both Origin and Host, so it passes here: ownHost is what refuses it.
 * @example if (!sameOrigin(request)) return new Response('Cross-origin request refused', { status: 403 });
 * @param {Request} request - Any incoming request
 * @returns {boolean} False for a cross-origin write or upgrade
 */
export const sameOrigin = request => {
	const guarded = !SAFE_METHODS.includes(request.method) || !!request.headers.get('upgrade');
	const origin = request.headers.get('origin');

	if (!guarded || !origin) return true;

	try {
		return new URL(origin).host === request.headers.get('host');
	} catch {
		// "null", from a sandboxed frame or a file: page, is never this host
		return false;
	}
};

// Names no public DNS answers for, so no other site's page can rebind one to this machine
const PRIVATE_SUFFIXES = ['.localhost', '.local', '.lan', '.home', '.internal', '.home.arpa', '.test'];

/**
 * The name a Host header holds, without its port or a trailing dot: `[::1]:8033` and `me:8033` alike
 * @param {string} header - A Host header
 * @returns {string} The name, in lower case
 */
const hostName = header => {
	const bracketed = /^\[([^\]]+)\]/.exec(header);

	return (bracketed ? bracketed[1] : header.replace(/:\d+$/, '')).toLowerCase().replace(/\.$/, '');
};

const isAddress = name => /^\d{1,3}(\.\d{1,3}){3}$/.test(name) || name.includes(':');

/**
 * Whether a request was addressed to this machine by a name no other site can point here. A page on a public name the
 * attacker owns can rebind that name to this machine's address, and its requests are then same-origin to the browser,
 * Origin and Host both its own name; what gives it away is the name. So an address, localhost, a name of one label (a
 * machine on the network), and a name under a suffix public DNS never answers for (.local, .lan, .home, .internal,
 * .home.arpa, .test) pass, as do the `hosts` the app is served under (a public name behind a proxy, say); any other
 * name does not. A request with no Host (outside any browser) passes.
 * @example if (!ownHost(request, ['studio.example.com'])) return new Response('Misdirected', { status: 421 });
 * @param {Request} request - Any incoming request
 * @param {string[]|Function} [hosts] - Public names this app is served under, without their ports, or a function giving
 *   them as they are now, asked on each request: for an app whose public name can change while it runs
 * @returns {boolean} False for a request addressed by any other public name
 */
export const ownHost = (request, hosts = []) => {
	const header = request.headers.get('host');

	if (!header) return true;

	const name = hostName(header);
	const listed = typeof hosts === 'function' ? (hosts() ?? []) : hosts;

	return (
		isAddress(name) ||
		name === 'localhost' ||
		!name.includes('.') ||
		PRIVATE_SUFFIXES.some(suffix => name.endsWith(suffix)) ||
		listed.some(host => host.toLowerCase() === name)
	);
};
