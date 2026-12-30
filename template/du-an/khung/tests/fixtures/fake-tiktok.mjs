/** Nạp trước server.cjs bằng --preload: thay TikTok thật bằng một phòng live điều khiển qua stdin. */
import { EventEmitter } from 'node:events';
import { plugin } from 'bun';
import { createInterface } from 'node:readline';

const real = await import('tiktok-live-connector');
let room = null;
let failures = 0; // số lần nối sắp tới sẽ thất bại

class FakeConnection extends EventEmitter {
  async connect() {
    if (failures > 0) {
      failures--;
      throw new Error('mạng chưa có lại');
    }
    this.roomId = 'phong-1';
    this.isConnected = true;
    room = this;
    this.emit(real.ControlEvent.CONNECTED, { roomId: this.roomId });
    return { roomId: this.roomId };
  }
  async disconnect() { this.isConnected = false; }
}

plugin({
  name: 'fake-tiktok',
  setup(build) {
    build.module('tiktok-live-connector', () => ({
      loader: 'object',
      exports: { ...real, TikTokLiveConnection: FakeConnection }
    }));
  }
});

createInterface({ input: process.stdin }).on('line', (line) => {
  const { event, data } = JSON.parse(line);
  if (event === 'DROP') {
    failures = data.failures ?? 0;
    room.isConnected = false;
    if (data.ended) room.emit(real.WebcastEvent.STREAM_END, { action: real.ControlAction.CONTROL_ACTION_STREAM_ENDED });
    room.emit(real.ControlEvent.DISCONNECTED, { code: 1006, reason: '' });
    return;
  }
  room.emit(real.WebcastEvent[event], data);
});
