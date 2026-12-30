import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { Database } from 'bun:sqlite';
import { EventEmitter } from 'node:events';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { LiveHistory } = require('../lib/live-history.cjs');

const user = { id: '42', displayId: 'minh.tam', nickname: 'Minh Tâm' };
const message = (msgId, rest = {}) => ({
  common: { msgId, createTime: '1798378000000' }, user, ...rest
});
const rose = (msgId, repeatCount, rest = {}) => message(msgId, {
  giftId: '5655', gift: { name: 'Rose', diamondCount: 1, type: 1 },
  groupId: '900', repeatCount, repeatEnd: 0, ...rest
});

let dir;
let file;
let history;

function connect(roomId = 'room-1', isActive) {
  const connection = Object.assign(new EventEmitter(), { roomId, isConnected: true, isConnecting: false });
  history.attach(connection, 'chua_online', isActive);
  return connection;
}
const rows = (sql) => history.db.query(sql).all();

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'live-history-'));
  file = path.join(dir, 'data', 'live-history.sqlite');
  history = new LiveHistory(file, { now: () => 1798379000000 });
});
afterEach(() => {
  history.close();
  rmSync(dir, { recursive: true, force: true });
});

describe('Live history', () => {
  it('stores comments with their author and TikTok timestamp', () => {
    connect().emit('chat', message('1', { content: 'Cầu bình an 🙏' }));
    expect(rows('SELECT * FROM events')).toMatchObject([{
      type: 'comment', comment: 'Cầu bình an 🙏', user_id: '42',
      unique_id: 'minh.tam', nickname: 'Minh Tâm', created_at: 1798378000000
    }]);
  });

  it('ignores messages replayed after reconnecting to the same live', () => {
    const first = connect();
    first.emit('chat', message('1', { content: 'a' }));
    first.emit('disconnected', {});
    expect(rows('SELECT ended_at FROM sessions')).toEqual([{ ended_at: 1798379000000 }]);

    const second = connect();
    second.emit('chat', message('1', { content: 'a' }));
    second.emit('chat', message('2', { content: 'b' }));
    expect(rows('SELECT comment FROM events ORDER BY id')).toEqual([{ comment: 'a' }, { comment: 'b' }]);
    expect(rows('SELECT ended_at FROM sessions')).toEqual([{ ended_at: null }]);
  });

  it('keeps one row per gift combo, across repeats, reconnects and restarts', () => {
    const connection = connect();
    connection.emit('gift', rose('1', 1));
    connection.emit('gift', rose('2', 4));
    history.close();
    history = new LiveHistory(file);
    const reconnected = connect();
    reconnected.emit('gift', rose('3', 5));
    reconnected.emit('gift', rose('4', 5, { repeatEnd: 1 }));
    reconnected.emit('gift', rose('2', 4));
    reconnected.emit('gift', rose('5', 2, { groupId: '901' }));
    expect(rows('SELECT gift_name, quantity, coins FROM events ORDER BY id')).toEqual([
      { gift_name: 'Rose', quantity: 5, coins: 5 },
      { gift_name: 'Rose', quantity: 2, coins: 2 }
    ]);
  });

  it('counts a combo without a group id once, from its final message', () => {
    const connection = connect();
    connection.emit('gift', rose('1', 2, { groupId: '0' }));
    connection.emit('gift', rose('2', 3, { groupId: '0', repeatEnd: 1 }));
    expect(rows('SELECT quantity FROM events')).toEqual([{ quantity: 3 }]);
  });

  it('stores separate non-combo gifts separately', () => {
    const connection = connect();
    const gift = { giftId: '7', gift: { name: 'Lion', diamondCount: 29999, type: 2 }, repeatCount: 1 };
    connection.emit('gift', message('1', gift));
    connection.emit('gift', message('2', gift));
    expect(rows('SELECT SUM(coins) AS coins, COUNT(*) AS n FROM events')).toEqual([{ coins: 59998, n: 2 }]);
  });

  it('stores likes uncapped, social actions, joins and viewer counts', () => {
    const connection = connect();
    connection.emit('like', message('1', { count: 40 }));
    connection.emit('follow', message('2'));
    connection.emit('social', message('3', { action: '3' }));
    connection.emit('member', message('4'));
    connection.emit('roomUser', { common: { msgId: '5' }, total: '120' });
    expect(rows('SELECT type, quantity FROM events ORDER BY id')).toEqual([
      { type: 'like', quantity: 40 },
      { type: 'follow', quantity: null },
      { type: 'share', quantity: null },
      { type: 'join', quantity: null },
      { type: 'viewers', quantity: 120 }
    ]);
  });

  it('records nothing for a connection the server has replaced', () => {
    connect('room-1', () => false).emit('chat', message('1', { content: 'a' }));
    expect(rows('SELECT * FROM sessions')).toEqual([]);
  });

  it('never throws into the live when storage fails', () => {
    const connection = connect();
    history.db.exec('DROP TABLE events');
    expect(() => connection.emit('chat', message('1', { content: 'a' }))).not.toThrow();

    const blocker = path.join(dir, 'not-a-folder');
    writeFileSync(blocker, '');
    const broken = new LiveHistory(path.join(blocker, 'x.sqlite'));
    expect(broken.db).toBeNull();
    expect(() => broken.attach(new EventEmitter(), 'x')).not.toThrow();
  });

  it('writes a file other tools can open while the server is running', () => {
    connect().emit('chat', message('1', { content: 'a' }));
    const reader = new Database(file, { readonly: true });
    expect(reader.query('SELECT COUNT(*) AS n FROM events').get()).toEqual({ n: 1 });
    reader.close();
  });

  it('che thông tin riêng trước khi lưu, theo keepText của chủ đề', () => {
    history.keepText = (text) => text.replace(/\d/g, '*');
    connect().emit('chat', message('1', { content: 'biển 29A 12345' }));
    expect(rows('SELECT comment FROM events')).toEqual([{ comment: 'biển **A *****' }]);
  });
});
