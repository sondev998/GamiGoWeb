import { catalog, selectedServer } from '$lib/server/api';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, cookies }) => {
  const query = url.searchParams.get('q') || '';
  const sort = url.searchParams.get('sort') === 'popular' ? 'popular' : 'newest';
  try { return { games: await catalog(selectedServer(cookies)), query, sort, error: '' }; }
  catch (error) { return { games: [], query, sort, error: (error as Error).message }; }
};
