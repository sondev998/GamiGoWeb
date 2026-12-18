import { defaultServer, selectedServer } from '$lib/server/api';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ cookies }) => ({ serverUrl: selectedServer(cookies), defaultServer: defaultServer() });
