import { env } from '$env/dynamic/private';
import { redirect, type Handle } from '@sveltejs/kit';
import { gameOrigins } from '$lib/server/game-origin';

export const handle: Handle = async ({ event, resolve }) => {
  const origins = gameOrigins(event.url);
  const host = event.request.headers.get('host');
  const readRequest = ['GET', 'HEAD'].includes(event.request.method);
  const gameAsset = event.route.id === '/game-assets/[source]/[id]/[checksum]/[...asset]';
  if (origins && host === origins.game.host) {
    if (readRequest && gameAsset) return resolve(event);
    if (readRequest && origins.game.hostname === 'localhost' && origins.web.hostname === '127.0.0.1') {
      redirect(307, `${origins.web.origin}${event.url.pathname}${event.url.search}`);
    }
    return new Response(null, { status: 404 });
  }
  if (origins && gameAsset) return new Response(null, { status: 404 });

  // Keep local HTTP requests on the configured origin, including links using localhost.
  if (env.ORIGIN && readRequest) {
    const origin = new URL(env.ORIGIN);
    if (origin.protocol === 'http:' && origin.hostname === '127.0.0.1' && host === `localhost:${origin.port || '80'}`) {
      redirect(307, `${origin.origin}${event.url.pathname}${event.url.search}`);
    }
  }
  return resolve(event);
};
