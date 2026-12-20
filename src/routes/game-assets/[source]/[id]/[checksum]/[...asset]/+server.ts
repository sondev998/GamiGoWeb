import { lookup } from 'mime-types';
import { ApiError } from '$lib/server/api';
import { readAsset } from '$lib/server/game-build';
import { sourceServer } from '$lib/server/game-source';
import { adaptGameViewport } from '$lib/server/game-viewport';
import { gameOrigins, gameSandbox } from '$lib/server/game-origin';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, url }) => {
  const { source, id, checksum, asset } = params;
  try {
    const { body, size } = await readAsset(sourceServer(source), id, checksum, asset);
    const origins = gameOrigins(url);
    const prefix = `${origins?.game.origin ?? url.origin}/game-assets/${source}/${id}/${checksum}/`;
    const sandbox = origins ? `${gameSandbox} allow-same-origin` : gameSandbox;
    const frameAncestor = origins?.web.origin ?? "'self'";
    const contentType = lookup(asset) || 'application/octet-stream';
    const headers = new Headers({
      'Content-Type': contentType,
      'Content-Length': String(size),
      'Cache-Control': contentType === 'text/html' || contentType === 'application/xhtml+xml' || contentType === 'image/svg+xml' ? 'no-store' : 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': `sandbox ${sandbox}; default-src 'none'; script-src ${prefix} 'unsafe-inline' 'unsafe-eval' blob:; style-src ${prefix} 'unsafe-inline'; img-src ${prefix} data: blob:; media-src ${prefix} data: blob:; font-src ${prefix} data:; connect-src ${prefix}; worker-src ${prefix} blob:; frame-ancestors ${frameAncestor}; base-uri 'none'; form-action 'none'`
    });
    if (asset === 'index.html' && contentType === 'text/html') {
      const html = adaptGameViewport(await new Response(body).text());
      headers.delete('Content-Length');
      return new Response(html, { headers });
    }
    return new Response(body, { headers });
  } catch (error) { return new Response('Không thể tải tài nguyên game.', { status: error instanceof ApiError ? error.status : 502 }); }
};
