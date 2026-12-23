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
    this.seasonParticles = [];
    this.season = null;
    this.noStars = false;
    this.newyearShowTime = 0;
    this.newyearWasFireworks = false;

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
    this.season = atmosphere.season || null;
    this.noStars = Boolean(atmosphere.noGalaxy || atmosphere.solar);
    this.newyearShowTime = 0;
    this.newyearWasFireworks = false;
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
    this.seasonParticles = [];
    this.meteorSpawn = 0;
    this.fireworkSpawn = 0.28;
    this.elapsed = 0;
    this._seed();
    this._layoutStatic();
    if (this.atmosphereId !== 'newyear' && (this.effect === 'fireworks' || this.effect === 'lanterns') && this.width > 10 && this.height > 10) {
      this._spawnRocket(this.width, this.height);
      this._spawnRocket(this.width, this.height, 0.18);
    }
    if (this.atmosphereId === 'delivery' && this.width > 10 && this.height > 10) {
      // 提车场景切换时先点亮几枚彩色烟花，配合祝福大字。
      this._spawnRocket(this.width, this.height, 0);
      this._spawnRocket(this.width, this.height, 0.14);
      this._spawnRocket(this.width, this.height, 0.28);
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
      // 春节不再飘落金箔叶子，改为更醒目的悬浮「福」字。
      this.petals = [];
      this.glyphs = this.mobile
        ? [
            { x: 0.88, y: 0.52, size: 52, phase: 0.4, speed: 0.09, alpha: 0.18 },
            { x: 0.1, y: 0.64, size: 40, phase: 2.1, speed: 0.07, alpha: 0.14 },
          ]
        : [
            { x: 0.93, y: 0.55, size: 74, phase: 0.4, speed: 0.09, alpha: 0.18 },
            { x: 0.065, y: 0.7, size: 58, phase: 2.1, speed: 0.07, alpha: 0.14 },
            { x: 0.82, y: 0.36, size: 46, phase: 4.2, speed: 0.06, alpha: 0.11 },
          ];
      // 春节场景保留烟花，与灯笼、福字叠加；居中主造型使用三维福字粒子。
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
      // 提车场景：保留礼花纸屑和星点，不再向上升起彩带流。
      this.ribbons = [];
      this.confetti = Array.from({ length: this.mobile ? 34 : 68 }, () => {
        const piece = this._makeConfetto(true);
        piece.shape = 'rect';
        return piece;
      });
      this.glints = Array.from({ length: this.mobile ? 10 : 20 }, () => this._makeGlint());
    }

    if (this.effect === 'hearts') {
      this.hearts = Array.from({ length: this.mobile ? 12 : 26 }, () => this._makeHeart(true));
      this.glints = Array.from({ length: this.mobile ? 12 : 28 }, () => this._makeGlint());
    }

    if (this.effect === 'petals') {
      this.rosePetals = Array.from({ length: this.mobile ? 18 : 42 }, () => this._makeRosePetal(true));
      this.glints = Array.from({ length: this.mobile ? 22 : 54 }, () => this._makeGlint());
    }

    if (this.effect === 'seasonal') this._seedSeason();
  }

  _seedSeason() {
    const season = this.season || 'spring';
    const count = this.mobile ? 34 : 66;
    const colors = this.rgbColors.length ? this.rgbColors : [[255, 255, 255]];
    const colorAt = () => colors[Math.floor(Math.random() * colors.length)] || [255, 255, 255];
    this.seasonParticles = Array.from({ length: count }, () => {
      const base = {
        x: Math.random(),
        y: Math.random(),
        phase: rand(0, TAU),
        color: colorAt(),
        alpha: rand(0.42, 0.9),
      };
      if (season === 'summer') {
        return { ...base, kind: 'firefly', size: rand(1.1, 2.6), vx: rand(-0.025, 0.025), vy: rand(-0.015, 0.02), speed: rand(0.6, 1.8), alpha: rand(0.35, 0.9) };
      }
      if (season === 'winter') {
        return { ...base, kind: 'snow', size: rand(1.2, 3.6), vx: rand(-0.016, 0.016), vy: rand(0.02, 0.06), sway: rand(0.25, 0.85), speed: rand(0.4, 1.1), alpha: rand(0.38, 0.86) };
      }
      if (season === 'autumn') {
        return { ...base, kind: 'leaf', size: rand(4, 9), aspect: rand(0.45, 0.7), vx: rand(-0.025, 0.02), vy: rand(0.018, 0.048), rot: rand(0, TAU), vr: rand(-1.6, 1.6), sway: rand(0.3, 1.0), speed: rand(0.7, 1.5), alpha: rand(0.5, 0.9) };
      }
      return { ...base, kind: 'petal', size: rand(3.2, 7.2), aspect: rand(0.4, 0.68), vx: rand(-0.02, 0.02), vy: rand(0.016, 0.042), rot: rand(0, TAU), vr: rand(-1.5, 1.5), sway: rand(0.3, 0.9), speed: rand(0.6, 1.3), alpha: rand(0.45, 0.88) };
    });
  }

  _drawSeasonal(ctx, dt, W, H) {
    // 节气/季节场景不绘制星空，只保留四季物候粒子。
    const time = this.elapsed;
    for (const particle of this.seasonParticles) {
      if (particle.kind === 'firefly') {
        particle.x += (particle.vx + Math.sin(time * particle.speed + particle.phase) * 0.018) * dt;
        particle.y += (particle.vy + Math.cos(time * particle.speed * 0.8 + particle.phase) * 0.012) * dt;
        if (particle.y < -0.08) particle.y = 1.08;
        if (particle.y > 1.08) particle.y = -0.08;
      } else {
        const fall = particle.kind === 'snow' ? 1 : particle.kind === 'leaf' ? 0.78 : 0.82;
        particle.x += (particle.vx + Math.sin(time * (particle.speed || 0.8) + particle.phase) * (particle.sway || 0.4) * 0.02) * dt * 60;
        particle.y += particle.vy * dt * 60 * fall;
        particle.rot += (particle.vr || 0) * dt;
        if (particle.y > 1.08) {
          particle.y = -0.08;
          particle.x = Math.random();
        }
      }
      if (particle.x < -0.08) particle.x = 1.08;
      else if (particle.x > 1.08) particle.x = -0.08;

      const x = particle.x * W;
      const y = particle.y * H;
      const rgb = particle.color;
      const alpha = particle.alpha;
      if (particle.kind === 'firefly') {
        const pulse = 0.55 + 0.45 * Math.sin(time * particle.speed * 2.2 + particle.phase);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = rgba(rgb, alpha * pulse * 0.22);
        ctx.beginPath();
        ctx.arc(x, y, particle.size * 4.2, 0, TAU);
        ctx.fill();
        ctx.fillStyle = rgba(rgb, alpha * pulse);
        ctx.beginPath();
        ctx.arc(x, y, particle.size, 0, TAU);
        ctx.fill();
        ctx.restore();
      } else if (particle.kind === 'snow') {
        const twinkle = 0.7 + 0.3 * Math.sin(time * particle.speed * 1.8 + particle.phase);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(x, y, particle.size, 0, TAU);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(particle.rot || 0);
        ctx.scale(1, particle.aspect || 0.6);
        ctx.fillStyle = rgba(mixRgb(rgb, [255, 255, 255], particle.kind === 'petal' ? 0.24 : 0.08), alpha * 0.86);
        ctx.beginPath();
        ctx.ellipse(0, 0, particle.size, particle.size * (particle.kind === 'leaf' ? 0.62 : 0.82), 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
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
    // 保持与 WebGL 主场景一致的逐帧 60fps 绘制，不再对 2D 特效降帧。
    this.elapsed += dt;
    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    if (this.effect === 'seasonal') this._drawSeasonal(ctx, dt, W, H);
    else if (this.effect === 'fireworks') this._drawFireworks(ctx, dt, W, H);
    else if (this.effect === 'lanterns') this._drawSpring(ctx, dt, W, H);
    else if (this.effect === 'meteors') this._drawMeteorShower(ctx, dt, W, H);
    else if (this.effect === 'confetti') this._drawBirthday(ctx, dt, W, H);
    else if (this.effect === 'hearts') this._drawHearts(ctx, dt, W, H);
    else if (this.effect === 'petals') this._drawProposalPetals(ctx, dt, W, H);
    else if (this.effect === 'partyRibbons') this._drawPartyRibbons(ctx, dt, W, H);
    else this._drawAuroraDust(ctx, dt, W, H);

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  _drawStars(ctx, W, H, strength = 1) {
    if (this.noStars || !this.stars.length) return;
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
    const side = Math.random() < 0.5 ? -1 : 1;
    const age = initial ? rand(0.1, 1.9) : 0;
    const life = rand(2.3, 3.6);
    const ribbon = {
      side,
      x: side < 0 ? rand(0.05, 0.14) : rand(0.86, 0.95),
      y: rand(0.83, 0.9),
      vx: -side * rand(0.07, 0.16),
      vy: -rand(0.24, 0.38),
      gravity: rand(0.15, 0.22),
      drag: rand(0.32, 0.5),
      age,
      life: Math.max(life, age + 0.9),
      width: rand(2.2, 4.8),
      length: rand(0.1, 0.2),
      color: Math.floor(Math.random() * Math.max(1, this.rgbColors.length)),
      phase: rand(0, TAU),
      rate: rand(1.1, 2.2),
      wave: rand(0.012, 0.035),
      alpha: rand(0.7, 0.95),
    };
    if (initial) {
      for (let t = 0; t < age; t += 0.08) {
        ribbon.vy += ribbon.gravity * 0.08;
        ribbon.vx *= Math.exp(-ribbon.drag * 0.08);
        ribbon.x += ribbon.vx * 0.08;
        ribbon.y += ribbon.vy * 0.08;
        if (ribbon.y > 1.18) break;
      }
    }
    return ribbon;
  }

  _drawGlints(ctx, W, H, strength = 1) {
    if (this.noStars || !this.glints.length) return;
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
    if (this.atmosphereId === 'delivery') this._drawFireworks(ctx, dt, W, H);
    this._drawStars(ctx, W, H, 0.66);

    // 两侧礼花筒口的柔和闪光
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const cx of [0.055, 0.945]) {
      const x = cx * W;
      const y = H * 0.86;
      const pulse = 0.62 + 0.38 * Math.sin(time * 3.0 + cx * 9.0);
      const glow = ctx.createRadialGradient(x, y, 0, x, y, minDim * 0.18);
      glow.addColorStop(0, `rgba(255, 252, 238, ${0.3 * pulse})`);
      glow.addColorStop(0.35, rgba(this.rgbColors[0] || [255, 210, 140], 0.15 * pulse));
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, minDim * 0.18, 0, TAU);
      ctx.fill();
    }

    // 彩带从两侧礼花筒斜向上喷出，再受重力下落
    for (const ribbon of this.ribbons) {
      ribbon.age += dt;
      if (ribbon.age < 0) continue;
      if (
        ribbon.age > ribbon.life ||
        ribbon.x < -0.16 ||
        ribbon.x > 1.16 ||
        ribbon.y > 1.18 ||
        ribbon.y < -0.4
      ) {
        Object.assign(ribbon, this._makeRibbon(false));
        continue;
      }
      ribbon.vy += ribbon.gravity * dt;
      ribbon.vx *= Math.exp(-ribbon.drag * dt);
      ribbon.x += ribbon.vx * dt;
      ribbon.y += ribbon.vy * dt;
      const headX = ribbon.x * W;
      const headY = ribbon.y * H;
      const tailX = (ribbon.x - ribbon.vx * 0.55) * W;
      const tailY = (ribbon.y - ribbon.vy * 0.55) * H;
      const dx = headX - tailX;
      const dy = headY - tailY;
      const len = Math.hypot(dx, dy);
      if (len < 2) continue;
      const px = -dy / len;
      const py = dx / len;
      const wobble = Math.sin(time * ribbon.rate + ribbon.phase) * ribbon.wave * minDim;
      const mx1 = tailX + dx * 0.34 + px * wobble;
      const my1 = tailY + dy * 0.34 + py * wobble;
      const mx2 = tailX + dx * 0.67 - px * wobble * 0.82;
      const my2 = tailY + dy * 0.67 - py * wobble * 0.82;
      const rgb = this.rgbColors[ribbon.color % this.rgbColors.length] || [255, 220, 160];
      const lifeT = ribbon.age / ribbon.life;
      const fade = clamp(ribbon.age / 0.25, 0, 1) * clamp((ribbon.life - ribbon.age) / 0.6, 0, 1);
      const alpha = ribbon.alpha * fade * (0.76 + 0.24 * Math.sin(time * 2.1 + ribbon.phase));
      const grad = ctx.createLinearGradient(tailX, tailY, headX, headY);
      grad.addColorStop(0, rgba(rgb, 0));
      grad.addColorStop(0.35, rgba(rgb, alpha * 0.42));
      grad.addColorStop(0.86, rgba(mixRgb(rgb, [255, 255, 255], 0.36), alpha * 0.92));
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.98)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = ribbon.width * (0.72 + 0.5 * lifeT);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.quadraticCurveTo(mx1, my1, (mx1 + mx2) / 2, (my1 + my2) / 2);
      ctx.quadraticCurveTo(mx2, my2, headX, headY);
      ctx.stroke();

      ctx.strokeStyle = rgba(mixRgb(rgb, [255, 255, 255], 0.74), alpha * 0.52);
      ctx.lineWidth = Math.max(0.8, ribbon.width * 0.28);
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.quadraticCurveTo(mx1, my1 + 2, (mx1 + mx2) / 2, (my1 + my2) / 2 + 2);
      ctx.quadraticCurveTo(mx2, my2 + 2, headX, headY);
      ctx.stroke();

      const glow = ctx.createRadialGradient(headX, headY, 0, headX, headY, ribbon.width * 5.4);
      glow.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      glow.addColorStop(0.3, rgba(rgb, alpha * 0.55));
      glow.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(headX, headY, ribbon.width * 5.4, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // 彩纸屑雨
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

    this._drawGlints(ctx, W, H, 0.82);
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

  _drawSpring(ctx, dt, W, H) {
    const time = this.elapsed;
    // 春节场景先绘制烟花，再叠加灯笼、福字与金箔花瓣。
    this._drawFireworks(ctx, dt, W, H);
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';

    // 灯笼（桌面端显示，移动端让位给内容）
    if (W >= 760) {
      const scale = clamp(W / 1440, 0.76, 1.08);
      const swayA = Math.sin(time * 0.72 + 0.3) * 0.035;
      const swayB = Math.sin(time * 0.64 + 1.8) * 0.035;
      const leftX = Math.max(43 * scale + 7, W * 0.038);
      const rightX = W - Math.max(43 * scale + 7, W * 0.038);
      this._drawLantern(ctx, leftX, Math.max(58, H * 0.07), scale, swayA, 1);
      this._drawLantern(ctx, rightX, Math.max(58, H * 0.07), scale * 0.94, swayB, -1);
    }

    ctx.restore();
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
    // 流星数量比之前减少约 3/4，避免画面过于密集。
    const rate = this.reduced ? 0.35 : mobile ? 1.1 : 2.2;
    this.meteorSpawn += dt * rate;
    while (this.meteorSpawn >= 1) {
      this.meteorSpawn -= 1;
      if (this.meteors.length < (mobile ? 7 : 16)) this._spawnMeteor(W, H);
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
    const big = Math.random() < 0.13;
    // 左右两个方向都可能出现，角度、速度、长度、寿命与位置都随机，避免整齐划一。
    const fromLeft = Math.random() < 0.5;
    const angle = fromLeft ? rand(Math.PI * 0.16, Math.PI * 0.38) : rand(Math.PI * 0.62, Math.PI * 0.84);
    const speed = (big ? rand(120, 240) : rand(150, 360)) * (this.mobile ? 0.88 : 1);
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    const length = big ? rand(280, 460) : rand(90, 230);
    this.meteors.push({
      x: (fromLeft ? rand(-0.2, 0.58) : rand(0.42, 1.2)) * W,
      y: rand(-0.24, 0.34) * H,
      vx,
      vy,
      length,
      width: big ? rand(2.8, 3.8) : rand(1.1, 2.3),
      alpha: rand(0.55, 1),
      color: Math.floor(Math.random() * this.rgbColors.length),
      age: 0,
      life: big ? rand(2.5, 4.1) : rand(2.1, 4.4),
      big,
    });
  }

  _drawFireworks(ctx, dt, W, H) {
    const time = this.elapsed;
    const mobile = this.mobile;
    const delivery = this.atmosphereId === 'delivery';
    const maxRockets = delivery ? (mobile ? 5 : 9) : (mobile ? 3 : 6);

    // 新年场景：5 秒倒计时 → 2.5 秒年份 → 6 秒烟花秀，循环播放。
    let autoFireworks = true;
    if (this.atmosphereId === 'newyear') {
      this.newyearShowTime += dt;
      const cycle = 13.5;
      if (this.newyearShowTime >= cycle) this.newyearShowTime %= cycle;
      const show = this.newyearShowTime >= 7.5;
      if (!show && this.newyearWasFireworks) {
        this.rockets = [];
        this.flares = [];
        this.sparks = [];
      }
      this.newyearWasFireworks = show;
      autoFireworks = show;
    }

    // 自动升空
    if (autoFireworks) {
      this.fireworkSpawn -= dt;
      if (this.fireworkSpawn <= 0) {
        this.fireworkSpawn = delivery
          ? (this.reduced ? rand(1.6, 2.6) : mobile ? rand(0.55, 1.0) : rand(0.28, 0.58))
          : (this.reduced ? rand(2.6, 4.0) : mobile ? rand(0.95, 1.75) : rand(0.48, 0.98));
        if (this.rockets.length < maxRockets) {
          this._spawnRocket(W, H);
          if (!mobile && !this.reduced && Math.random() < (delivery ? 0.45 : 0.34)) this._spawnRocket(W, H, 0.12);
        }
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

  triggerBurst(count = 4) {
    if (!this.ctx || this.width <= 10 || this.height <= 10) return;
    for (let i = 0; i < count; i++) this._spawnRocket(this.width, this.height, i * 0.06);
    this.fireworkSpawn = Math.min(this.fireworkSpawn, 0.1);
  }

  _spawnRocket(W, H, delay = 0) {
    const color = Math.floor(Math.random() * this.rgbColors.length);
    // 优先在画面两侧的开阔夜空绽放，避免全部被居中的星河树挡住。
    const side = Math.random();
    const targetX = this.atmosphereId === 'spring'
      ? (side < 0.5 ? rand(0.12, 0.3) : rand(0.7, 0.88))
      : side < 0.38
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
    const count = (mobile ? 52 : 94) + Math.floor(Math.random() * (mobile ? 24 : 44));
    // 与圣诞树入场星爆量级对齐：把烟花绽开半径提升到原来的约 1.75 倍。
    const base = Math.min(this.width, this.height) * (mobile ? 0.18 : 0.22) * rocket.size;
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
        age: 0,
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
        age: 0,
        width: rand(1.1, 2.3),
        alpha: rand(0.78, 1),
        color: Math.floor(Math.random() * this.rgbColors.length),
        twinkle: false,
        seed: Math.random(),
      });
    }
    const max = this.mobile ? 760 : 1700;
    if (this.sparks.length > max) this.sparks.splice(0, this.sparks.length - max);
  }
}
