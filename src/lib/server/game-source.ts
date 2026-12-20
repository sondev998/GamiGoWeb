import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { env } from '$env/dynamic/private';
import { configuredServer, ApiError } from './api';

const secret = env.GAMIGO_SOURCE_SECRET || randomBytes(32);

function signature(value: string) { return createHmac('sha256', secret).update(value).digest('base64url'); }

export function gameSource(server: string) {
  const value = Buffer.from(server).toString('base64url');
  return `${value}.${signature(value)}`;
}

export function sourceServer(source: string) {
  const [value, mac, extra] = source.split('.');
  if (!value || value.length > 700 || !/^[A-Za-z0-9_-]+$/.test(value) || !mac || !/^[A-Za-z0-9_-]{43}$/.test(mac) || extra !== undefined || !timingSafeEqual(Buffer.from(mac), Buffer.from(signature(value)))) throw new ApiError(404, 'Nguồn game không hợp lệ.');
  const server = configuredServer();
  if (Buffer.from(value, 'base64url').toString('utf8') !== server) throw new ApiError(404, 'Ngu?n game kh?ng h?p l?.');
  return server;
}
