/**
 * LiveAudio
 * - Nhạc nền: Phát lặp bản nhạc của chủ đề, tự động hạ nhỏ âm lượng (ducking) khi có giọng đọc để không bị đè tiếng hay rè/xước.
 * - Hiệu ứng: trống, đóng triện, và hai viên gạch playThump, playRustle để chủ đề ghép tiếng riêng.
 * - Giọng đọc: Hàng đợi ZeroTTS phát tuần tự mượt mà.
 */
class LiveAudio {
  /** @param {{musicUrl?:string}} options bản nhạc nền của chủ đề; trống thì không có nhạc */
  constructor({ musicUrl = '' } = {}) {
    this.musicUrl = musicUrl;
    this.ctx = null;
    this.sfxEnabled = localStorage.getItem('live_sfx_enabled') !== 'false';
    this.sfxVolume = Math.max(0, Math.min(1, Number(localStorage.getItem('live_sfx_vol') ?? 0.8) || 0));
    this.sfxGain = null;
    this.bgMusicEnabled = true;
    this.ttsEnabled = true;

    // Nhạc nền: mặc định 65%, cho phép chỉnh trực tiếp 0% - 100%
    const savedMusicVol = parseFloat(localStorage.getItem('live_music_vol'));
    const savedTtsVol = parseFloat(localStorage.getItem('live_tts_vol'));
    this.bgBaseVolume = Number.isFinite(savedMusicVol) ? Math.max(0, Math.min(1, savedMusicVol)) : 0.65;
    this.ttsVolume = Number.isFinite(savedTtsVol) ? Math.max(0, Math.min(1, savedTtsVol)) : 0.95;

    this.musicGain = null;
    this.musicSource = null;
    this.musicLoading = null;
    this.musicDucked = false;
    this.ttsQueue = [];
    this.ttsPlaying = false;
    this.currentAudio = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    // Route every synthesized SFX through one shared dynamics stage. Several
    // layered sounds (e.g. a drum over the brush) can
    // otherwise sum above full scale when effects overlap.
    if (!this.sfxOutput) {
      if (typeof this.ctx.createDynamicsCompressor === 'function') {
        this.sfxOutput = this.ctx.createDynamicsCompressor();
        this.sfxOutput.threshold.setValueAtTime(-8, this.ctx.currentTime);
        this.sfxOutput.knee.setValueAtTime(12, this.ctx.currentTime);
        this.sfxOutput.ratio.setValueAtTime(10, this.ctx.currentTime);
        this.sfxOutput.attack.setValueAtTime(0.003, this.ctx.currentTime);
        this.sfxOutput.release.setValueAtTime(0.22, this.ctx.currentTime);
        this.sfxOutput.connect(this.ctx.destination);
      } else {
        this.sfxOutput = this.ctx.destination;
      }
    }
    if (!this.sfxGain) {
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.connect(this.sfxOutput);
    }
    this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? this.sfxVolume : 0, this.ctx.currentTime, 0.025);
    if (this.bgMusicEnabled) {
      this.startMusic();
    }
    return this.ctx;
  }

  // --------------------------------------------------------------------------
  // 1. NHẠC NỀN (TỰ HẠ NHỎ KHI CÓ GIỌNG ĐỌC)
  // --------------------------------------------------------------------------
  getDuckedVolume() {
    return this.bgBaseVolume * 0.35;
  }

  setMusicVolume(vol) {
    const v = Math.max(0, Math.min(1, Number(vol)));
    if (!Number.isFinite(v)) return;
    this.bgBaseVolume = v;
    try {
      localStorage.setItem('live_music_vol', String(v));
    } catch (_) {}
    this.applyMusicVolume();
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
    try { localStorage.setItem('live_sfx_enabled', String(this.sfxEnabled)); } catch (_) {}
    if (this.ctx && this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? this.sfxVolume : 0, this.ctx.currentTime, 0.025);
    }
  }

  setSfxVolume(vol) {
    const value = Number(vol);
    if (!Number.isFinite(value)) return;
    this.sfxVolume = Math.max(0, Math.min(1, value));
    try { localStorage.setItem('live_sfx_vol', String(this.sfxVolume)); } catch (_) {}
    if (this.ctx && this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(this.sfxEnabled ? this.sfxVolume : 0, this.ctx.currentTime, 0.025);
    }
  }

  setTtsVolume(vol) {
    const v = Math.max(0, Math.min(1, Number(vol)));
    if (!Number.isFinite(v)) return;
    this.ttsVolume = v;
    try {
      localStorage.setItem('live_tts_vol', String(v));
    } catch (_) {}
    if (this.currentAudio) {
      this.currentAudio.volume = this.ttsVolume;
    }
  }

  /** Gọi lại nhiều lần cũng chỉ có một bản nhạc chạy; chưa bật âm thanh thì chờ ensureContext gọi. */
  async startMusic() {
    if (!this.musicUrl || !this.bgMusicEnabled || !this.ctx || this.musicSource) return;
    this.musicLoading ??= this.loadMusic();
    const buffer = await this.musicLoading;
    // Trong lúc tải, người trực có thể đã tắt nhạc hoặc một lời gọi khác đã phát rồi.
    if (!buffer || !this.bgMusicEnabled || this.musicSource) return;
    if (!this.musicGain) {
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0;
      this.musicGain.connect(this.ctx.destination);
    }
    this.musicSource = this.ctx.createBufferSource();
    this.musicSource.buffer = buffer;
    this.musicSource.loop = true;
    this.musicSource.connect(this.musicGain);
    this.musicSource.start();
    this.applyMusicVolume();
  }

  async loadMusic() {
    try {
      const response = await fetch(this.musicUrl);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await this.ctx.decodeAudioData(await response.arrayBuffer());
    } catch (err) {
      console.warn('[Nhạc nền] Không tải được nhạc:', err);
      return null;
    }
  }

  applyMusicVolume() {
    if (!this.musicGain) return;
    const volume = this.musicDucked ? this.getDuckedVolume() : this.bgBaseVolume;
    this.musicGain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.15);
  }

  stopMusic() {
    if (!this.musicSource) return;
    this.musicSource.stop();
    this.musicSource.disconnect();
    this.musicSource = null;
  }

  setBgDucking(ducked) {
    this.musicDucked = ducked;
    this.applyMusicVolume();
  }

  // --------------------------------------------------------------------------
  // 2. HIỆU ỨNG
  // --------------------------------------------------------------------------
  /** Tiếng sột soạt qua một dải tần: ví dụ tiếng mài mực, tiếng bút. */
  playRustle({ at = 0, duration, frequency, q = 0.8, volume }) {
    const ctx = this.ensureContext();
    const start = ctx.currentTime + at;
    const source = ctx.createBufferSource();
    source.buffer = (this.rustleBuffer ??= this.createNoiseBuffer(1));
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(frequency, start);
    filter.frequency.linearRampToValueAtTime(frequency * 0.7, start + duration);
    filter.Q.setValueAtTime(q, start);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + duration * 0.3);
    gain.gain.linearRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain || ctx.destination);
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    source.start(start);
    source.stop(start + duration + 0.02);
  }

  playDrum(intensity = 1) {
    this.playThump({ from: 150, to: 58, decay: 0.55, volume: 0.42 * Math.min(1, intensity) });
  }

  playStamp() {
    this.playThump({ from: 240, to: 90, decay: 0.14, volume: 0.3 });
  }

  playThump({ at = 0, from, to, decay, volume }) {
    if (!this.sfxEnabled) return;
    try {
      const ctx = this.ensureContext();
      const now = ctx.currentTime + at;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(from, now);
      osc.frequency.exponentialRampToValueAtTime(to, now + decay * 0.35);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(gain);
      gain.connect(this.sfxGain || ctx.destination);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(now);
      osc.stop(now + decay + 0.02);
    } catch (_) {}
  }

  createNoiseBuffer(seconds = 0.5) {
    const ctx = this.ensureContext();
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length * 0.18);
    return buffer;
  }

  // --------------------------------------------------------------------------
  // 3. ZEROTTS VOICE QUEUE & PREFETCHER
  // --------------------------------------------------------------------------
  /**
   * Xếp một câu đã có tiếng vào hàng, phát lần lượt.
   * @param {(played:boolean) => void} [onEnd] gọi khi phát hết (true), hoặc khi câu bị bỏ (false)
   */
  enqueueTts(url, onEnd = () => {}) {
    if (!this.ttsEnabled || !url) return onEnd(false);
    if (this.ttsQueue.length >= 6) this.ttsQueue.shift().onEnd(false);
    this.ttsQueue.push({ url, onEnd });
    this.processTtsQueue();
  }

  async fetchZeroTtsAudio(text, voice, pace) {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice, pace })
      });
      const data = await res.json();
      if (data && data.ok && data.url) {
        return data;
      }
      return { ok: false, error: data?.error || 'ZeroTTS unavailable' };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  async processTtsQueue() {
    if (this.ttsPlaying || this.ttsQueue.length === 0) return;
    this.ttsPlaying = true;
    const { url, onEnd } = this.ttsQueue.shift();
    this.setBgDucking(true);
    onEnd(await this.playWavUrl(url));
    this.ttsPlaying = false;
    if (this.ttsQueue.length === 0) this.setBgDucking(false);
    else setTimeout(() => this.processTtsQueue(), 250);
  }

  playWavUrl(url) {
    return new Promise((resolve) => {
      try {
        const audio = new Audio(url);
        this.currentAudio = audio;
        audio.volume = this.ttsVolume;
        audio.onended = () => {
          this.currentAudio = null;
          resolve(true);
        };
        audio.onerror = () => {
          this.currentAudio = null;
          resolve(false);
        };
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            this.currentAudio = null;
            resolve(false);
          });
        }
      } catch (_) {
        resolve(false);
      }
    });
  }
}

window.LiveAudio = LiveAudio;
