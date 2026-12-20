import { env } from '$env/dynamic/private';

export const gameSandbox = 'allow-scripts allow-pointer-lock';

function parseOrigin(value: string, name: string) {
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol) || url.href !== `${url.origin}/`) {
    throw new Error(`${name} must be an HTTP(S) origin.`);
  }
  return url;
}

export function gameOrigins(requestUrl: URL) {
  if (env.GAMIGO_GAME_ORIGIN) {
    const web = parseOrigin(env.ORIGIN || '', 'ORIGIN');
    const game = parseOrigin(env.GAMIGO_GAME_ORIGIN, 'GAMIGO_GAME_ORIGIN');
    if (game.hostname === web.hostname) {
      throw new Error('GAMIGO_GAME_ORIGIN must use a different hostname from ORIGIN.');
    }
    return { web, game };
  }

  const url = env.ORIGIN ? new URL(env.ORIGIN) : requestUrl;
  if (url.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(url.hostname)) return;
  const web = new URL(url.origin);
  web.hostname = '127.0.0.1';
  const game = new URL(web.origin);
  game.hostname = 'localhost';
  return { web, game };
}
