import { createHash } from 'node:crypto';
import { Readable } from 'node:stream';
import yauzl, { type Entry, type ZipFile } from 'yauzl';
import { apiResponse, catalog, ApiError } from './api';
import type { Game } from '$lib/types';

const MB = 1024 * 1024;
const MAX_DOWNLOAD = 100 * MB;
const MAX_CACHE = 160 * MB;
const TTL = 10 * 60 * 1000;

type Build = { game: Game; bytes: Buffer; entries: Map<string, Entry>; used: number };
const builds = new Map<string, Build>();
const pending = new Map<string, Promise<Build>>();

function openZip(bytes: Buffer): Promise<ZipFile> {
  return new Promise((resolve, reject) => yauzl.fromBuffer(bytes, { lazyEntries: true, autoClose: false, strictFileNames: true, validateEntrySizes: true }, (error, zip) => error ? reject(error) : resolve(zip)));
}

async function readEntries(bytes: Buffer) {
  const zip = await openZip(bytes);
  try {
    return await new Promise<Map<string, Entry>>((resolve, reject) => {
      const entries = new Map<string, Entry>();
      let total = 0;
      zip.on('error', reject);
      zip.on('entry', (entry: Entry) => {
        const name = entry.fileName;
        total += entry.uncompressedSize;
        const unsafe = name.includes('\\') || name.includes('\0') || name.startsWith('/') || /^[a-z]:/i.test(name) || name.split('/').includes('..') || name.split('/').includes('.') || entries.has(name);
        const mode = (entry.externalFileAttributes >>> 16) & 0xf000;
        if (unsafe || (entry.generalPurposeBitFlag & 1) || mode === 0xa000 || total > 500 * MB || entries.size >= 10000 || entry.uncompressedSize / Math.max(1, entry.compressedSize) > 1000) {
          reject(new ApiError(422, 'Build game chứa dữ liệu ZIP không hợp lệ.'));
          return;
        }
        entries.set(name, entry);
        zip.readEntry();
      });
      zip.on('end', () => entries.get('index.html')?.uncompressedSize ? resolve(entries) : reject(new ApiError(422, 'Build game thiếu index.html.')));
      zip.readEntry();
    });
  } finally { zip.close(); }
}

function key(server: string, id: string, checksum: string) { return `${server}/${id}/${checksum}`; }

function trimCache(bytesNeeded: number) {
  const now = Date.now();
  for (const [id, build] of builds) if (now - build.used > TTL) builds.delete(id);
  let size = [...builds.values()].reduce((sum, build) => sum + build.bytes.length, 0);
  for (const [id, build] of [...builds.entries()].sort((a,b) => a[1].used - b[1].used)) {
    if (size + bytesNeeded <= MAX_CACHE) break;
    builds.delete(id);
    size -= build.bytes.length;
  }
}

async function downloadBuild(server: string, game: Game): Promise<Build> {
  if (!/^[a-f0-9-]{36}$/i.test(game.id) || !/^[a-f0-9]{64}$/.test(game.checksum) || !Number.isSafeInteger(game.archiveSize) || game.archiveSize < 1 || game.archiveSize > MAX_DOWNLOAD) {
    throw new ApiError(422, 'Thông tin build không hợp lệ.');
  }
  const response = await apiResponse(server, `/api/games/${game.id}/archive`);
  if (!response.ok || !response.body) throw new ApiError(502, 'Không thể tải build game.');
  const bytes = Buffer.alloc(game.archiveSize);
  const hash = createHash('sha256');
  const reader = response.body.getReader();
  let offset = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (offset + value.length > bytes.length) throw new ApiError(422, 'Kích thước build không khớp.');
      bytes.set(value, offset);
      hash.update(value);
      offset += value.length;
    }
  } finally { await reader.cancel().catch(() => {}); reader.releaseLock(); }
  if (offset !== bytes.length || hash.digest('hex') !== game.checksum) throw new ApiError(409, 'Build đã thay đổi hoặc tải xuống bị lỗi. Vui lòng thử lại.');
  const entries = await readEntries(bytes);
  trimCache(bytes.length);
  const build = { game, bytes, entries, used: Date.now() };
  builds.set(key(server, game.id, game.checksum), build);
  return build;
}

export async function prepareBuild(server: string, id: string, checksum?: string): Promise<Build> {
  if (!/^[a-f0-9-]{36}$/i.test(id)) throw new ApiError(404, 'Không tìm thấy game.');
  if (checksum) {
    const cached = builds.get(key(server, id, checksum));
    if (cached && Date.now() - cached.used < TTL) { cached.used = Date.now(); return cached; }
  }
  const game = (await catalog(server)).find(game => game.id === id && (!checksum || game.checksum === checksum));
  if (!game) throw new ApiError(404, 'Không tìm thấy build game.');
  const cacheKey = key(server, id, game.checksum);
  const cached = builds.get(cacheKey);
  if (cached) { cached.used = Date.now(); return cached; }
  const existing = pending.get(cacheKey);
  if (existing) return existing;
  if (pending.size >= 2) throw new ApiError(503, 'Máy chủ đang chuẩn bị nhiều game. Vui lòng thử lại.');
  const task = downloadBuild(server, game).finally(() => pending.delete(cacheKey));
  pending.set(cacheKey, task);
  return task;
}

export async function readAsset(server: string, id: string, checksum: string, filename: string) {
  if (!/^[a-f0-9]{64}$/.test(checksum)) throw new ApiError(404, 'Không tìm thấy tài nguyên.');
  const build = await prepareBuild(server, id, checksum);
  const entry = build.entries.get(filename);
  if (!entry || filename.endsWith('/')) throw new ApiError(404, 'Không tìm thấy tài nguyên.');
  const zip = await openZip(build.bytes);
  const stream = await new Promise<Readable>((resolve, reject) => zip.openReadStream(entry, (error, stream) => error ? reject(error) : resolve(stream))).catch(error => { zip.close(); throw error; });
  stream.once('close', () => zip.close());
  stream.once('end', () => zip.close());
  return { body: Readable.toWeb(stream) as ReadableStream<Uint8Array>, size: entry.uncompressedSize };
}
