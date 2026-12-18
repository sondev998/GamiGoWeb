import { error } from '@sveltejs/kit';
import { catalog, selectedServer } from '$lib/server/api';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, cookies }) => {
  const game = (await catalog(selectedServer(cookies))).find(game => game.id === params.id);
  if (!game) error(404, 'Không tìm thấy game.');
  return { game };
};
