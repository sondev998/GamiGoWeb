import { json } from '@sveltejs/kit';
import { randomUUID } from 'node:crypto';
import { ApiError, selectedServer } from '$lib/server/api';
import { prepareBuild } from '$lib/server/game-build';
import { gameSource } from '$lib/server/game-source';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, cookies }) => {
  try {
    const server = selectedServer(cookies);
    const { game } = await prepareBuild(server, params.id);
    const source = gameSource(server);
    return json({ url: `/game-assets/${source}/${game.id}/${game.checksum}/index.html`, source, playId: randomUUID() });
  } catch (error) { return json({ message: error instanceof ApiError ? error.message : 'Không thể đọc build game.' }, { status: error instanceof ApiError ? error.status : 502 }); }
};
