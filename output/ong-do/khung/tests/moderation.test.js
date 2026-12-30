import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import moderation from '../lib/moderation.cjs';
import blockList from '../lib/block-list.cjs';

const { moderate } = moderation;
const { BlockList } = blockList;
const actionOf = (comment) => moderate(comment)?.action ?? null;

describe('lọc bình luận', () => {
  it('khóa lời tục, chửi bới, thù ghét, đe dọa', () => {
    for (const comment of ['địt mẹ mày', 'xin chữ lồn', 'đm ông đồ', 'ĐCM', 'đẹp vcl', 'dit me may', 'con cac', 'Thằng chó này', 'ông đồ ngu', 'đồ óc chó',
      'chó đẻ', 'tao giết mày', 'fuck you', 'nigga', 'cởi đồ đi em', 'thằng bê đê']) {
      expect({ comment, action: actionOf(comment) }).toEqual({ comment, action: 'lock' });
    }
    expect(moderate('tao giết mày').label).toBe('Đe dọa');
  });

  it('nhận ra cách viết lách', () => {
    for (const comment of ['đ.ị.t', 'l ồ n', 'địtttt', 'LỒNNN', 'l0z', 'vãilồn', 'c\u200Bặc', 'đ!t mẹ', 'đ.m', 'v.c.l', '𝐟𝐮𝐜𝐤']) {
      expect({ comment, action: actionOf(comment) }).toEqual({ comment, action: 'lock' });
    }
  });

  it('không bắt nhầm lời thường', () => {
    for (const comment of ['xin chữ lồng đèn', 'mong tôi cười nhiều hơn', 'cho con đi cưới vợ', 'chuc me may man', 'xin chu cho con cac chau', 'con chao cac ban', 'mua lon bia',
      'nhà em bán hạt óc chó', 'con chó nhà em ốm, xin chữ bình an', 'shop đồ chó mèo xin chữ lộc', 'ông đồ mọi việc hanh thông', 'cho con mọi điều tốt lành', 'con ngu quá xin chữ trí tuệ',
      'buổi tối vui vẻ', 'an buoi sang', 'chồng con bỏ lô đề', 'mong không bị lừa đảo', 'dù mẹ đau ốm', 'deo kinh', 'xin chữ "xxx"', 'cầu cho em đẻ dễ', 'cau cho de', 'xin chữ Đức', 'dm em nhé', 'vú sữa']) {
      expect({ comment, action: actionOf(comment) }).toEqual({ comment, action: null });
    }
  });

  it('quảng cáo và từ nhiều nghĩa thì chỉ bỏ qua, không khóa', () => {
    for (const comment of ['nhà cái uy tín', 'chơi tài xỉu không', 'vào telegram nhé', 'đẹp vl']) {
      expect({ comment, action: actionOf(comment) }).toEqual({ comment, action: 'drop' });
    }
  });
});

describe('danh sách nick bị khóa', () => {
  let dir;
  beforeAll(() => { dir = mkdtempSync(path.join(tmpdir(), 'khoa-nick-')); });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('giữ qua lần chạy sau, nhận ra người đổi @tên, và mở khóa được', () => {
    const file = path.join(dir, 'a.json');
    new BlockList(file).lock({ uniqueId: '@Xau.Tinh', userId: '7', name: 'Xấu', reason: 'Chửi bới', comment: 'x' });
    const list = new BlockList(file);
    expect(list.has({ uniqueId: 'xau.tinh' })).toBe(true);
    expect(list.has({ uniqueId: 'ten_moi', userId: '7' })).toBe(true);
    expect(list.has({ uniqueId: '', userId: '' })).toBe(false);
    expect(list.unlock('xau.tinh')).toBe(true);
    expect(new BlockList(file).has({ uniqueId: 'xau.tinh' })).toBe(false);
  });

  it('bình luận cũ được gửi lại không khóa người đã được mở, bình luận mới thì có', () => {
    let time = 1000;
    const list = new BlockList(path.join(dir, 'b.json'), { now: () => time });
    list.lock({ uniqueId: 'a', reason: 'x' });
    time = 2000;
    list.unlock('a');
    expect(list.lock({ uniqueId: 'a', reason: 'x', at: 900 })).toBe(null);
    expect(list.lock({ uniqueId: 'a', reason: 'x', at: 2500 })).toBeTruthy();
  });

  it('file hỏng thì giữ lại bản cũ và vẫn chạy', () => {
    const file = path.join(dir, 'c.json');
    writeFileSync(file, '{hỏng');
    expect(new BlockList(file).users).toEqual([]);
    expect(existsSync(`${file}.hong`)).toBe(true);
  });
});
