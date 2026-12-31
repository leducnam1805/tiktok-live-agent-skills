import { afterEach, beforeEach, expect, it } from 'bun:test';
import { mkdtempSync, readdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import cache from '../lib/tts-cache.cjs';

let dir;
beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'giong-'));
  ['cu.wav', 'vua.wav', 'moi.wav', 'ghi-chu.txt'].forEach((name, i) => {
    writeFileSync(path.join(dir, name), 'x'.repeat(100));
    utimesSync(path.join(dir, name), 1000 + i, 1000 + i);
  });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

it('chưa quá mức thì không xóa gì', () => {
  expect(cache.trimCache(dir, 300)).toBe(0);
  expect(readdirSync(dir)).toHaveLength(4);
});

it('quá mức thì xóa câu lâu không dùng nhất, không đụng file khác', () => {
  expect(cache.trimCache(dir, 150)).toBe(2);
  expect(readdirSync(dir).sort()).toEqual(['ghi-chu.txt', 'moi.wav']);
});

it('thư mục không đọc được thì server vẫn chạy', () => {
  expect(cache.trimCache(path.join(dir, 'khong-co'), 0)).toBe(0);
});
