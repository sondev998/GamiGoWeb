import { error } from '@sveltejs/kit';
import { catalog, configuredServer } from '$lib/server/api';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
  const game = (await catalog(configuredServer())).find(game => game.id === params.id);
  if (!game) error(404, 'Không tìm thấy game.');
  return { game };
};
