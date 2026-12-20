import { json } from '@sveltejs/kit';
import { randomUUID } from 'node:crypto';
import { ApiError, configuredServer } from '$lib/server/api';
import { prepareBuild } from '$lib/server/game-build';
import { gameSource } from '$lib/server/game-source';
import { gameOrigins } from '$lib/server/game-origin';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, url }) => {
  try {
    const server = configuredServer();
    const { game } = await prepareBuild(server, params.id);
    const source = gameSource(server);
    const origins = gameOrigins(url);
    const path = `/game-assets/${source}/${game.id}/${game.checksum}/index.html`;
    return json({ url: origins ? new URL(path, origins.game).href : path, source, playId: randomUUID() });
  } catch (error) { return json({ message: error instanceof ApiError ? error.message : 'Không thể đọc build game.' }, { status: error instanceof ApiError ? error.status : 502 }); }
};
