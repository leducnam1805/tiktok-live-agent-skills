'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { VOICE_GROUPS } = require('./viewer-voice.cjs');
const { trimMap } = require('./trim-map.cjs');

const FRAMEWORK_DIR = path.join(__dirname, '..');
const PROJECT_DIR = path.join(FRAMEWORK_DIR, '..');

/** Nhịp đọc: càng nhỏ càng chậm và trầm, 1 là giọng gốc. */
const readPace = (value) => Math.round(Math.min(1.1, Math.max(0.8, Number(value) || 1)) * 100) / 100;

/** Giữ tiến trình Python tạo giọng đọc và xếp các câu cần tạo. */
class ZeroTTSManager {
  /**
   * @param {{cacheDir:string, host:{voice:string, pace:number}, settings:() => object, notify:(method:string, params:object) => void}} options
   *   settings: giọng và nhịp người trực đã chỉnh ở trang quản trị
   */
  constructor({ cacheDir, host, settings, notify }) {
    this.cacheDir = cacheDir;
    this.settings = settings;
    this.notify = notify;
    this.defaultVoice = host.voice;
    this.defaultPace = readPace(process.env.HOST_PACE || host.pace);
    this.proc = null;
    this.ready = false;
    this.status = 'starting';
    this.voice = this.defaultVoice;
    this.voices = [this.defaultVoice];
    this.model = 'zeroweight-ai/ZeroTTS';
    this.pending = new Map();
    this.inflight = new Map();
    this.finished = new Map(); // câu đã tạo giọng -> kết quả của worker
    this.reqCounter = 0;
    this.buffer = '';
    if (process.env.DISABLE_ZEROTTS_WORKER === '1') {
      this.status = 'disabled';
      return;
    }
    this.startWorker();
  }

  resolvePythonBin() {
    const chosen = process.env.TTS_PYTHON; // dùng lại môi trường Python của dự án khác; thường ghi trong file .env
    if (chosen && (!/[\\/]/.test(chosen) || fs.existsSync(chosen))) return chosen;
    if (chosen) console.warn(`[ZeroTTS] Không thấy ${chosen} (TTS_PYTHON), thử tìm Python khác.`);
    const onWindows = process.platform === 'win32';
    const venvPy = onWindows
      ? path.join(PROJECT_DIR, '.venv', 'Scripts', 'python.exe')
      : path.join(PROJECT_DIR, '.venv', 'bin', 'python');
    if (fs.existsSync(venvPy)) return venvPy;
    return onWindows ? 'python' : 'python3';
  }

  startWorker() {
    const pyBin = this.resolvePythonBin();
    const scriptPath = path.join(FRAMEWORK_DIR, 'tts_worker.py');
    console.log(`[ZeroTTS] Khởi chạy worker với ${pyBin} (giọng mặc định: ${this.defaultVoice})...`);

    this.status = 'loading';
    this.proc = spawn(pyBin, [scriptPath], {
      cwd: PROJECT_DIR,
      env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1', TTS_CACHE_DIR: this.cacheDir },
      stdio: ['pipe', 'pipe', 'pipe']
    });

    this.proc.stdout.on('data', (chunk) => {
      this.buffer += chunk.toString('utf8');
      let lines = this.buffer.split('\n');
      this.buffer = lines.pop() || '';
      for (const line of lines) {
        if (!line.trim()) continue;
        this.handleWorkerLine(line.trim());
      }
    });

    this.proc.stderr.on('data', (chunk) => {
      const msg = chunk.toString('utf8').trim();
      if (msg) console.log(`[ZeroTTS stderr] ${msg}`);
    });

    this.proc.on('error', (err) => {
      console.warn(`[ZeroTTS] Không chạy được ${pyBin}: ${err.message}. Live vẫn chạy, chỉ không có giọng đọc.`);
      this.ready = false;
      this.status = 'stopped';
    });

    this.proc.on('exit', (code) => {
      console.warn(`[ZeroTTS] Worker thoát với mã ${code}`);
      this.ready = false;
      this.status = 'stopped';
      for (const [, item] of this.pending) {
        clearTimeout(item.timer);
        item.resolve({ ok: false, error: 'ZeroTTS worker exited' });
      }
      this.pending.clear();
    });
  }

  handleWorkerLine(line) {
    try {
      const msg = JSON.parse(line);
      if (msg.type === 'status') {
        this.status = msg.status;
        this.model = msg.model || this.model;
        this.notify('tts.status', this.getStatus());
      } else if (msg.type === 'ready') {
        this.ready = true;
        this.status = 'ready';
        this.voice = msg.voices?.includes(this.defaultVoice) ? this.defaultVoice : msg.voice;
        this.voices = msg.voices || [this.defaultVoice];
        this.model = msg.model || this.model;
        console.log(`[ZeroTTS] Sẵn sàng sau ${msg.loadSec}s! Giọng: ${this.voice} (${this.voices.join(', ')})`);
        this.notify('tts.status', this.getStatus());
      } else if (msg.type === 'result' && msg.id != null) {
        const entry = this.pending.get(msg.id);
        if (entry) {
          clearTimeout(entry.timer);
          this.pending.delete(msg.id);
          entry.resolve(msg);
        }
      } else if (msg.type === 'error') {
        console.error('[ZeroTTS Error]', msg.error);
        this.status = 'error';
        this.notify('tts.status', this.getStatus());
      }
    } catch (err) {
      console.log('[ZeroTTS stdout]', line);
    }
  }

  /** Giọng đang chọn cho nhân vật chính. */
  get hostVoice() { return this.settings().ttsVoice || this.defaultVoice; }
  get pace() { return this.settings().ttsPace ?? this.defaultPace; }

  getStatus() {
    return {
      ready: this.ready,
      status: this.status,
      engine: 'ZeroTTS (zeroweight-ai/ZeroTTS)',
      voice: this.settings().ttsVoice || this.voice,
      voices: this.voices,
      pace: this.pace,
      defaultVoice: this.defaultVoice,
      groups: VOICE_GROUPS,
      defaultPace: this.defaultPace,
      model: this.model
    };
  }

  synthesize(text, voiceOverride, paceOverride) {
    const cleanText = String(text || '').trim();
    if (!cleanText) return Promise.resolve({ ok: false, error: 'Empty text' });
    const voice = (voiceOverride || this.hostVoice).toLowerCase();
    const pace = paceOverride ? readPace(paceOverride) : this.pace;
    const dedupKey = `${voice}::${pace}::${cleanText}`;

    if (this.inflight.has(dedupKey)) {
      return this.inflight.get(dedupKey);
    }
    // Worker làm từng câu một, nên câu đã có sẵn mà hỏi lại worker thì phải đợi câu đang tạo dở.
    const finished = this.finished.get(dedupKey);
    if (finished && fs.existsSync(path.join(this.cacheDir, finished.file))) return Promise.resolve(finished);

    const promise = new Promise((resolve) => {
      if (!this.proc || !this.ready) {
        return resolve({ ok: false, error: `ZeroTTS đang ở trạng thái: ${this.status}` });
      }
      const id = ++this.reqCounter;
      const timer = setTimeout(() => {
        this.pending.delete(id);
        resolve({ ok: false, error: 'ZeroTTS synthesis timeout' });
      }, 30000);

      this.pending.set(id, { resolve, timer });
      const payload = JSON.stringify({ id, text: cleanText, voice, pace }) + '\n';
      this.proc.stdin.write(payload);
    }).then((result) => {
      if (result.ok && result.file) {
        this.finished.set(dedupKey, result);
        trimMap(this.finished, 2000);
      }
      return result;
    }).finally(() => {
      this.inflight.delete(dedupKey);
    });

    this.inflight.set(dedupKey, promise);
    return promise;
  }
}

module.exports = { ZeroTTSManager, readPace };
