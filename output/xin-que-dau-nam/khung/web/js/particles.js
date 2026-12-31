/**
 * Hiệu ứng dùng chung: bụi nắng, cánh hoa, tim, tiền đồng và dòng điểm bay lên.
 * Tối ưu hóa tối đa cho OBS / TikTok Live treo máy 24/7:
 * - Giới hạn đúng 30 FPS (tiết kiệm 50–75% CPU/GPU so với 60/120Hz)
 * - Tự động tạm dừng khi tab ẩn (document.hidden)
 * - Pre-render Hạt vàng và Cánh đào ra Offscreen Canvas 1 lần duy nhất
 *   (KHÔNG gọi createRadialGradient, bezierCurveTo hay shadowBlur trong vòng lặp frame!)
 */
class LiveParticles {
  /** @param {{petals?:boolean}} options petals: có cánh đào rơi thường trực không */
  constructor(canvas, { petals = false } = {}) {
    this.petalCount = petals ? 9 : 0;
    this.canvas = canvas;
    // Không bật desynchronized: trên một số máy Windows, Chrome vẽ lớp này thành nền đen che cả màn hình.
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.width = 1080;
    this.height = 1920;
    this.canvas.width = this.width;
    this.canvas.height = this.height;

    this.petals = [];
    this.goldSparks = [];
    this.floatingTexts = [];
    this.burstParticles = [];
    this.hearts = [];
    this.luck = [];

    this.time = 0;
    this.lastFrameTime = 0;
    this.frameInterval = 1000 / 30; // Cố định 30 FPS siêu nhẹ CPU

    this.buildOffscreenSprites();
    this.initAmbientParticles();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  buildOffscreenSprites() {
    // 1. Pre-render Gold Spark Sprite (16x16)
    this.sparkSprite = document.createElement('canvas');
    this.sparkSprite.width = 16;
    this.sparkSprite.height = 16;
    const gctx = this.sparkSprite.getContext('2d');
    const ggrad = gctx.createRadialGradient(8, 8, 1, 8, 8, 7);
    ggrad.addColorStop(0, 'rgba(255, 245, 190, 1)');
    ggrad.addColorStop(0.5, 'rgba(255, 210, 90, 0.6)');
    ggrad.addColorStop(1, 'rgba(255, 190, 50, 0)');
    gctx.fillStyle = ggrad;
    gctx.beginPath();
    gctx.arc(8, 8, 7, 0, Math.PI * 2);
    gctx.fill();

    // 2. Pre-render Pink & Pale Peach Petal Sprites (28x28)
    this.pinkPetalSprite = this.createPetalSprite('rgba(248, 165, 194, 0.82)');
    this.goldPetalSprite = this.createPetalSprite('rgba(253, 208, 219, 0.9)');

    // 3. Trái tim bay lên khi người xem thả tim (64x64)
    this.heartSprite = document.createElement('canvas');
    this.heartSprite.width = 64;
    this.heartSprite.height = 64;
    const hctx = this.heartSprite.getContext('2d');
    hctx.beginPath();
    hctx.moveTo(32, 56);
    hctx.bezierCurveTo(-8, 28, 10, 2, 32, 18);
    hctx.bezierCurveTo(54, 2, 72, 28, 32, 56);
    hctx.fillStyle = '#f0344f';
    hctx.fill();
    hctx.lineWidth = 3;
    hctx.strokeStyle = '#ffe3e6';
    hctx.stroke();

    // 4. Tiền đồng lỗ vuông và bao lì xì tung ra khi có quà lớn
    this.coinSprite = this.createSprite(80, 80, (c) => {
      c.fillStyle = '#9a5b0c';
      c.beginPath();
      c.arc(40, 40, 38, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffcf4a';
      c.beginPath();
      c.arc(40, 40, 33, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#d18f1c';
      c.lineWidth = 4;
      c.beginPath();
      c.arc(40, 40, 26, 0, Math.PI * 2);
      c.stroke();
      c.clearRect(31, 31, 18, 18);
      c.strokeStyle = '#9a5b0c';
      c.strokeRect(31, 31, 18, 18);
    });
    this.envelopeSprite = this.createSprite(70, 100, (c) => {
      c.fillStyle = '#d3271b';
      c.fillRect(2, 2, 66, 96);
      c.strokeStyle = '#ffd766';
      c.lineWidth = 4;
      c.strokeRect(4, 4, 62, 92);
      c.beginPath();
      c.moveTo(4, 6);
      c.lineTo(35, 36);
      c.lineTo(66, 6);
      c.stroke();
      c.fillStyle = '#ffd766';
      c.beginPath();
      c.arc(35, 58, 13, 0, Math.PI * 2);
      c.fill();
    });
  }

  createSprite(width, height, draw) {
    const sprite = document.createElement('canvas');
    sprite.width = width;
    sprite.height = height;
    draw(sprite.getContext('2d'));
    return sprite;
  }

  createPetalSprite(fillStyle) {
    const c = document.createElement('canvas');
    c.width = 28;
    c.height = 28;
    const pctx = c.getContext('2d');
    const sz = 11;
    pctx.translate(14, 14);
    pctx.beginPath();
    pctx.moveTo(0, -sz);
    pctx.bezierCurveTo(sz * 0.85, -sz * 0.4, sz * 0.75, sz * 0.75, 0, sz);
    pctx.bezierCurveTo(-sz * 0.75, sz * 0.75, -sz * 0.85, -sz * 0.4, 0, -sz);
    pctx.fillStyle = fillStyle;
    pctx.fill();
    return c;
  }

  initAmbientParticles() {
    for (let i = 0; i < 20; i++) {
      this.goldSparks.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: 8 + Math.random() * 8,
        vy: -(0.6 + Math.random() * 1.1),
        vx: (Math.random() - 0.5) * 0.5,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.55
      });
    }

    for (let i = 0; i < this.petalCount; i++) {
      this.petals.push(this.createPetal(true));
    }
  }

  createPetal(randomY = false) {
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -30 - Math.random() * 100,
      scale: 0.7 + Math.random() * 0.55,
      vy: 1.2 + Math.random() * 1.5,
      vx: (Math.random() - 0.5) * 0.9,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.035,
      swayPhase: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.6
    };
  }

  spawnFloatingText(text = '', x = 540, y = 940, color = '#ffe082') {
    if (this.floatingTexts.length > 8) this.floatingTexts.shift();
    this.floatingTexts.push({
      text,
      x: x + (Math.random() - 0.5) * 36,
      y,
      vy: -3.2,
      alpha: 1.0,
      color
    });
  }

  /** Tim bay lên, tan dần trong khoảng hai giây rưỡi. */
  spawnHearts(count = 8) {
    for (let i = 0; i < count && this.hearts.length < 60; i++) {
      this.hearts.push({
        x: 760 + (Math.random() - 0.5) * 240,
        y: 1330 + Math.random() * 60,
        vy: -(6 + Math.random() * 6),
        size: 44 + Math.random() * 44,
        phase: Math.random() * Math.PI * 2,
        wait: Math.floor(Math.random() * 18),
        life: 1
      });
    }
  }

  /** Tiền và lì xì bắn lên từ giữa màn hình rồi rơi khắp màn hình. */
  spawnLuckBurst(count = 110) {
    for (let i = 0; i < count && this.luck.length < 240; i++) {
      const envelope = i % 5 === 0;
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
      const speed = 10 + Math.random() * 30;
      this.luck.push({
        sprite: envelope ? this.envelopeSprite : this.coinSprite,
        x: 540 + (Math.random() - 0.5) * 160,
        y: 760 + (Math.random() - 0.5) * 120,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        scale: 0.6 + Math.random() * 0.6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.24,
        flip: Math.random() * Math.PI * 2,
        vflip: envelope ? 0.08 : 0.2 + Math.random() * 0.2
      });
    }
  }

  spawnPetalRain() {
    for (let i = 0; i < 16; i++) {
      this.petals.push(this.createPetal(false));
    }
    for (let i = 0; i < 36; i++) {
      const angle = (Math.PI * 2 * i) / 36;
      const speed = 3.5 + Math.random() * 7.5;
      this.burstParticles.push({
        x: 540,
        y: 510,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 3 + Math.random() * 3.5,
        alpha: 1,
        decay: 0.022 + Math.random() * 0.015,
        color: i % 3 === 0 ? '#fff3b0' : i % 3 === 1 ? '#ffb703' : '#ff7aa2'
      });
    }
  }

  animate(timestamp) {
    requestAnimationFrame(this.animate);

    if (document.hidden) return;
    if (timestamp - this.lastFrameTime < this.frameInterval) return;
    this.lastFrameTime = timestamp;

    this.time += 0.035;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Hạt bụi vàng (dùng drawImage từ sparkSprite đã pre-render)
    for (let i = 0; i < this.goldSparks.length; i++) {
      const sp = this.goldSparks[i];
      sp.y += sp.vy;
      sp.x += sp.vx + Math.sin(this.time + sp.phase) * 0.4;
      if (sp.y < -20) {
        sp.y = this.height + 15;
        sp.x = Math.random() * this.width;
      }
      ctx.globalAlpha = sp.alpha * (0.55 + 0.45 * Math.sin(this.time * 2.0 + sp.phase));
      ctx.drawImage(this.sparkSprite, sp.x - sp.size * 0.5, sp.y - sp.size * 0.5, sp.size, sp.size);
    }

    // 2. Cánh đào rơi (dùng drawImage từ petalSprite đã pre-render)
    ctx.globalAlpha = 1;
    for (let i = this.petals.length - 1; i >= 0; i--) {
      const petal = this.petals[i];
      petal.y += petal.vy;
      petal.x += petal.vx + Math.sin(this.time + petal.swayPhase) * 0.7;
      petal.rot += petal.vrot;

      if (petal.y > this.height + 35) {
        if (this.petals.length > this.petalCount) {
          this.petals.splice(i, 1);
          continue;
        } else {
          Object.assign(petal, this.createPetal(false));
        }
      }

      ctx.save();
      ctx.translate(petal.x, petal.y);
      ctx.rotate(petal.rot);
      const sz = 28 * petal.scale;
      ctx.drawImage(
        petal.gold ? this.goldPetalSprite : this.pinkPetalSprite,
        -sz * 0.5,
        -sz * 0.5,
        sz,
        sz
      );
      ctx.restore();
    }

    // 3. Hạt tung lên khi có quà lớn
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const b = this.burstParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.08;
      b.alpha -= b.decay;
      if (b.alpha <= 0) {
        this.burstParticles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, b.alpha);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = this.luck.length - 1; i >= 0; i--) {
      const piece = this.luck[i];
      piece.vy = Math.min(24, piece.vy + 0.75);
      piece.vx *= 0.985;
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.rot += piece.vrot;
      piece.flip += piece.vflip;
      if (piece.y > this.height + 80) {
        this.luck.splice(i, 1);
        continue;
      }
      const { width, height } = piece.sprite;
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(piece.x, piece.y);
      ctx.rotate(piece.rot);
      ctx.scale(piece.scale * Math.max(0.12, Math.abs(Math.cos(piece.flip))), piece.scale);
      ctx.drawImage(piece.sprite, -width / 2, -height / 2);
      ctx.restore();
    }

    for (let i = this.hearts.length - 1; i >= 0; i--) {
      const heart = this.hearts[i];
      if (heart.wait-- > 0) continue;
      heart.y += heart.vy;
      heart.x += Math.sin(this.time * 2 + heart.phase) * 2;
      heart.life -= 0.014;
      if (heart.life <= 0) {
        this.hearts.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, heart.life * 2);
      ctx.drawImage(this.heartSprite, heart.x - heart.size / 2, heart.y - heart.size / 2, heart.size, heart.size);
    }

    // 4. Dòng điểm bay lên (dùng strokeText thay vì shadowBlur tốn CPU)
    if (this.floatingTexts.length > 0) {
      ctx.font = '800 27px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(15, 4, 2, 0.9)';
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y += ft.vy;
        ft.alpha -= 0.032;
        if (ft.alpha <= 0) {
          this.floatingTexts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, ft.alpha);
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
    }

    ctx.globalAlpha = 1;
  }
}

window.LiveParticles = LiveParticles;
