import { json } from '@sveltejs/kit';
import { api, ApiError } from '$lib/server/api';
import { sourceServer } from '$lib/server/game-source';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, request }) => {
  if (!/^[a-f0-9-]{36}$/i.test(params.id)) return json({ message: 'Game không hợp lệ.' }, { status: 400 });
  const data = await request.json().catch(() => null);
  if (typeof data?.id !== 'string' || !/^[a-f0-9-]{36}$/i.test(data.id) || typeof data.source !== 'string') return json({ message: 'Lượt chơi không hợp lệ.' }, { status: 400 });
  try {
    const result = await api(sourceServer(data.source), `/api/games/${params.id}/plays`, { method: 'POST', body: JSON.stringify({ id: data.id }) });
    return json(result);
  } catch (error) { return json({ message: (error as Error).message }, { status: error instanceof ApiError ? error.status : 502 }); }
};
