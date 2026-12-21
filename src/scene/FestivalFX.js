import { getAtmosphere } from '../config/atmospheres.js';

const TAU = Math.PI * 2;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function hexToRgb(hex) {
  const value = String(hex || '#ffffff').replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value.padEnd(6, '0').slice(0, 6);
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const rgba = (rgb, alpha) => `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${clamp(alpha, 0, 1)})`;
const mixRgb = (rgb, target, amount) => rgb.map((value, index) => Math.round(value + (target[index] - value) * amount));

/**
 * 氛围特效层：叠加在 WebGL 星河之上、界面之下。
 * 圣诞：金色星尘；新年：自动烟花；春节：烟花 + 灯笼 + 金箔花瓣；流星雨：密集流星；
 * 生日：气球 + 彩带纸屑；提车：两侧礼花筒彩带礼花；纪念日：上浮爱心；
 * 求婚：玫瑰花瓣 + 细碎星芒（与无限符号主造型配合）。
 */
export class FestivalFX {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.atmosphereId = 'christmas';
    this.effect = 'auroraDust';
    this.colors = [];
    this.rgbColors = [];
    this.width = 1;
    this.height = 1;
    this.dpr = 1;
    this.elapsed = 0;
    this.last = 0;
    this.raf = 0;
    this.paused = false;
    this.reduced = Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    this.mobile = false;

    this.motes = [];
    this.petals = [];
    this.glyphs = [];
    this.meteors = [];
    this.rockets = [];
    this.sparks = [];
    this.flares = [];
    this.meteorSpawn = 0;
    this.fireworkSpawn = 0.6;
    this.stars = [];
    this.confetti = [];
    this.balloons = [];
    this.hearts = [];
    this.rosePetals = [];
    this.glints = [];
    this.ribbons = [];
    this.bats = [];

    this._onResize = () => this.resize();
    this._onVisibility = () => {
      this.last = 0;
    };
    this._tick = this._tick.bind(this);
    this._seed();
  }

  start() {
    if (this.raf) return;
    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVisibility);
    this.resize();
    this.raf = requestAnimationFrame(this._tick);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibility);
  }

  resize() {
    const width = Math.max(1, this.canvas.clientWidth || window.innerWidth);
    const height = Math.max(1, this.canvas.clientHeight || window.innerHeight);
    this.mobile = width <= 820;
    this.width = width;
    this.height = height;
    const dpr = Math.min(window.devicePixelRatio || 1, this.mobile ? 1.25 : 1.5);
    this.dpr = dpr;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    if (this.ctx) this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this._layoutStatic();
  }

  setAtmosphere(atmosphereId, colors = null) {
    const atmosphere = getAtmosphere(atmosphereId);
    this.atmosphereId = atmosphere.id;
    this.effect = atmosphere.fx;
    this.colors = colors && colors.length ? colors : atmosphere.fxColors;
    this.rgbColors = this.colors.map(hexToRgb);
    this.motes = [];
    this.petals = [];
    this.glyphs = [];
    this.meteors = [];
    this.rockets = [];
    this.sparks = [];
    this.flares = [];
    this.stars = [];
    this.confetti = [];
    this.balloons = [];
    this.hearts = [];
    this.rosePetals = [];
    this.glints = [];
    this.ribbons = [];
    this.bats = [];
    this.meteorSpawn = 0;
    this.fireworkSpawn = 0.28;
    this.elapsed = 0;
    this._seed();
    this._layoutStatic();
    if ((this.effect === 'fireworks' || this.effect === 'lanterns' || this.effect === 'partyRibbons') && this.width > 10 && this.height > 10) {
      // 切换到的瞬间先放两枚，让新年与春节的烟花立刻有回应。
      this._spawnRocket(this.width, this.height);
      this._spawnRocket(this.width, this.height, 0.18);
    }
  }

  _seed() {
    const makeStars = () => {
      const count = this.mobile ? 34 : 70;
      return Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random() * 0.86,
        r: rand(0.6, 1.9),
        phase: rand(0, TAU),
        speed: rand(0.4, 1.5),
        alpha: rand(0.12, 0.5),
      }));
    };

    this.stars = makeStars();

    if (this.effect === 'auroraDust') {
      const count = this.mobile ? 24 : 54;
      this.motes = Array.from({ length: count }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: rand(0.9, 3.2),
        vy: rand(0.008, 0.026),
        vx: rand(-0.008, 0.008),
        phase: rand(0, TAU),
        speed: rand(0.35, 0.9),
        color: Math.floor(Math.random() * 4),
        alpha: rand(0.3, 0.8),
      }));
    }

    if (this.effect === 'lanterns') {
      // 春节不再快速飘落金叶/纸屑，改为轻盈的悬浮福字与灯笼。
      this.petals = [];
      this.glyphs = this.mobile
        ? [
            { x: 0.12, y: 0.27, size: 34, phase: 1.2, speed: 0.08, alpha: 0.28 },
            { x: 0.86, y: 0.36, size: 40, phase: 3.4, speed: 0.07, alpha: 0.26 },
            { x: 0.82, y: 0.66, size: 30, phase: 4.6, speed: 0.075, alpha: 0.22 },
          ]
        : [
            { x: 0.88, y: 0.35, size: 56, phase: 0.4, speed: 0.09, alpha: 0.3 },
            { x: 0.77, y: 0.64, size: 44, phase: 2.1, speed: 0.07, alpha: 0.24 },
            { x: 0.08, y: 0.64, size: 52, phase: 4.2, speed: 0.06, alpha: 0.25 },
            { x: 0.19, y: 0.4, size: 34, phase: 5.1, speed: 0.08, alpha: 0.2 },
            { x: 0.92, y: 0.72, size: 36, phase: 1.7, speed: 0.07, alpha: 0.22 },
            { x: 0.64, y: 0.24, size: 28, phase: 3.1, speed: 0.085, alpha: 0.18 },
          ];
      this.glints = Array.from({ length: this.mobile ? 18 : 42 }, () => this._makeGlint());
      // 春节场景同样需要烟花：初始化烟花状态，绘制时与灯笼、花瓣叠加。
      this.sparks = [];
      this.rockets = [];
      this.flares = [];
      this.fireworkSpawn = 0.35;
    }

    if (this.effect === 'fireworks') {
      this.sparks = [];
      this.rockets = [];
      this.flares = [];
    }

    if (this.effect === 'confetti') {
      this.confetti = Array.from({ length: this.mobile ? 40 : 86 }, () => this._makeConfetto(true));
      this.balloons = Array.from({ length: this.mobile ? 4 : 8 }, () => this._makeBalloon(true));
    }

    if (this.effect === 'partyRibbons') {
      this.ribbons = Array.from({ length: this.mobile ? 18 : 42 }, () => this._makeRibbon(true));
      this.confetti = Array.from({ length: this.mobile ? 42 : 90 }, () => this._makeConfetto(true));
      this.glints = Array.from({ length: this.mobile ? 16 : 36 }, () => this._makeGlint());
      this.sparks = [];
      this.rockets = [];
      this.flares = [];
      this.fireworkSpawn = 0.25;
    }

    if (this.effect === 'hearts') {
      this.hearts = Array.from({ length: this.mobile ? 12 : 26 }, () => this._makeHeart(true));
      this.glints = Array.from({ length: this.mobile ? 12 : 28 }, () => this._makeGlint());
    }

    if (this.effect === 'romantic') {
      this._seedRomantic();
    }

    if (this.effect === 'halloween') {
      this.bats = Array.from({ length: this.mobile ? 6 : 12 }, () => ({
        x: Math.random(),
        y: rand(0.08, 0.72),
        size: rand(0.018, 0.04),
        speed: rand(0.028, 0.07),
        dir: Math.random() < 0.5 ? -1 : 1,
        phase: rand(0, TAU),
        rate: rand(1.8, 3.4),
        color: Math.floor(Math.random() * 4),
        alpha: rand(0.5, 0.9),
      }));
      this.glints = Array.from({ length: this.mobile ? 16 : 34 }, () => this._makeGlint());
    }
  }

  _layoutStatic() {
    // 所有粒子的位置都使用归一化坐标，随画布尺寸实时换算。
  }

  _makePetal(initial = false, index = 0) {
    const colors = ['#ffd16a', '#ffb14a', '#ffe4a8', '#ff6a4e', '#e83a2e'];
    const red = index % 4 === 3;
    return {
      x: Math.random(),
      y: initial ? Math.random() : -0.06,
      size: rand(4, 10),
      aspect: rand(0.34, 0.66),
      vx: rand(-0.016, 0.016),
      vy: rand(0.035, 0.085),
      rot: rand(0, TAU),
      vr: rand(-2.2, 2.2),
      sway: rand(0.3, 1.1),
      phase: rand(0, TAU),
      speed: rand(0.6, 1.4),
      color: red ? '#ff5b45' : pick(colors.slice(0, 3)),
      alpha: rand(0.55, 0.95),
    };
  }

  _tick(now) {
    this.raf = requestAnimationFrame(this._tick);
    if (!this.last) this.last = now;
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    if (document.hidden || this.paused || !this.ctx) return;
    this.elapsed += dt;
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    if (this.effect === 'fireworks') this._drawFireworks(ctx, dt, W, H);
    else if (this.effect === 'lanterns') this._drawSpring(ctx, dt, W, H);
    else if (this.effect === 'meteors') this._drawMeteorShower(ctx, dt, W, H);
    else if (this.effect === 'confetti') this._drawBirthday(ctx, dt, W, H);
    else if (this.effect === 'hearts') this._drawHearts(ctx, dt, W, H);
    else if (this.effect === 'romantic') this._drawRomantic(ctx, dt, W, H);
    else if (this.effect === 'partyRibbons') this._drawPartyRibbons(ctx, dt, W, H);
    else if (this.effect === 'halloween') this._drawHalloween(ctx, dt, W, H);
    else this._drawAuroraDust(ctx, dt, W, H);

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  _drawStars(ctx, W, H, strength = 1) {
    if (!this.stars.length) return;
    const time = this.elapsed;
    ctx.save();
    for (const star of this.stars) {
      const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * star.speed + star.phase));
      ctx.fillStyle = `rgba(225, 236, 255, ${star.alpha * twinkle * strength})`;
      ctx.beginPath();
      ctx.arc(star.x * W, star.y * H, star.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawAuroraDust(ctx, dt, W, H) {
    this._drawStars(ctx, W, H, 0.7);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const mote of this.motes) {
      mote.x += (mote.vx + Math.sin(this.elapsed * 0.28 + mote.phase) * 0.004) * dt * 60;
      mote.y -= mote.vy * dt * 60;
      if (mote.y < -0.05) {
        mote.y = 1.06;
        mote.x = Math.random();
      }
      if (mote.x < -0.05) mote.x = 1.05;
      else if (mote.x > 1.05) mote.x = -0.05;
      const x = mote.x * W;
      const y = mote.y * H;
      const twinkle = 0.55 + 0.45 * Math.sin(this.elapsed * mote.speed + mote.phase);
      const rgb = this.rgbColors[mote.color % this.rgbColors.length] || [255, 240, 200];
      const radius = mote.r * (1.1 + 0.35 * twinkle);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 5.5);
      glow.addColorStop(0, rgba(rgb, 0.78 * mote.alpha * twinkle));
      glow.addColorStop(0.28, rgba(rgb, 0.24 * mote.alpha * twinkle));
      glow.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, radius * 5.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 252, 242, ${0.6 * mote.alpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.5, mote.r * 0.42), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  _makeConfetto(initial = false) {
    return {
      x: Math.random(),
      y: initial ? Math.random() : rand(-0.07, -0.02),
      w: rand(4, 9),
      h: rand(8, 17),
      vx: rand(-0.02, 0.02),
      vy: rand(0.055, 0.12),
      rot: rand(0, TAU),
      vr: rand(-4, 4),
      sway: rand(0.35, 1),
      phase: rand(0, TAU),
      speed: rand(0.5, 1.3),
      color: Math.floor(Math.random() * Math.max(1, this.rgbColors.length)),
      alpha: rand(0.62, 0.95),
      shape: Math.random() < 0.34 ? 'ribbon' : 'rect',
    };
  }

  _makeBalloon(initial = false) {
    const side = Math.random() < 0.8;
    const left = Math.random() < 0.5;
    const x = side ? (left ? rand(0.045, 0.24) : rand(0.76, 0.955)) : rand(0.28, 0.72);
    return {
      x,
      y: initial ? rand(0.15, 1.12) : rand(1.04, 1.2),
      r: rand(0.026, 0.046),
      speed: rand(0.012, 0.03),
      sway: rand(0.012, 0.036),
      rate: rand(0.5, 1.05),
      phase: rand(0, TAU),
      color: Math.floor(Math.random() * Math.max(1, this.rgbColors.length)),
      alpha: rand(0.62, 0.9),
    };
  }

  _makeHeart(initial = false) {
    return {
      x: rand(0.04, 0.96),
      y: initial ? rand(0.08, 1.12) : rand(1.04, 1.18),
      size: rand(0.016, 0.034),
      speed: rand(0.016, 0.044),
      vx: rand(-0.008, 0.008),
      sway: rand(0.014, 0.038),
      phase: rand(0, TAU),
      rate: rand(0.45, 1.05),
      color: Math.floor(Math.random() * Math.max(1, this.rgbColors.length)),
      alpha: rand(0.48, 0.88),
      rot: rand(-0.32, 0.32),
      vr: rand(-0.22, 0.22),
      outline: Math.random() < 0.36,
    };
  }

  _makeRosePetal(initial = false) {
    return {
      x: rand(0.04, 0.96),
      y: initial ? rand(0.08, 1.12) : rand(1.03, 1.16),
      size: rand(0.012, 0.03),
      aspect: rand(0.5, 0.86),
      speed: rand(0.015, 0.042),
      vx: rand(-0.008, 0.008),
      sway: rand(0.01, 0.03),
      swayRate: rand(0.4, 0.9),
      phase: rand(0, TAU),
      tiltSpeed: rand(0.5, 1.4),
      color: Math.floor(Math.random() * Math.max(1, this.rgbColors.length)),
      alpha: rand(0.34, 0.72),
      rot: rand(0, TAU),
      vr: rand(-0.45, 0.45),
    };
  }

  _makeGlint() {
    return {
      x: Math.random(),
      y: Math.random() * 0.9,
      size: rand(0.008, 0.024),
      phase: rand(0, TAU),
      speed: rand(0.5, 1.7),
      color: Math.floor(Math.random() * Math.max(1, this.rgbColors.length)),
      alpha: rand(0.28, 0.8),
    };
  }

  _makeRibbon(initial = false) {
    return {
      x: Math.random(),
      y: initial ? rand(-0.08, 1.06) : rand(-0.18, -0.04),
      vy: rand(0.055, 0.12),
      drift: rand(-0.012, 0.012),
      length: rand(0.055, 0.125),
      width: rand(1.05, 2.25),
      rot: rand(-0.75, 0.75),
      vr: rand(-0.7, 0.7),
      phase: rand(0, TAU),
      rate: rand(0.9, 2.1),
      wave: rand(0.012, 0.032),
      color: Math.floor(Math.random() * Math.max(1, this.rgbColors.length)),
      alpha: rand(0.7, 0.96),
    };
  }

  _drawGlints(ctx, W, H, strength = 1) {
    if (!this.glints.length) return;
    const minDim = Math.min(W, H);
    const time = this.elapsed;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const glint of this.glints) {
      const twinkle = 0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(time * glint.speed + glint.phase), 2);
      const rgb = this.rgbColors[glint.color % this.rgbColors.length] || [255, 255, 255];
      const r = glint.size * minDim * (0.8 + 0.45 * twinkle);
      const x = glint.x * W;
      const y = glint.y * H;
      ctx.fillStyle = rgba(rgb, glint.alpha * twinkle * strength);
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.quadraticCurveTo(x, y, x, y + r);
      ctx.quadraticCurveTo(x, y, x - r, y);
      ctx.quadraticCurveTo(x, y, x, y - r);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 255, 255, ${0.28 * twinkle * strength})`;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.6, r * 0.24), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawHeart(ctx, x, y, size, rgb, alpha, outline = false, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(size, size);
    ctx.beginPath();
    ctx.moveTo(0, 0.34);
    ctx.bezierCurveTo(-0.58, -0.1, -0.4, -0.6, 0, -0.26);
    ctx.bezierCurveTo(0.4, -0.6, 0.58, -0.1, 0, 0.34);
    ctx.closePath();
    if (outline) {
      ctx.strokeStyle = rgba(rgb, alpha);
      ctx.lineWidth = 0.085;
      ctx.stroke();
    } else {
      const fill = ctx.createLinearGradient(-0.4, -0.5, 0.4, 0.45);
      fill.addColorStop(0, rgba(mixRgb(rgb, [255, 255, 255], 0.58), alpha));
      fill.addColorStop(0.58, rgba(rgb, alpha));
      fill.addColorStop(1, rgba(mixRgb(rgb, [80, 0, 45], 0.35), alpha));
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.restore();
  }

  _drawBalloon(ctx, x, y, r, balloon) {
    const rgb = this.rgbColors[balloon.color % this.rgbColors.length] || [255, 180, 210];
    const light = mixRgb(rgb, [255, 255, 255], 0.55);
    const dark = mixRgb(rgb, [55, 20, 70], 0.34);
    ctx.save();
    ctx.globalAlpha = balloon.alpha;
    ctx.strokeStyle = rgba(mixRgb(rgb, [255, 255, 255], 0.45), 0.55);
    ctx.lineWidth = Math.max(1, r * 0.024);
    ctx.beginPath();
    ctx.moveTo(x, y + r * 1.18);
    ctx.bezierCurveTo(x - r * 0.18, y + r * 1.55, x + r * 0.22, y + r * 1.9, x + r * 0.03, y + r * 2.3);
    ctx.stroke();
    ctx.fillStyle = rgba(dark, 0.9);
    ctx.beginPath();
    ctx.moveTo(x, y + r * 1.13);
    ctx.lineTo(x - r * 0.13, y + r * 1.28);
    ctx.lineTo(x + r * 0.13, y + r * 1.28);
    ctx.closePath();
    ctx.fill();
    const body = ctx.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.06, x, y, r * 1.3);
    body.addColorStop(0, rgba(mixRgb(light, [255, 255, 255], 0.35), 0.95));
    body.addColorStop(0.45, rgba(rgb, 0.82));
    body.addColorStop(1, rgba(dark, 0.72));
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 1.18, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.32, y - r * 0.44, r * 0.16, r * 0.3, -0.5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  _drawBirthday(ctx, dt, W, H) {
    const time = this.elapsed;
    const minDim = Math.min(W, H);
    this._drawStars(ctx, W, H, 0.66);

    // 气球
    ctx.save();
    for (const balloon of this.balloons) {
      balloon.y -= balloon.speed * dt;
      if (balloon.y < -0.24) {
        Object.assign(balloon, this._makeBalloon(false), { y: 1.08 });
      }
      const x = balloon.x * W + Math.sin(time * balloon.rate + balloon.phase) * balloon.sway * W;
      this._drawBalloon(ctx, x, balloon.y * H, balloon.r * minDim, balloon);
    }
    ctx.restore();

    // 彩带纸屑
    ctx.save();
    for (const piece of this.confetti) {
      piece.y += piece.vy * dt;
      piece.x += (piece.vx + Math.sin(time * piece.speed + piece.phase) * 0.012) * dt;
      piece.rot += piece.vr * dt;
      if (piece.y > 1.08) {
        piece.y = -0.06;
        piece.x = Math.random();
      }
      if (piece.x < -0.05) piece.x = 1.05;
      else if (piece.x > 1.05) piece.x = -0.05;
      const rgb = this.rgbColors[piece.color % this.rgbColors.length] || [255, 255, 255];
      const flip = Math.abs(Math.cos(time * piece.speed * 2.2 + piece.phase));
      ctx.save();
      ctx.translate(piece.x * W, piece.y * H);
      ctx.rotate(piece.rot);
      ctx.globalAlpha = piece.alpha;
      if (piece.shape === 'ribbon') {
        ctx.strokeStyle = rgba(mixRgb(rgb, [255, 255, 255], 0.16), 0.95);
        ctx.lineWidth = 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-piece.h * 0.38, 0);
        ctx.quadraticCurveTo(Math.sin(piece.rot) * piece.w * 1.15, piece.w * 0.8, piece.h * 0.38, 0);
        ctx.stroke();
      } else {
        ctx.fillStyle = rgba(mixRgb(rgb, [255, 255, 255], 0.16), 1);
        ctx.fillRect(-piece.w / 2, -piece.h * 0.5, piece.w, piece.h * Math.max(0.22, flip));
      }
      ctx.restore();
    }
    ctx.restore();
  }

  _drawPartyRibbons(ctx, dt, W, H) {
    const time = this.elapsed;
    const minDim = Math.min(W, H);

    // 背景由 WebGL 的暖色主题天空提供；特效层保持透明，中央的车标/文案粒子才不会被遮住。
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const stage = ctx.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.55, Math.max(W, H) * 0.58);
    stage.addColorStop(0, 'rgba(255, 186, 130, 0.075)');
    stage.addColorStop(0.42, 'rgba(126, 110, 255, 0.03)');
    stage.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = stage;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    this._drawGlints(ctx, W, H, 0.6);

    this._drawFireworks(ctx, dt, W, H);

    // 宽彩带从画面上方缓缓落下，左右摆动，不再从礼花筒口向上喷射。
    ctx.save();
    for (const ribbon of this.ribbons) {
      ribbon.y += ribbon.vy * dt;
      ribbon.x += ribbon.drift * dt;
      ribbon.rot += ribbon.vr * dt;
      if (ribbon.y > 1.16 || ribbon.x < -0.12 || ribbon.x > 1.12) {
        Object.assign(ribbon, this._makeRibbon(false));
        continue;
      }
      const x = ribbon.x * W;
      const y = ribbon.y * H;
      const len = ribbon.length * H;
      const sway = Math.sin(time * ribbon.rate + ribbon.phase) * ribbon.wave * minDim;
      const rgb = this.rgbColors[ribbon.color % this.rgbColors.length] || [255, 220, 160];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ribbon.rot + Math.sin(time * ribbon.rate * 0.55 + ribbon.phase) * 0.28);
      const grad = ctx.createLinearGradient(0, 0, sway, len);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
      grad.addColorStop(0.28, rgba(mixRgb(rgb, [255, 255, 255], 0.42), 0.95));
      grad.addColorStop(0.72, rgba(rgb, 0.9));
      grad.addColorStop(1, rgba(mixRgb(rgb, [255, 180, 110], 0.3), 0.85));
      ctx.strokeStyle = grad;
      ctx.lineWidth = ribbon.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(sway * 1.3, len * 0.28, -sway * 1.1, len * 0.7, sway * 0.35, len);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = Math.max(0.8, ribbon.width * 0.24);
      ctx.beginPath();
      ctx.moveTo(0, -ribbon.width * 0.18);
      ctx.bezierCurveTo(sway * 1.3, len * 0.28 - ribbon.width * 0.18, -sway * 1.1, len * 0.7 - ribbon.width * 0.18, sway * 0.35, len - ribbon.width * 0.18);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 香槟彩纸屑雨
    ctx.save();
    for (const piece of this.confetti) {
      piece.y += piece.vy * dt;
      piece.x += (piece.vx + Math.sin(time * piece.speed + piece.phase) * 0.012) * dt;
      piece.rot += piece.vr * dt;
      if (piece.y > 1.08) {
        piece.y = -0.06;
        piece.x = Math.random();
      }
      if (piece.x < -0.05) piece.x = 1.05;
      else if (piece.x > 1.05) piece.x = -0.05;
      const rgb = this.rgbColors[piece.color % this.rgbColors.length] || [255, 255, 255];
      const flip = Math.abs(Math.cos(time * piece.speed * 2.2 + piece.phase));
      ctx.save();
      ctx.translate(piece.x * W, piece.y * H);
      ctx.rotate(piece.rot);
      ctx.globalAlpha = piece.alpha;
      if (piece.shape === 'ribbon') {
        ctx.strokeStyle = rgba(mixRgb(rgb, [255, 255, 255], 0.2), 0.95);
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-piece.h * 0.42, 0);
        ctx.quadraticCurveTo(Math.sin(piece.rot) * piece.w * 1.25, piece.w * 0.85, piece.h * 0.42, 0);
        ctx.stroke();
      } else {
        ctx.fillStyle = rgba(mixRgb(rgb, [255, 255, 255], 0.18), 1);
        ctx.fillRect(-piece.w / 2, -piece.h * 0.5, piece.w, piece.h * Math.max(0.22, flip));
      }
      ctx.restore();
    }
    ctx.restore();
  }

  _seedRomantic() {
    this._romanticArtKey = '';
    this._romanticArt = null;
    const layout = [
      { x: 0.5, y: 0.22, r: 0.084, kind: 'heart', color: 1, rate: 0.55, phase: 0.2, amp: 0.006 },
      { x: 0.335, y: 0.23, r: 0.061, kind: 'heart', color: 4, rate: 0.7, phase: 1.6, amp: 0.008 },
      { x: 0.665, y: 0.24, r: 0.067, kind: 'heart', color: 1, rate: 0.62, phase: 2.7, amp: 0.007 },
      { x: 0.175, y: 0.36, r: 0.066, kind: 'balloon', color: 0, rate: 0.8, phase: 0.9, amp: 0.009 },
      { x: 0.825, y: 0.355, r: 0.069, kind: 'balloon', color: 1, rate: 0.74, phase: 2.1, amp: 0.008 },
      { x: 0.285, y: 0.435, r: 0.051, kind: 'balloon', color: 2, rate: 0.9, phase: 3.4, amp: 0.008 },
      { x: 0.715, y: 0.43, r: 0.054, kind: 'balloon', color: 3, rate: 0.85, phase: 4.3, amp: 0.008 },
      { x: 0.075, y: 0.545, r: 0.047, kind: 'balloon', color: 1, rate: 0.95, phase: 5.1, amp: 0.007 },
      { x: 0.925, y: 0.535, r: 0.049, kind: 'balloon', color: 0, rate: 0.88, phase: 1.2, amp: 0.007 },
      { x: 0.385, y: 0.335, r: 0.043, kind: 'balloon', color: 3, rate: 0.96, phase: 2.5, amp: 0.006 },
      { x: 0.615, y: 0.325, r: 0.045, kind: 'balloon', color: 4, rate: 0.91, phase: 4.9, amp: 0.006 },
    ];
    this.balloons = layout.map((item) => ({ ...item }));
    this.hearts = [];
    this.glints = Array.from({ length: this.mobile ? 15 : 30 }, () => this._makeGlint());
    this.rosePetals = Array.from({ length: this.mobile ? 14 : 30 }, () => ({
      x: rand(0.02, 0.98),
      y: rand(-0.08, 1.05),
      size: rand(0.012, 0.031),
      aspect: rand(0.4, 0.72),
      speed: rand(0.017, 0.043),
      sway: rand(0.007, 0.021),
      rate: rand(0.55, 1.2),
      phase: rand(0, TAU),
      rot: rand(0, TAU),
      vr: rand(-0.48, 0.48),
      color: Math.floor(Math.random() * Math.max(1, this.rgbColors.length)),
      alpha: rand(0.3, 0.72),
    }));
  }

  _drawHeartBalloon(ctx, x, y, r, rgb, alpha = 1) {
    const light = mixRgb(rgb, [255, 255, 255], 0.58);
    const dark = mixRgb(rgb, [95, 18, 58], 0.3);
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = rgba(mixRgb(rgb, [255, 255, 255], 0.6), 0.55);
    ctx.lineWidth = Math.max(1, r * 0.035);
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.72);
    ctx.bezierCurveTo(x - r * 0.22, y + r * 1.5, x + r * 0.28, y + r * 2.0, x + r * 0.04, y + r * 2.55);
    ctx.stroke();
    ctx.translate(x, y);
    const fill = ctx.createRadialGradient(-r * 0.34, -r * 0.45, r * 0.04, 0, 0, r * 1.28);
    fill.addColorStop(0, rgba(mixRgb(light, [255, 255, 255], 0.45), 0.98));
    fill.addColorStop(0.42, rgba(rgb, 0.9));
    fill.addColorStop(1, rgba(dark, 0.82));
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.82);
    ctx.bezierCurveTo(-r * 1.12, r * 0.14, -r * 0.8, -r * 0.86, -r * 0.23, -r * 0.58);
    ctx.bezierCurveTo(-r * 0.09, -r * 0.52, 0, -r * 0.38, 0, -r * 0.38);
    ctx.bezierCurveTo(0, -r * 0.38, r * 0.09, -r * 0.52, r * 0.23, -r * 0.58);
    ctx.bezierCurveTo(r * 0.8, -r * 0.86, r * 1.12, r * 0.14, 0, r * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.35, -r * 0.32, r * 0.16, r * 0.28, -0.55, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  _drawRose(ctx, x, y, r, rgb, alpha = 1) {
    const light = mixRgb(rgb, [255, 255, 255], 0.6);
    const dark = mixRgb(rgb, [92, 15, 51], 0.35);
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= alpha;
    // 外层花瓣
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i / 6) * TAU + 0.25);
      const g = ctx.createLinearGradient(0, -r * 0.8, 0, r * 0.8);
      g.addColorStop(0, rgba(light, 0.98));
      g.addColorStop(0.52, rgba(rgb, 0.96));
      g.addColorStop(1, rgba(dark, 0.95));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(r * 0.38, 0, r * 0.6, r * 0.42, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = rgba(light, 0.25);
      ctx.lineWidth = Math.max(0.7, r * 0.035);
      ctx.stroke();
      ctx.restore();
    }
    // 中心花瓣与高光
    const core = ctx.createRadialGradient(-r * 0.12, -r * 0.12, r * 0.03, 0, 0, r * 0.5);
    core.addColorStop(0, rgba(light, 0.98));
    core.addColorStop(0.6, rgba(rgb, 0.95));
    core.addColorStop(1, rgba(dark, 0.92));
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.43, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = rgba(light, 0.6);
    ctx.lineWidth = Math.max(0.8, r * 0.055);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.21, 0.2, 4.9);
    ctx.stroke();
    ctx.restore();
  }

  _roseHeartSprite() {
    const key = `${this.width}x${this.height}`;
    if (this._romanticArt && this._romanticArtKey === key) return this._romanticArt;
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 640;
    const g = c.getContext('2d');
    const colors = this.rgbColors.length ? this.rgbColors : [[255, 214, 190], [255, 143, 182], [255, 255, 255], [201, 182, 255], [255, 180, 200]];
    const R = 232;
    const scale = R / 16;
    const cx = 320;
    const cy = 320 - 2.538 * scale;
    const point = (t, k = 1) => {
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      return [cx + x * scale * k, cy + y * scale * k];
    };
    const colorOrder = [1, 4, 0, 2, 1, 2, 4, 0];

    // 花瓶感衬叶：围绕花心轮廓的 16 片莫兰迪绿叶
    g.save();
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * TAU + 0.12;
      const [x, y] = point(t, 0.94);
      g.save();
      g.translate(x, y);
      g.rotate(t + Math.PI / 2);
      const leaf = g.createLinearGradient(0, -18, 0, 28);
      leaf.addColorStop(0, 'rgba(126, 160, 127, 0.9)');
      leaf.addColorStop(1, 'rgba(48, 91, 71, 0.9)');
      g.fillStyle = leaf;
      g.beginPath();
      g.moveTo(0, -27);
      g.quadraticCurveTo(25, -4, 0, 32);
      g.quadraticCurveTo(-25, -4, 0, -27);
      g.fill();
      g.restore();
    }
    g.restore();

    // 由 44 朵独立玫瑰组成的心形花墙：外圈、内圈、花心
    const rings = [
      { n: 24, k: 0.96, radius: 22, phase: 0.04, alpha: 0.98 },
      { n: 14, k: 0.68, radius: 19, phase: 0.16, alpha: 1 },
      { n: 6, k: 0.39, radius: 17, phase: 0.33, alpha: 1 },
    ];
    for (let ring = 0; ring < rings.length; ring++) {
      const { n, k, radius, phase, alpha } = rings[ring];
      for (let i = 0; i < n; i++) {
        const t = (i / n) * TAU + phase + ring * 0.07;
        const [x, y] = point(t, k);
        const rgb = colors[colorOrder[(i + ring * 3) % colorOrder.length]] || colors[1];
        this._drawRose(g, x, y + Math.sin(t * 3) * 3, radius * (0.9 + 0.16 * Math.sin(i * 2.1 + ring)), rgb, alpha);
      }
    }
    const [centerX, centerY] = point(0, 0.06);
    this._drawRose(g, centerX, centerY, 20, colors[1], 1);
    this._romanticArt = c;
    this._romanticArtKey = key;
    return c;
  }

  _drawRoseBouquet(ctx, W, H) {
    const time = this.elapsed;
    const sprite = this._roseHeartSprite();
    const size = this.mobile ? Math.min(W * 0.62, H * 0.27) : Math.min(W * 0.27, H * 0.4, 430);
    const cx = W * 0.5;
    const cy = H * (this.mobile ? 0.6 : 0.595);
    const breath = 1 + 0.022 * Math.sin(time * 0.85);
    ctx.save();
    ctx.translate(cx, cy + Math.sin(time * 0.7) * 3);
    ctx.rotate(Math.sin(time * 0.28) * 0.028);
    ctx.scale(breath, breath);
    const halo = ctx.createRadialGradient(0, 0, size * 0.08, 0, 0, size * 0.56);
    halo.addColorStop(0, 'rgba(255, 229, 219, 0.24)');
    halo.addColorStop(0.55, 'rgba(255, 145, 174, 0.1)');
    halo.addColorStop(1, 'rgba(255, 145, 174, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.57, 0, TAU);
    ctx.fill();
    ctx.shadowColor = 'rgba(90, 16, 40, 0.45)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
    ctx.drawImage(sprite, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  _drawRomantic(ctx, dt, W, H) {
    const time = this.elapsed;
    const minDim = Math.min(W, H);

    // 暖玫瑰色天空由 WebGL 主题合成；此处只叠加半透明柔光，保持 3D 车标可见。
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.36, 8, W * 0.5, H * 0.4, Math.max(W, H) * 0.64);
    glow.addColorStop(0, 'rgba(255, 202, 196, 0.28)');
    glow.addColorStop(0.42, 'rgba(255, 132, 170, 0.12)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 柔光散景
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const glint of this.glints) {
      const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * glint.speed + glint.phase));
      const rgb = this.rgbColors[glint.color % this.rgbColors.length] || [255, 220, 220];
      const rad = glint.size * minDim * 3.2;
      const x = glint.x * W;
      const y = glint.y * H * 0.82;
      const bokeh = ctx.createRadialGradient(x, y, 0, x, y, rad);
      bokeh.addColorStop(0, rgba(mixRgb(rgb, [255, 255, 255], 0.4), 0.24 * twinkle));
      bokeh.addColorStop(0.6, rgba(rgb, 0.08 * twinkle));
      bokeh.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = bokeh;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    this._drawRoseBouquet(ctx, W, H);

    // 气球：每组都有轻轻摇摆的细绳和玻璃高光。
    for (const balloon of this.balloons) {
      const x = balloon.x * W + Math.sin(time * balloon.rate + balloon.phase) * balloon.amp * W;
      const y = balloon.y * H + Math.cos(time * balloon.rate * 0.8 + balloon.phase) * balloon.amp * H;
      const mr = balloon.r * minDim;
      const rgb = this.rgbColors[balloon.color % this.rgbColors.length] || [255, 160, 190];
      if (balloon.kind === 'heart') this._drawHeartBalloon(ctx, x, y, mr, rgb, 0.96);
      else this._drawBalloon(ctx, x, y, mr, { color: balloon.color, alpha: 0.93 });
    }

    // 缓缓飘落的玫瑰花瓣
    ctx.save();
    for (const petal of this.rosePetals) {
      petal.y += petal.speed * dt;
      petal.x += (Math.sin(time * petal.rate + petal.phase) * petal.sway + 0.006) * dt;
      petal.rot += petal.vr * dt;
      if (petal.y > 1.1) {
        petal.y = -0.06;
        petal.x = rand(0.02, 0.98);
      }
      if (petal.x < -0.05) petal.x = 1.05;
      else if (petal.x > 1.05) petal.x = -0.05;
      const s = petal.size * minDim;
      const rgb = this.rgbColors[petal.color % this.rgbColors.length] || [255, 170, 190];
      ctx.save();
      ctx.translate(petal.x * W, petal.y * H);
      ctx.rotate(petal.rot);
      ctx.scale(1, petal.aspect * (0.62 + 0.38 * Math.abs(Math.cos(time * 0.8 + petal.phase))));
      ctx.globalAlpha = petal.alpha;
      ctx.fillStyle = rgba(mixRgb(rgb, [255, 255, 255], 0.28), 0.95);
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.25);
      ctx.bezierCurveTo(s * 0.95, -s * 0.62, s * 0.86, s * 0.5, 0, s * 1.12);
      ctx.bezierCurveTo(-s * 0.86, s * 0.5, -s * 0.95, -s * 0.62, 0, -s * 1.25);
      ctx.fill();
      ctx.fillStyle = rgba(rgb, 0.55);
      ctx.beginPath();
      ctx.ellipse(0, s * 0.15, s * 0.28, s * 0.7, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    this._drawGlints(ctx, W, H, 0.72);
  }

  _drawBat(ctx, x, y, size, rgb, alpha, flap) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = rgba(rgb, alpha);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-size * 0.42, -size * 0.9 * flap, -size * 1.18, -size * 0.32 * flap);
    ctx.quadraticCurveTo(-size * 0.82, -size * 0.1, -size * 0.48, size * 0.16);
    ctx.quadraticCurveTo(-size * 0.26, 0, 0, size * 0.36);
    ctx.quadraticCurveTo(size * 0.26, 0, size * 0.48, size * 0.16);
    ctx.quadraticCurveTo(size * 0.82, -size * 0.1, size * 1.18, -size * 0.32 * flap);
    ctx.quadraticCurveTo(size * 0.42, -size * 0.9 * flap, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  _drawHalloween(ctx, dt, W, H) {
    const time = this.elapsed;
    const minDim = Math.min(W, H);
    this._drawStars(ctx, W, H, 0.95);
    // 紫橙交织的淘气雾气
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [cx, cy, color, alpha] of [[0.2, 0.62, 1, 0.1], [0.82, 0.38, 0, 0.1], [0.56, 0.12, 4, 0.06]]) {
      const rgb = this.rgbColors[color] || [255, 160, 90];
      const x = cx * W;
      const y = cy * H;
      const pulse = 0.8 + 0.2 * Math.sin(time * 0.6 + cx * 14);
      const r = minDim * 0.45;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
      glow.addColorStop(0, rgba(rgb, alpha * pulse));
      glow.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
    for (const bat of this.bats) {
      bat.x += bat.dir * bat.speed * dt;
      if (bat.x > 1.14) bat.x = -0.12;
      else if (bat.x < -0.14) bat.x = 1.12;
      const y = bat.y * H + Math.sin(time * bat.rate * 0.65 + bat.phase) * H * 0.035;
      const flap = 0.45 + 0.55 * Math.abs(Math.sin(time * bat.rate * 2 + bat.phase));
      const rgb = mixRgb(this.rgbColors[bat.color % this.rgbColors.length] || [170, 110, 255], [30, 10, 40], 0.35);
      this._drawBat(ctx, bat.x * W, y, bat.size * minDim, rgb, bat.alpha, flap);
    }
    this._drawGlints(ctx, W, H, 1.05);
  }

  _drawHearts(ctx, dt, W, H) {
    const time = this.elapsed;
    const minDim = Math.min(W, H);
    this._drawStars(ctx, W, H, 0.72);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const heart of this.hearts) {
      heart.y -= heart.speed * dt;
      heart.x += (heart.vx + Math.sin(time * heart.rate + heart.phase) * heart.sway) * dt;
      heart.rot += heart.vr * dt;
      if (heart.y < -0.14) {
        Object.assign(heart, this._makeHeart(false), { y: 1.1 });
      }
      if (heart.x < -0.06) heart.x = 1.06;
      else if (heart.x > 1.06) heart.x = -0.06;
      const rgb = this.rgbColors[heart.color % this.rgbColors.length] || [255, 170, 190];
      const pulse = 0.82 + 0.18 * Math.sin(time * 1.4 + heart.phase);
      this._drawHeart(
        ctx,
        heart.x * W,
        heart.y * H,
        heart.size * minDim,
        rgb,
        heart.alpha * pulse,
        heart.outline,
        heart.rot
      );
    }
    ctx.restore();
    this._drawGlints(ctx, W, H, 0.92);
  }

  _drawProposalPetals(ctx, dt, W, H) {
    const time = this.elapsed;
    const minDim = Math.min(W, H);
    this._drawStars(ctx, W, H, 0.94);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const petal of this.rosePetals) {
      petal.y -= petal.speed * dt;
      petal.x += (petal.vx + Math.sin(time * petal.swayRate + petal.phase) * petal.sway) * dt;
      petal.rot += petal.vr * dt;
      if (petal.y < -0.14) {
        Object.assign(petal, this._makeRosePetal(false), { x: rand(0.02, 0.98), y: 1.12 });
      }
      if (petal.x < -0.06) petal.x = 1.06;
      else if (petal.x > 1.06) petal.x = -0.06;
      const s = petal.size * minDim;
      const rgb = this.rgbColors[petal.color % this.rgbColors.length] || [255, 180, 200];
      const pulse = 0.76 + 0.24 * Math.sin(time * 1.3 + petal.phase);
      ctx.save();
      ctx.translate(petal.x * W, petal.y * H);
      ctx.rotate(petal.rot);
      ctx.scale(1, petal.aspect * (0.58 + 0.42 * Math.abs(Math.cos(time * petal.tiltSpeed + petal.phase))));
      ctx.globalAlpha = petal.alpha * pulse;
      const gradient = ctx.createLinearGradient(0, -s * 1.3, 0, s * 1.15);
      gradient.addColorStop(0, rgba(mixRgb(rgb, [255, 255, 255], 0.62), 0.96));
      gradient.addColorStop(0.46, rgba(rgb, 0.9));
      gradient.addColorStop(1, rgba(mixRgb(rgb, [92, 18, 44], 0.3), 0.72));
      ctx.fillStyle = gradient;
      ctx.shadowColor = rgba(rgb, 0.7);
      ctx.shadowBlur = Math.max(5, s * 0.7);
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.28);
      ctx.bezierCurveTo(s * 0.92, -s * 0.66, s * 0.86, s * 0.48, 0, s * 1.14);
      ctx.bezierCurveTo(-s * 0.86, s * 0.48, -s * 0.92, -s * 0.66, 0, -s * 1.28);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = rgba(mixRgb(rgb, [255, 255, 255], 0.7), 0.34);
      ctx.lineWidth = Math.max(0.7, s * 0.09);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.88);
      ctx.quadraticCurveTo(s * 0.28, 0, 0, s * 0.92);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    this._drawGlints(ctx, W, H, 1.12);
  }

  _springFuSprite() {
    if (this._springFu) return this._springFu;
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 640;
    const g = c.getContext('2d');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '900 500px "STKaiti", "KaiTi", "Kaiti SC", "STSong", "Songti SC", "Noto Serif SC", "Microsoft YaHei", serif';
    const fill = g.createLinearGradient(0, 80, 0, 570);
    fill.addColorStop(0, '#fffbe6');
    fill.addColorStop(0.42, '#ffe391');
    fill.addColorStop(0.78, '#ffc55c');
    fill.addColorStop(1, '#ff9d3a');
    g.fillStyle = fill;
    g.shadowColor = 'rgba(255, 160, 53, 0.95)';
    g.shadowBlur = 42;
    g.fillText('福', 320, 330);
    g.fillText('福', 320, 330);
    g.shadowBlur = 0;
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(255, 250, 218, 0.58)';
    g.strokeText('福', 320, 330);
    g.fillStyle = 'rgba(255, 225, 142, 0.85)';
    for (const [x, y, r] of [[76, 100, 15], [566, 114, 12], [556, 548, 10], [86, 544, 9]]) {
      g.beginPath();
      g.moveTo(x, y - r);
      g.quadraticCurveTo(x + r * 0.18, y - r * 0.18, x + r, y);
      g.quadraticCurveTo(x + r * 0.18, y + r * 0.18, x, y + r);
      g.quadraticCurveTo(x - r * 0.18, y + r * 0.18, x - r, y);
      g.quadraticCurveTo(x - r * 0.18, y - r * 0.18, x, y - r);
      g.fill();
    }
    this._springFu = c;
    return c;
  }

  _drawSpring(ctx, dt, W, H) {
    const time = this.elapsed;
    const minDim = Math.min(W, H);

    // 春节：墨蓝夜色里的上元灯会。暖红光晕只作点缀，不再是整屏大红底。
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const ember = ctx.createRadialGradient(W * 0.5, H * 0.42, 10, W * 0.5, H * 0.5, Math.max(W, H) * 0.58);
    ember.addColorStop(0, 'rgba(255, 168, 84, 0.2)');
    ember.addColorStop(0.42, 'rgba(240, 67, 55, 0.085)');
    ember.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = ember;
    ctx.fillRect(0, 0, W, H);
    // 几缕若隐若现的金色云纹流线
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const baseY = H * (0.55 + k * 0.075);
      ctx.strokeStyle = `rgba(255, 204, 122, ${0.085 - k * 0.018})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = -40; x <= W + 40; x += 24) {
        const y = baseY + Math.sin(x * 0.006 + time * 0.16 + k * 1.8) * (minDim * 0.035) + Math.sin(x * 0.013 - time * 0.11 + k) * 8;
        if (x === -40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    this._drawFireworks(ctx, dt, W, H);

    // 漂浮在夜色里的金色小「福」字
    for (const glyph of this.glyphs) {
      const x = glyph.x * W + Math.sin(time * glyph.speed * 1.8 + glyph.phase) * 12;
      const y = glyph.y * H + Math.sin(time * glyph.speed * 2.6 + glyph.phase) * 16;
      ctx.save();
      ctx.font = `700 ${glyph.size}px "STKaiti", "Kaiti SC", "KaiTi", "Songti SC", "Noto Serif SC", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = `rgba(255, 211, 126, ${glyph.alpha * (0.82 + 0.18 * Math.sin(time * 0.75 + glyph.phase))})`;
      ctx.shadowColor = 'rgba(255, 145, 62, 0.85)';
      ctx.shadowBlur = 20;
      ctx.fillText('福', x, y);
      ctx.restore();
    }

    // 三盏宫灯组成上元灯会的主视觉：中央一盏最大，两侧略低略小，在夜风里轻轻摆动。
    const swayMain = Math.sin(time * 0.58 + 0.4) * 0.028;
    const swayLeft = Math.sin(time * 0.67 + 2.1) * 0.035;
    const swayRight = Math.sin(time * 0.62 + 4.0) * 0.034;
    if (this.mobile) {
      const cx = W * 0.5;
      this._drawLantern(ctx, cx - W * 0.205, H * 0.245, 0.66, swayLeft, 1);
      this._drawLantern(ctx, cx + W * 0.205, H * 0.255, 0.64, swayRight, -1);
      this._drawLantern(ctx, cx, H * 0.185, 1.08, swayMain, 1);
    } else {
      const cx = W * 0.5;
      const scale = clamp(W / 1440, 0.8, 1.16);
      this._drawLantern(ctx, cx - minDim * 0.205, H * 0.165, scale * 0.92, swayLeft, 1);
      this._drawLantern(ctx, cx + minDim * 0.205, H * 0.175, scale * 0.9, swayRight, -1);
      this._drawLantern(ctx, cx, H * 0.07, scale * 1.56, swayMain, 1);
    }
    this._drawGlints(ctx, W, H, 0.9);
  }

  _drawLantern(ctx, cx, startY, scale, sway, direction) {
    ctx.save();
    ctx.translate(cx, startY);
    ctx.rotate(sway);
    const s = scale;

    // 吊绳与顶部金环
    ctx.strokeStyle = 'rgba(255, 211, 122, 0.62)';
    ctx.lineWidth = Math.max(1, 1.6 * s);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 62 * s);
    ctx.stroke();

    const bodyTop = 70 * s;
    const bodyCy = bodyTop + 43 * s;
    const bodyRx = 36 * s;
    const bodyRy = 43 * s;

    // 暖光光晕
    const halo = ctx.createRadialGradient(0, bodyCy, 4 * s, 0, bodyCy, 110 * s);
    halo.addColorStop(0, 'rgba(255, 108, 64, 0.32)');
    halo.addColorStop(0.48, 'rgba(255, 72, 42, 0.12)');
    halo.addColorStop(1, 'rgba(255, 72, 42, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(-120 * s, bodyCy - 120 * s, 240 * s, 240 * s);

    // 顶部金盖
    ctx.fillStyle = '#f2c566';
    ctx.shadowColor = 'rgba(255, 190, 80, 0.9)';
    ctx.shadowBlur = 8 * s;
    this._roundRect(ctx, -20 * s, bodyTop - 5 * s, 40 * s, 10 * s, 4 * s);
    ctx.fill();
    ctx.shadowBlur = 0;

    // 灯身
    ctx.save();
    ctx.shadowColor = 'rgba(255, 92, 48, 0.95)';
    ctx.shadowBlur = 24 * s;
    const bodyGradient = ctx.createRadialGradient(-10 * s, bodyCy - 12 * s, 2 * s, 0, bodyCy, bodyRy * 1.25);
    bodyGradient.addColorStop(0, '#ffb56e');
    bodyGradient.addColorStop(0.28, '#ff6c3f');
    bodyGradient.addColorStop(0.68, '#d92528');
    bodyGradient.addColorStop(1, '#8b0c16');
    ctx.fillStyle = bodyGradient;
    ctx.beginPath();
    ctx.ellipse(0, bodyCy, bodyRx, bodyRy, 0, 0, TAU);
    ctx.fill();
    ctx.restore();

    // 灯笼骨线
    ctx.strokeStyle = 'rgba(255, 223, 148, 0.26)';
    ctx.lineWidth = 1 * s;
    for (const k of [0.56, 1.02]) {
      ctx.beginPath();
      ctx.ellipse(0, bodyCy, bodyRx * k, bodyRy, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, bodyTop + 2 * s);
    ctx.lineTo(0, bodyTop + 86 * s);
    ctx.stroke();

    // 金边与底部金盖
    ctx.strokeStyle = 'rgba(255, 211, 122, 0.58)';
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath();
    ctx.ellipse(0, bodyCy, bodyRx - 1 * s, bodyRy - 1 * s, 0, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#f2c566';
    ctx.shadowColor = 'rgba(255, 190, 80, 0.9)';
    ctx.shadowBlur = 8 * s;
    this._roundRect(ctx, -18 * s, bodyTop + 82 * s, 36 * s, 9 * s, 3.5 * s);
    ctx.fill();
    ctx.shadowBlur = 0;

    // 福字
    ctx.save();
    ctx.font = `700 ${50 * s}px "STKaiti", "Kaiti SC", "KaiTi", "Songti SC", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff1c0';
    ctx.shadowColor = 'rgba(255, 226, 154, 0.95)';
    ctx.shadowBlur = 10 * s;
    ctx.fillText('福', 0, bodyCy + 2 * s);
    ctx.restore();

    // 流苏
    ctx.strokeStyle = '#efc05e';
    ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      const offset = i * 3.3 * s;
      const drift = direction * Math.sin(this.elapsed * 1.3 + i * 0.6) * 3 * s;
      ctx.lineWidth = (i === 0 ? 2.4 : 1.6) * s;
      ctx.globalAlpha = i === 0 ? 0.9 : 0.68;
      ctx.beginPath();
      ctx.moveTo(offset * 0.3, bodyTop + 93 * s);
      ctx.quadraticCurveTo(offset, bodyTop + 116 * s, offset + drift, bodyTop + 142 * s + Math.abs(i) * 2 * s);
      ctx.stroke();
    }
    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  _drawMeteorShower(ctx, dt, W, H) {
    this._drawStars(ctx, W, H, 1);
    const time = this.elapsed;
    const mobile = this.mobile;
    const rate = this.reduced ? 0.6 : mobile ? 1.6 : 3.0;
    this.meteorSpawn += dt * rate;
    while (this.meteorSpawn >= 1) {
      this.meteorSpawn -= 1;
      if (this.meteors.length < (mobile ? 18 : 34)) this._spawnMeteor(W, H);
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const meteor = this.meteors[i];
      meteor.x += meteor.vx * dt;
      meteor.y += meteor.vy * dt;
      meteor.age += dt;
      if (
        meteor.age > meteor.life ||
        meteor.x < -meteor.length - 60 ||
        meteor.y > H + meteor.length ||
        meteor.x > W + meteor.length
      ) {
        this.meteors.splice(i, 1);
        continue;
      }
      const fadeIn = clamp(meteor.age / 0.12, 0, 1);
      const fadeOut = clamp((meteor.life - meteor.age) / 0.3, 0, 1);
      const alpha = meteor.alpha * fadeIn * fadeOut;
      if (alpha <= 0.01) continue;
      const headX = meteor.x;
      const headY = meteor.y;
      const speed = Math.hypot(meteor.vx, meteor.vy) || 1;
      const nx = meteor.vx / speed;
      const ny = meteor.vy / speed;
      const tailX = headX - nx * meteor.length;
      const tailY = headY - ny * meteor.length;
      const rgb = this.rgbColors[meteor.color % this.rgbColors.length] || [220, 235, 255];

      const gradient = ctx.createLinearGradient(tailX, tailY, headX, headY);
      gradient.addColorStop(0, rgba(rgb, 0));
      gradient.addColorStop(0.55, rgba(rgb, alpha * 0.28));
      gradient.addColorStop(0.92, rgba(rgb, alpha * 0.9));
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
      ctx.strokeStyle = gradient;
      ctx.lineWidth = meteor.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(headX, headY);
      ctx.stroke();

      // 头部辉光
      const glow = ctx.createRadialGradient(headX, headY, 0, headX, headY, meteor.width * 6.5);
      glow.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      glow.addColorStop(0.18, rgba(rgb, alpha * 0.75));
      glow.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(headX, headY, meteor.width * 6.5, 0, TAU);
      ctx.fill();

      // 极少数火流星带一小段碎屑
      if (meteor.big) {
        ctx.fillStyle = rgba(rgb, alpha * 0.55);
        for (let k = 0; k < 3; k++) {
          const t = 0.72 + k * 0.09;
          ctx.beginPath();
          ctx.arc(headX - nx * meteor.length * t + Math.sin(time * 4 + k) * 2, headY - ny * meteor.length * t + Math.cos(time * 3 + k) * 2, 1.4, 0, TAU);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  _spawnMeteor(W, H) {
    const big = Math.random() < 0.1;
    const angle = (Math.PI * 0.72) + rand(-0.11, 0.11);
    const speed = (big ? rand(170, 250) : rand(210, 360)) * (this.mobile ? 0.82 : 1);
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    const length = big ? rand(300, 440) : rand(110, 250);
    this.meteors.push({
      x: rand(0.15, 1.05) * W,
      y: rand(-0.16, 0.34) * H,
      vx,
      vy,
      length,
      width: big ? rand(2.8, 3.8) : rand(1.1, 2.3),
      alpha: rand(0.55, 1),
      color: Math.floor(Math.random() * this.rgbColors.length),
      age: 0,
      life: rand(3.2, 5.2),
      big,
    });
  }

  _drawFireworks(ctx, dt, W, H) {
    const time = this.elapsed;
    const mobile = this.mobile;
    const maxRockets = mobile ? 3 : 6;

    // 自动升空
    this.fireworkSpawn -= dt;
    if (this.fireworkSpawn <= 0) {
      this.fireworkSpawn = this.reduced ? rand(2.6, 4.0) : mobile ? rand(0.95, 1.75) : rand(0.48, 0.98);
      if (this.rockets.length < maxRockets) {
        this._spawnRocket(W, H);
        if (!mobile && !this.reduced && Math.random() < 0.34) this._spawnRocket(W, H, 0.12);
      }
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 爆裂瞬间的柔光闪
    for (let i = this.flares.length - 1; i >= 0; i--) {
      const flare = this.flares[i];
      flare.age += dt;
      if (flare.age >= flare.life) {
        this.flares.splice(i, 1);
        continue;
      }
      const t = flare.age / flare.life;
      const rgb = this.rgbColors[flare.color % this.rgbColors.length] || [255, 255, 255];
      const radius = flare.radius * (0.55 + 0.7 * t);
      const glow = ctx.createRadialGradient(flare.x, flare.y, 0, flare.x, flare.y, radius);
      glow.addColorStop(0, `rgba(255, 255, 255, ${0.55 * (1 - t)})`);
      glow.addColorStop(0.26, rgba(rgb, 0.32 * (1 - t)));
      glow.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(flare.x, flare.y, radius, 0, TAU);
      ctx.fill();
    }

    // 火箭升空
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const rocket = this.rockets[i];
      rocket.age += dt;
      const t = rocket.age / rocket.duration;
      const x = rocket.x0 + (rocket.x1 - rocket.x0) * t;
      const y = rocket.y0 + (rocket.y1 - rocket.y0) * (1 - (1 - clamp(t, 0, 1)) * (1 - clamp(t, 0, 1)));
      const rgb = this.rgbColors[rocket.color % this.rgbColors.length];
      const tailY = y + 54 * (1 - t * 0.35);
      const trail = ctx.createLinearGradient(x, y, x, tailY);
      trail.addColorStop(0, `rgba(255, 248, 230, ${0.95 - t * 0.5})`);
      trail.addColorStop(0.3, rgba(rgb, 0.7 - t * 0.4));
      trail.addColorStop(1, rgba(rgb, 0));
      ctx.strokeStyle = trail;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, tailY);
      ctx.stroke();
      const head = ctx.createRadialGradient(x, y, 0, x, y, 11);
      head.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      head.addColorStop(0.3, rgba(rgb, 0.6));
      head.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = head;
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, TAU);
      ctx.fill();
      if (t >= 1) {
        this.rockets.splice(i, 1);
        this._burst(x, y, rocket);
      }
    }

    // 烟花火星（带拖尾）
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const spark = this.sparks[i];
      spark.age += dt;
      if (spark.age < 0) continue;
      if (spark.age >= spark.life) {
        this.sparks.splice(i, 1);
        continue;
      }
      spark.px = spark.x;
      spark.py = spark.y;
      spark.vx *= Math.exp(-spark.drag * dt);
      spark.vy = spark.vy * Math.exp(-spark.drag * dt) + spark.gravity * dt;
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      const lifeT = spark.age / spark.life;
      if (spark.y > H + 40) {
        this.sparks.splice(i, 1);
        continue;
      }
      const alpha = Math.min(1, spark.age * 14) * Math.pow(1 - lifeT, 0.55) * spark.alpha;
      const rgb = this.rgbColors[spark.color % this.rgbColors.length];
      const tail = 0.072;
      ctx.strokeStyle = rgba(rgb, alpha * 0.9);
      ctx.lineWidth = spark.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(spark.x - spark.vx * tail, spark.y - spark.vy * tail);
      ctx.lineTo(spark.x, spark.y);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 252, 238, ${alpha})`;
      ctx.globalAlpha = 0.96;
      ctx.beginPath();
      ctx.arc(spark.x, spark.y, spark.width * 0.95 + 0.55, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      if (spark.twinkle && Math.sin(time * 22 + spark.seed * 80) > 0.55) {
        ctx.fillStyle = `rgba(255, 240, 195, ${alpha * 0.8})`;
        ctx.beginPath();
        ctx.arc(spark.x + 1.5, spark.y - 1.5, 1.2, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _spawnRocket(W, H, delay = 0) {
    const color = Math.floor(Math.random() * this.rgbColors.length);
    // 优先在画面两侧的开阔夜空绽放，避免全部被居中的星河树挡住。
    const side = Math.random();
    const targetX = side < 0.38
      ? rand(0.12, 0.3)
      : side < 0.76
        ? rand(0.7, 0.88)
        : rand(0.36, 0.64);
    const x0 = clamp((targetX + rand(-0.07, 0.07)) * W, 0.06 * W, 0.94 * W);
    const x1 = clamp(targetX * W + rand(-0.035, 0.035) * W, 0.04 * W, 0.96 * W);
    const y0 = H * rand(0.7, 0.82);
    const y1 = H * rand(0.08, 0.4);
    this.rockets.push({
      x0, y0, x1, y1,
      color,
      age: -delay,
      duration: rand(0.65, 1.05),
      style: Math.random(),
      size: rand(0.72, 1.15),
      seed: Math.random(),
    });
  }

  _burst(x, y, rocket) {
    const mobile = this.mobile;
    const grand = this.effect === 'fireworks' || this.effect === 'lanterns' || this.effect === 'partyRibbons';
    const count = grand
      ? (mobile ? 84 : 156) + Math.floor(Math.random() * (mobile ? 32 : 56))
      : (mobile ? 52 : 94) + Math.floor(Math.random() * (mobile ? 24 : 44));
    // 新年 / 春节 / 提车使用与圣诞树入场星火同级的盛大烟花。
    const base = Math.min(this.width, this.height) * (mobile ? 0.095 : 0.126) * rocket.size * (grand ? 1.78 : 1);
    const style = rocket.style;
    this.flares.push({
      x,
      y,
      age: 0,
      life: 0.34,
      radius: base * 2.3,
      color: rocket.color,
    });
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * TAU + rand(-0.06, 0.06);
      const ring = style < 0.26;
      const speed = ring ? base * rand(0.88, 1.02) : base * Math.pow(Math.random(), 0.55) * rand(0.62, 1.18);
      const color = Math.random() < 0.72 ? rocket.color : Math.floor(Math.random() * this.rgbColors.length);
      this.sparks.push({
        x, y,
        px: x, py: y,
        vx: Math.cos(angle) * speed * rand(0.9, 1.1),
        vy: Math.sin(angle) * speed * rand(0.9, 1.1),
        gravity: rand(34, 62),
        drag: rand(0.85, 1.25),
        life: rand(1.05, 2.15),
        age: -Math.random() * 0.13,
        width: rand(1.15, 2.25),
        alpha: rand(0.78, 1),
        color,
        twinkle: Math.random() < 0.34,
        seed: Math.random(),
      });
    }
    // 内层亮芯
    const inner = Math.floor(count * 0.28);
    for (let i = 0; i < inner; i++) {
      const angle = Math.random() * TAU;
      const speed = Math.random() * base * 0.42;
      this.sparks.push({
        x, y, px: x, py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: rand(12, 28),
        drag: 1.35,
        life: rand(0.4, 0.85),
        age: -Math.random() * 0.16,
        width: rand(1.1, 2.3),
        alpha: rand(0.78, 1),
        color: Math.floor(Math.random() * this.rgbColors.length),
        twinkle: false,
        seed: Math.random(),
      });
    }
    const max = this.mobile ? (grand ? 1250 : 760) : (grand ? 2600 : 1700);
    if (this.sparks.length > max) this.sparks.splice(0, this.sparks.length - max);
  }
}
