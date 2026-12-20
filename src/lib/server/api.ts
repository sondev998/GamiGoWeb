import { env } from '$env/dynamic/private';
import type { Game } from '$lib/types';

const deployedServer = 'https://gamigodasboard.onrender.com';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

function normalizeServer(value: string) {
  try {
    const url = new URL(value.trim());
    if (value.length > 512 || !['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error();
    return url.origin;
  } catch { throw new ApiError(400, 'Nhập URL máy chủ hợp lệ, gồm http:// hoặc https:// và không có đường dẫn.'); }
}

export function configuredServer() { return normalizeServer(env.GAMIGO_API_URL || deployedServer); }

export function apiUrl(path: string, server: string) {
  const base = new URL(server);
  const url = new URL(path, base);
  if (!['http:', 'https:'].includes(base.protocol) || url.origin !== base.origin || url.username || url.password) {
    throw new ApiError(502, 'Địa chỉ máy chủ game không hợp lệ.');
  }
  return url;
}

export async function apiResponse(server: string, path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  try {
    return await fetch(apiUrl(path, server), { ...options, headers, redirect: 'error', signal: options.signal || AbortSignal.timeout(120_000) });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(503, 'Không thể kết nối máy chủ GamiGo. Vui lòng thử lại.');
  }
}

export async function api<T>(server: string, path: string, options?: RequestInit): Promise<T> {
  const response = await apiResponse(server, path, options);
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new ApiError(response.ok ? 502 : response.status, data?.message || 'Máy chủ trả về dữ liệu không hợp lệ.');
  return data as T;
}

export async function catalog(server: string, signal?: AbortSignal): Promise<Game[]> {
  const { games } = await api<{ games: Game[] }>(server, '/api/games', { signal });
  if (!Array.isArray(games)) throw new ApiError(502, 'Máy chủ không trả về danh sách game hợp lệ.');
  return games.filter(game => game.status !== 'Archived');
}
