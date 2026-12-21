import * as THREE from 'three';
import { getBrand } from '../config/brands.js';
import { fitBrandMark } from '../config/brandMetrics.js';

const TEX_W = 1024;
const TEX_H = 768;
const clamp01 = (value) => Math.max(0, Math.min(1, value));
const smooth = (value) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

function hexToRgb(hex) {
  const value = String(hex || '#ffd27d').replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value.padEnd(6, '0').slice(0, 6);
  const n = Number.parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function withAlpha(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function roundedStar(ctx, x, y, radius, alpha, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(radius * 0.18, -radius * 0.18, radius, 0);
  ctx.quadraticCurveTo(radius * 0.18, radius * 0.18, 0, radius);
  ctx.quadraticCurveTo(-radius * 0.18, radius * 0.18, -radius, 0);
  ctx.quadraticCurveTo(-radius * 0.18, -radius * 0.18, 0, -radius);
  ctx.fill();
  ctx.restore();
}

/**
 * 场景顶部的品牌徽标：默认隐藏，选择品牌后以发光 Sprite 悬浮在场景上方，
 * 只展示车标图形本身，不附带品牌英文名与分隔线。
 */
export class BrandLogo {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = TEX_W;
    this.canvas.height = TEX_H;
    this.ctx = this.canvas.getContext('2d');

    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;

    this.baseScale = new THREE.Vector3(4.8, 3.6, 1);
    this.sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.texture,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthTest: false,
        depthWrite: false,
        opacity: 0,
        color: new THREE.Color(2.2, 2.2, 2.2),
      })
    );
    this.sprite.center.set(0.5, 0.5);
    this.sprite.renderOrder = 5;
    this.sprite.visible = false;
    this.group = new THREE.Group();
    this.group.add(this.sprite);

    this.brandId = 'none';
    this.accent = '#ffd27d';
    this.appearance = 0;
    this.switchPulse = 0;
    this._capture = false;
    this._mobile = false;
    this._baseY = 10.8;
    this._redraw();
  }

  setBrand(brandId, accent) {
    const nextId = brandId && brandId !== 'none' ? brandId : 'none';
    const nextAccent = accent || this.accent;
    if (nextId === this.brandId && nextAccent === this.accent) return;
    this.brandId = nextId;
    this.accent = nextAccent;
    this._redraw();
    if (nextId !== 'none') this.switchPulse = 1;
  }

  setAccent(accent) {
    if (!accent || accent === this.accent) return;
    this.accent = accent;
    this._redraw();
  }

  triggerPulse() {
    if (this.brandId !== 'none') this.switchPulse = 1;
  }

  setCapture(active) {
    this._capture = Boolean(active);
  }

  setMobile(mobile) {
    this._mobile = Boolean(mobile);
  }

  _redraw() {
    const ctx = this.ctx;
    const brand = getBrand(this.brandId);
    ctx.clearRect(0, 0, TEX_W, TEX_H);
    if (!brand.mark) {
      this.texture.needsUpdate = true;
      return;
    }

    const accent = this.accent || '#ffd27d';
    const [r, g, b] = hexToRgb(accent);

    // 柔和底光
    const halo = ctx.createRadialGradient(512, 300, 16, 512, 300, 430);
    halo.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.24)`);
    halo.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.08)`);
    halo.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, TEX_W, TEX_H);

    // 徽标左右上角的小星芒
    roundedStar(ctx, 190, 168, 13, 0.8, withAlpha(accent, 1));
    roundedStar(ctx, 838, 212, 9, 0.55, withAlpha(accent, 1));
    roundedStar(ctx, 758, 112, 6, 0.5, '#ffffff');
    roundedStar(ctx, 262, 392, 5, 0.45, '#ffffff');

    const [vx, vy, vw, vh] = brand.mark.viewBox;
    // 以「蔚来原大小 × 0.85」的视觉面积为基准，宽字标与方形徽标拥有相近的视觉重量。
    const box = { x: 162, y: 84, w: 700, h: 420 };
    const fitted = fitBrandMark(brand.mark.viewBox);
    const scale = fitted.scale;
    const drawW = fitted.width;
    const drawH = fitted.height;
    const offsetX = box.x + (box.w - drawW) / 2;
    const offsetY = box.y + (box.h - drawH) / 2;

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
    ctx.translate(-vx, -vy);
    // 只有鸿蒙智行的官方文件把图形与文字放在同一条 path 中，需要为它加 1.5px 留白的裁切框；
    // 其他车标不裁切，避免紧贴 viewBox 的曲线在上下边沿出现被切平的硬边。
    if (brand.id === 'hima') {
      ctx.beginPath();
      ctx.rect(vx - 1.5, vy - 1.5, vw + 3, vh + 3);
      ctx.clip();
    }
    for (const item of brand.mark.paths) {
      const path = new Path2D(item.d);

      // 外发光
      ctx.save();
      ctx.fillStyle = withAlpha(accent, 0.72);
      ctx.shadowColor = withAlpha(accent, 1);
      ctx.shadowBlur = 42;
      ctx.globalAlpha = 0.55;
      if (item.evenOdd) ctx.fill(path, 'evenodd');
      else ctx.fill(path);
      ctx.restore();

      // 白色主体
      ctx.save();
      ctx.fillStyle = '#fffdf8';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.95)';
      ctx.shadowBlur = 14;
      if (item.evenOdd) ctx.fill(path, 'evenodd');
      else ctx.fill(path);
      ctx.restore();
    }
    ctx.restore();

    this.texture.needsUpdate = true;
  }

  update(dt, elapsed, options = {}) {
    const {
      scatter = 0,
      introProgress = 1,
      countdownVisibility = 1,
      treeVisible = true,
      mobile = false,
      snap = false,
    } = options;
    const active = this.brandId !== 'none';

    if (mobile !== this._mobile) {
      this._mobile = mobile;
    }
    this._baseY = this._mobile ? 10.12 : 10.8;

    let target = 0;
    if (active && treeVisible) {
      target =
        smooth((introProgress - 0.68) / 0.22) *
        (1 - smooth(scatter / 0.42)) *
        clamp01(countdownVisibility);
    }
    if (this._capture) target = active ? 1 : 0;
    const ease = snap || this._capture ? 1 : 1 - Math.exp(-Math.max(0, dt) * 9);
    this.appearance += (target - this.appearance) * ease;

    this.switchPulse = Math.max(0, this.switchPulse - Math.max(0, dt) * 3.4);
    const kick = this.switchPulse > 0 ? 1 + 0.10 * Math.sin((1 - this.switchPulse) * Math.PI) : 1;
    const mobileScale = this._mobile ? 0.8 : 1;
    const pop = 0.84 + 0.16 * smooth((introProgress - 0.68) / 0.25);
    const breathe = 1 + 0.026 * Math.sin(elapsed * 1.55 + 0.7);
    const scatterShrink = 1 - 0.18 * smooth(scatter / 0.6);
    const scale = mobileScale * pop * breathe * kick * scatterShrink;

    const visible = active && this.appearance > 0.004;
    this.sprite.visible = visible;
    this.sprite.scale.set(this.baseScale.x * scale, this.baseScale.y * scale, 1);
    this.sprite.position.set(0, this._baseY + Math.sin(elapsed * 1.1) * 0.06, 0);
    this.sprite.material.opacity = visible ? 0.95 * Math.min(1, this.appearance) : 0;
  }

  dispose() {
    this.texture.dispose();
    this.sprite.material.dispose();
  }
}
