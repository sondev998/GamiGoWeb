export type Game = {
  id: string;
  title: string;
  description: string;
  category: string;
  iconUrl: string;
  archiveUrl: string;
  archiveSize: number;
  checksum: string;
  version: string;
  createdAt: string;
  playCount: number;
  playerCount: number;
  status: string;
};

export const iconPath = (path: string) => `/media${path}?v=2`;
export const searchKey = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ', 'd').trim();
export const count = (value: number) => new Intl.NumberFormat('vi-VN').format(value);
