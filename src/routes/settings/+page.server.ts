import { fail, redirect } from '@sveltejs/kit';
import { allowedServer, api, ApiError, catalog, serverCookie } from '$lib/server/api';
import type { Actions } from './$types';

export const actions: Actions = {
  save: async ({ request, cookies }) => {
    const form = await request.formData();
    const value = String(form.get('serverUrl') || '').trim();
    try {
      const server = allowedServer(value);
      const signal = AbortSignal.timeout(10_000);
      const health = await api<{ status: string }>(server, '/api/health', { signal });
      if (health.status !== 'ok') throw new ApiError(502, 'Máy chủ GamiGo chưa sẵn sàng.');
      await catalog(server, signal);
      cookies.set(serverCookie, server, { path: '/', httpOnly: true, sameSite: 'strict', maxAge: 365 * 86400 });
    } catch (error) {
      return fail(error instanceof ApiError && error.status < 500 ? error.status : 502, { serverUrl: value, message: (error as Error).message });
    }
    redirect(303, '/');
  },
  reset: ({ cookies }) => {
    cookies.delete(serverCookie, { path: '/' });
    redirect(303, '/');
  }
};
