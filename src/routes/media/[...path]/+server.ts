import { apiResponse, selectedServer } from '$lib/server/api';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, cookies }) => {
  if (!/^uploads\/[a-f0-9-]{36}\/icon(?:-[a-f0-9-]{36})?\.(?:png|jpg|webp)$/i.test(params.path)) return new Response(null, { status: 404 });
  try {
    const response = await apiResponse(selectedServer(cookies), '/' + params.path);
    if (!response.ok) return new Response(null, { status: response.status });
    const type = response.headers.get('content-type') || '';
    if (!/^image\/(png|jpeg|webp)(?:;|$)/.test(type)) return new Response(null, { status: 502 });
    return new Response(response.body, { headers: { 'Content-Type': type, 'Cache-Control': 'private, no-cache', 'X-Content-Type-Options': 'nosniff' } });
  } catch { return new Response(null, { status: 503 }); }
};
