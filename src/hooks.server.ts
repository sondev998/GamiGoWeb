import { env } from '$env/dynamic/private';
import { redirect, type Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
  // Keep local HTTP requests on the configured origin, including links using localhost.
  if (env.ORIGIN && ['GET', 'HEAD'].includes(event.request.method)) {
    const origin = new URL(env.ORIGIN);
    const host = event.request.headers.get('host');
    if (origin.protocol === 'http:' && origin.hostname === '127.0.0.1' && host === `localhost:${origin.port || '80'}`) {
      redirect(307, `${origin.origin}${event.url.pathname}${event.url.search}`);
    }
  }
  return resolve(event);
};
