import { catalog, configuredServer } from '$lib/server/api';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  try {
    const games = await catalog(configuredServer());
    const newest = [...games].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id)).slice(0, 4);
    const popular = [...games].sort((a, b) => b.playCount - a.playCount || b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id)).slice(0, 5);
    return { newest, popular, error: '' };
  } catch (error) { return { newest: [], popular: [], error: (error as Error).message }; }
};
