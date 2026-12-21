import * as THREE from 'three';
import { getNewYearTarget } from '../config/atmospheres.js';
import { getBrand } from '../config/brands.js';
import {
  BRAND_MARK_PARTICLE_MAX_HEIGHT,
  BRAND_MARK_PARTICLE_MAX_WIDTH,
  fitBrandMark,
} from '../config/brandMetrics.js';

const TAU = Math.PI * 2;
const clamp01 = (value) => Math.max(0, Math.min(1, value));
const smooth = (value) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

const SHAPE_VERTEX = /* glsl */ `
uniform float u_time;
uniform float u_pixelScale;
uniform float u_sizeBoost;
uniform float u_appear;

attribute vec3 aColor;
attribute float aSize;
attribute float aPhase;
attribute float aSpark;

out vec3 v_color;
out float v_phase;
out float v_spark;
out float v_gain;

void main() {
  vec3 p = position;
  p.x += sin(u_time * 0.42 + aPhase * 3.1) * 0.035;
  p.y += cos(u_time * 0.36 + aPhase * 2.3) * 0.045;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float size = aSize * u_pixelScale * u_sizeBoost * (0.72 + 0.28 * u_appear) / max(-mv.z, 0.1);
  float floorSize = aSpark > 0.5 ? 2.2 : 1.2;
  gl_PointSize = clamp(size, floorSize, 40.0) * (0.25 + 0.75 * u_appear);
  v_color = aColor;
  v_phase = aPhase;
  v_spark = aSpark;
  v_gain = u_appear;
}
`;

const SHAPE_FRAGMENT = /* glsl */ `
uniform float u_time;
uniform float u_densityNormalizer;

in vec3 v_color;
in float v_phase;
in float v_spark;
in float v_gain;

out vec4 fragColor;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float rr = dot(p, p);
  if (rr > 1.0) discard;
  float twinkle = 0.74 + 0.26 * sin(u_time * (1.25 + v_spark * 1.3) + v_phase * 6.2);
  float glow = 0.96 * exp(-rr * 13.5) + 0.20 * exp(-rr * 3.1);
  vec3 col = v_color * glow;
  if (v_spark > 0.5) {
    float cross = exp(-abs(p.x) * 24.0) * exp(-abs(p.y) * 2.8)
                + exp(-abs(p.y) * 24.0) * exp(-abs(p.x) * 2.8);
    col += v_color * cross * 0.42;
  }
  float fade = smoothstep(0.0, 0.5, v_gain) * smoothstep(0.0, 0.22, v_gain + 0.1);
  fragColor = vec4(col * twinkle * u_densityNormalizer * fade, 1.0);
}
`;

function pickWeighted(items) {
  let total = 0;
  for (const item of items) total += item[1];
  let value = Math.random() * total;
  for (const item of items) {
    value -= item[1];
    if (value <= 0) return item[0];
  }
  return items[items.length - 1][0];
}

function heartPath(ctx, cx, cy, size) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.84);
  ctx.bezierCurveTo(cx - size * 1.36, cy + size * 0.04, cx - size * 0.95, cy - size * 0.98, cx, cy - size * 0.32);
  ctx.bezierCurveTo(cx + size * 0.95, cy - size * 0.98, cx + size * 1.36, cy + size * 0.04, cx, cy + size * 0.84);
  ctx.closePath();
}

function starPath(ctx, cx, cy, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * TAU - Math.PI / 2;
    const radius = i % 2 === 0 ? outer : inner;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fittedText(ctx, text, width, height, weight = 900, family = '"Bahnschrift", "Arial Black", "Segoe UI", sans-serif') {
  const fontPx = 300;
  ctx.font = `${weight} ${fontPx}px ${family}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const metrics = ctx.measureText(text);
  const actualWidth = Math.max(1, metrics.width);
  const actualHeight = Math.max(1, (metrics.actualBoundingBoxAscent || fontPx * 0.7) + (metrics.actualBoundingBoxDescent || fontPx * 0.2));
  const scale = Math.min((width * 0.8) / actualWidth, (height * 0.68) / actualHeight);
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function drawYearCanvas(year = getNewYearTarget(new Date()).year) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 560;
  const ctx = canvas.getContext('2d');
  fittedText(ctx, String(year), canvas.width, canvas.height);
  return { canvas, worldW: 8.0, worldH: 3.8, centerY: 5.98, thickness: 0.5, sizeBase: 0.066, sparkChance: 0.11 };
}

function drawCountdownCanvas(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 1260;
  canvas.height = 500;
  const ctx = canvas.getContext('2d');
  fittedText(ctx, text, canvas.width, canvas.height, 800, '"Bahnschrift", "DIN Alternate", "Arial Black", "Segoe UI", sans-serif');
  return { canvas, worldW: 8.9, worldH: 3.45, centerY: 5.92, thickness: 0.58, sizeBase: 0.064, sparkChance: 0.12 };
}

function drawNewYearGreetingCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const family = '"Cinzel", Georgia, "Times New Roman", serif';
  for (const [text, y, px, maxWidth] of [
    ['HAPPY', 190, 206, 1080],
    ['NEW YEAR', 444, 226, 1120],
  ]) {
    const size = 200;
    ctx.font = `700 ${size}px ${family}`;
    const measured = Math.max(1, ctx.measureText(text).width);
    const scale = Math.min(px / size, maxWidth / measured);
    ctx.save();
    ctx.translate(canvas.width / 2, y);
    ctx.scale(scale, scale);
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
  return { canvas, worldW: 8.7, worldH: 4.35, centerY: 5.98, thickness: 0.54, sizeBase: 0.064, sparkChance: 0.13 };
}

function drawMoonCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 700;
  canvas.height = 700;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(286, 386, 228, 0, TAU);
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(382, 314, 192, 0, TAU);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ffffff';
  starPath(ctx, 520, 178, 56, 15);
  ctx.fill();
  starPath(ctx, 608, 322, 24, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(456, 88, 9, 0, TAU);
  ctx.arc(632, 462, 7, 0, TAU);
  ctx.fill();
  return { canvas, worldW: 6.5, worldH: 6.5, centerY: 5.98, thickness: 0.72, sizeBase: 0.064, sparkChance: 0.10 };
}

function drawCakeCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 700;
  canvas.height = 700;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';

  // 盘子
  ctx.beginPath();
  ctx.ellipse(350, 602, 288, 34, 0, 0, TAU);
  ctx.fill();

  // 下层蛋糕
  roundRect(ctx, 134, 446, 432, 152, 30);
  ctx.fill();
  // 上层蛋糕
  roundRect(ctx, 194, 306, 312, 144, 27);
  ctx.fill();

  // 奶油花边
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(164 + i * 46, 448, 27, 0, TAU);
    ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(220 + i * 44, 310, 22, 0, TAU);
    ctx.fill();
  }

  // 蜡烛与烛火
  for (const x of [258, 350, 442]) {
    ctx.fillRect(x - 9, 202, 18, 84);
    ctx.beginPath();
    ctx.moveTo(x, 134);
    ctx.bezierCurveTo(x + 31, 178, x + 22, 212, x, 212);
    ctx.bezierCurveTo(x - 22, 212, x - 31, 178, x, 134);
    ctx.closePath();
    ctx.fill();
  }

  // 顶部樱桃
  for (const x of [224, 476]) {
    ctx.beginPath();
    ctx.arc(x, 290, 22, 0, TAU);
    ctx.fill();
  }

  return { canvas, worldW: 6.8, worldH: 6.8, centerY: 5.62, thickness: 0.58, sizeBase: 0.07, sparkChance: 0.11 };
}

function drawCarCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 520;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';

  // 车身侧面轮廓
  ctx.beginPath();
  ctx.moveTo(64, 322);
  ctx.bezierCurveTo(92, 260, 160, 236, 252, 224);
  ctx.lineTo(318, 150);
  ctx.bezierCurveTo(386, 118, 566, 112, 644, 142);
  ctx.lineTo(728, 218);
  ctx.bezierCurveTo(816, 226, 886, 244, 916, 282);
  ctx.lineTo(930, 318);
  ctx.bezierCurveTo(936, 344, 916, 360, 890, 360);
  ctx.lineTo(84, 360);
  ctx.bezierCurveTo(56, 356, 48, 340, 64, 322);
  ctx.closePath();
  ctx.fill();

  // 车轮拱与车轮
  const wheels = [
    { x: 256, y: 364 },
    { x: 768, y: 364 },
  ];
  ctx.globalCompositeOperation = 'destination-out';
  for (const wheel of wheels) {
    ctx.beginPath();
    ctx.arc(wheel.x, wheel.y, 80, 0, TAU);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const wheel of wheels) {
    ctx.beginPath();
    ctx.arc(wheel.x, wheel.y, 62, 0, TAU);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'destination-out';
  for (const wheel of wheels) {
    ctx.beginPath();
    ctx.arc(wheel.x, wheel.y, 27, 0, TAU);
    ctx.fill();
    for (let spoke = 0; spoke < 5; spoke++) {
      const angle = (spoke / 5) * TAU + 0.3;
      ctx.save();
      ctx.translate(wheel.x, wheel.y);
      ctx.rotate(angle);
      ctx.fillRect(10, -6, 48, 12);
      ctx.restore();
    }
  }

  // 车窗镂空
  ctx.beginPath();
  ctx.moveTo(342, 172);
  ctx.lineTo(398, 164);
  ctx.lineTo(420, 218);
  ctx.lineTo(302, 218);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(426, 162);
  ctx.lineTo(592, 148);
  ctx.lineTo(674, 218);
  ctx.lineTo(438, 218);
  ctx.closePath();
  ctx.fill();

  ctx.globalCompositeOperation = 'source-over';
  return { canvas, worldW: 8.8, worldH: 4.76, centerY: 5.42, thickness: 0.64, sizeBase: 0.064, sparkChance: 0.09 };
}

function drawHeartCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 700;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 两个依偎的玫瑰金爱心：大爱心为实心体积，小爱心错位叠靠并留出一圈细缝，
  // 不再是之前空心的双线轮廓。
  heartPath(ctx, 322, 326, 205);
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  heartPath(ctx, 528, 416, 128);
  ctx.lineWidth = 30;
  ctx.stroke();
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  heartPath(ctx, 528, 416, 128);
  ctx.fill();

  // 大爱心上的一笔缎带高光
  ctx.globalCompositeOperation = 'destination-out';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(232, 310);
  ctx.bezierCurveTo(276, 250, 350, 244, 390, 288);
  ctx.bezierCurveTo(420, 326, 386, 360, 350, 344);
  ctx.bezierCurveTo(320, 330, 337, 294, 366, 302);
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';

  // 星芒点缀
  for (const [x, y, r] of [[112, 152, 26], [642, 174, 22], [660, 560, 18], [96, 520, 15]]) {
    starPath(ctx, x, y, r, r * 0.28);
    ctx.fill();
  }
  return { canvas, worldW: 7.2, worldH: 6.5, centerY: 5.84, thickness: 0.8, sizeBase: 0.066, sparkChance: 0.13 };
}

function drawInfinityCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 580;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 用 Gerono 双纽线绘制柔和发光的无限（∞）符号，作为求婚场景的主造型。
  const cx = 500;
  const cy = 300;
  const a = 366;
  const b = 322;
  ctx.lineWidth = 46;
  ctx.beginPath();
  for (let i = 0; i <= 260; i++) {
    const t = (i / 260) * TAU;
    const x = cx + Math.cos(t) * a;
    const y = cy + Math.sin(t) * Math.cos(t) * b;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  // 交汇处与两侧的小星芒，让符号保持轻盈而不是金属质感的装饰。
  starPath(ctx, cx, cy, 58, 15);
  ctx.fill();
  starPath(ctx, 70, 150, 22, 6);
  ctx.fill();
  starPath(ctx, 934, 472, 18, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(840, 110, 8, 0, TAU);
  ctx.arc(150, 480, 7, 0, TAU);
  ctx.fill();

  return { canvas, worldW: 7.6, worldH: 4.4, centerY: 5.92, thickness: 0.72, sizeBase: 0.062, sparkChance: 0.13 };
}

function drawFuCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 760;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 530px "STKaiti", "KaiTi", "Kaiti SC", "STSong", "Noto Serif CJK SC", "Microsoft YaHei", serif';
  ctx.lineWidth = 14;
  ctx.lineJoin = 'round';
  ctx.fillText('福', 380, 405);
  ctx.strokeText('福', 380, 405);
  // 四角小祥云点，让粒子轮廓更丰富。
  for (const [x, y, r] of [[120, 150, 22], [642, 146, 18], [658, 620, 22], [106, 616, 16]]) {
    starPath(ctx, x, y, r, r * 0.28);
    ctx.fill();
  }
  return { canvas, worldW: 6.5, worldH: 6.5, centerY: 5.82, thickness: 0.66, sizeBase: 0.065, sparkChance: 0.12 };
}

function drawPumpkinCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 760;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';

  // 蒂
  ctx.beginPath();
  ctx.moveTo(352, 190);
  ctx.quadraticCurveTo(330, 112, 392, 78);
  ctx.lineTo(430, 98);
  ctx.quadraticCurveTo(394, 136, 410, 198);
  ctx.closePath();
  ctx.fill();

  // 南瓜的多瓣轮廓
  for (const [cx, cy, rx, ry] of [[250, 404, 132, 184], [326, 392, 150, 206], [404, 400, 150, 206], [482, 406, 130, 178]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(370, 418, 286, 174, 0, 0, TAU);
  ctx.fill();

  // 镂空的笑脸
  ctx.globalCompositeOperation = 'destination-out';
  for (const mirror of [1, -1]) {
    ctx.save();
    ctx.translate(372, 0);
    ctx.scale(mirror, 1);
    ctx.beginPath();
    ctx.moveTo(58, 322);
    ctx.lineTo(158, 370);
    ctx.lineTo(66, 402);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(350, 410);
  ctx.lineTo(392, 410);
  ctx.lineTo(374, 452);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(192, 486);
  ctx.quadraticCurveTo(236, 522, 284, 502);
  ctx.lineTo(318, 536);
  ctx.lineTo(352, 508);
  ctx.lineTo(386, 542);
  ctx.lineTo(424, 508);
  ctx.lineTo(462, 534);
  ctx.lineTo(494, 500);
  ctx.quadraticCurveTo(524, 512, 556, 478);
  ctx.quadraticCurveTo(500, 582, 372, 586);
  ctx.quadraticCurveTo(246, 584, 192, 486);
  ctx.closePath();
  ctx.fill();

  // 小蝙蝠与星屑
  ctx.fillStyle = '#ffffff';
  ctx.globalCompositeOperation = 'source-over';
  for (const [x, y, s] of [[120, 170, 28], [636, 214, 22], [646, 122, 12]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - s * 0.6, y - s * 0.9, x - s, y - s * 0.12);
    ctx.quadraticCurveTo(x - s * 0.55, y - s * 0.22, x, y + s * 0.36);
    ctx.quadraticCurveTo(x + s * 0.55, y - s * 0.22, x + s, y - s * 0.12);
    ctx.quadraticCurveTo(x + s * 0.6, y - s * 0.9, x, y);
    ctx.fill();
  }

  return { canvas, worldW: 6.8, worldH: 6.8, centerY: 5.82, thickness: 0.68, sizeBase: 0.066, sparkChance: 0.11 };
}

function drawDeliveryTextCanvas(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 560;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  fittedText(ctx, text, canvas.width, canvas.height, 900, '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Bahnschrift", sans-serif');
  return { canvas, worldW: 7.5, worldH: 3.5, centerY: 5.84, thickness: 0.7, sizeBase: 0.065, sparkChance: 0.105 };
}

function drawBrandMarkCanvas(brand) {
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 580;
  const ctx = canvas.getContext('2d');
  const [vx, vy, vw, vh] = brand.mark.viewBox;
  // 与树顶徽标同一套视觉面积规则，宽字标自动放宽到上限。
  const fitted = fitBrandMark(brand.mark.viewBox, {
    maxWidth: BRAND_MARK_PARTICLE_MAX_WIDTH,
    maxHeight: BRAND_MARK_PARTICLE_MAX_HEIGHT,
  });
  const scale = fitted.scale;
  const drawW = fitted.width;
  const drawH = fitted.height;
  ctx.save();
  ctx.translate((canvas.width - drawW) / 2 - vx * scale, (canvas.height - drawH) / 2 - vy * scale);
  ctx.scale(scale, scale);
  // 仅鸿蒙智行的单条 path 中混有文字，给它加一点边距裁切；其他徽标不裁切以免切出硬边。
  if (brand.id === 'hima') {
    ctx.beginPath();
    ctx.rect(vx - 1.5, vy - 1.5, vw + 3, vh + 3);
    ctx.clip();
  }
  ctx.fillStyle = '#ffffff';
  for (const item of brand.mark.paths) {
    const path = new Path2D(item.d);
    if (item.evenOdd) ctx.fill(path, 'evenodd');
    else ctx.fill(path);
  }
  ctx.restore();
  return { canvas, worldW: 7.2, worldH: 4.6, centerY: 5.84, thickness: 0.72, sizeBase: 0.07, sparkChance: 0.2 };
}

export class SceneSculpture {
  constructor() {
    this.group = new THREE.Group();
    this.group.visible = false;
    this.geometry = new THREE.BufferGeometry();
    this.uniforms = {
      u_time: { value: 0 },
      u_pixelScale: { value: 500 },
      u_sizeBoost: { value: 1.0 },
      u_appear: { value: 0 },
      u_densityNormalizer: { value: 1.06 },
    };
    this.material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: this.uniforms,
      vertexShader: SHAPE_VERTEX,
      fragmentShader: SHAPE_FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 2;
    this.group.add(this.points);

    this.active = false;
    this.sceneId = 'tree';
    this.centerY = 5.9;
    this.appearance = 0;
    this._capture = false;
    this._palette = null;
    this._color = new THREE.Vector3(0, 0, 0);
    this.brandId = 'none';
    this.deliveryMode = 'logo';
    this._atmosphere = null;
    this._theme = null;
    this._mobile = false;
    this._newYearTargetMs = null;
    this._newYearYear = getNewYearTarget(new Date()).year;
    this._newYearCelebrating = false;
    this._newYearStage = 'year';
    this._newYearStageStart = 0;
    this._newYearLoadedStage = '';
    this._newYearLastText = '';
    this._newYearPulse = 0;
  }

  setCapture(active) {
    this._capture = Boolean(active);
  }

  setPalette(palette) {
    this._palette = palette || this._palette;
  }

  setBrand(brandId) {
    const next = brandId && brandId !== 'none' ? brandId : 'none';
    if (next === this.brandId) return;
    this.brandId = next;
    if (this.active && this._atmosphere?.centerpiece === 'delivery') this._buildDelivery();
  }

  setDeliveryMode(mode) {
    const next = mode || 'logo';
    if (next === this.deliveryMode) return;
    this.deliveryMode = next;
    if (this.active && this._atmosphere?.centerpiece === 'delivery') this._buildDelivery();
  }

  setScene(atmosphere, theme, { mobile = false, brandId = this.brandId, deliveryMode = this.deliveryMode } = {}) {
    const centerpiece = atmosphere?.centerpiece || 'tree';
    this._atmosphere = atmosphere || null;
    this._theme = theme || null;
    this._mobile = Boolean(mobile);
    this.brandId = brandId && brandId !== 'none' ? brandId : 'none';
    this.deliveryMode = deliveryMode || 'logo';
    if (!atmosphere || centerpiece === 'tree') {
      this.active = false;
      this.sceneId = 'tree';
      this.appearance = 0;
      this.group.visible = false;
      return;
    }
    this.active = true;
    this.sceneId = atmosphere.id;
    this.group.scale.setScalar(1);
    this._palette = theme?.palette || null;
    this.appearance = 0;
    this.group.visible = false;
    const count = mobile ? 3300 : 5800;
    if (centerpiece === 'year') {
      this._newYearLoadedStage = '';
      this._newYearLastText = '';
      this._newYearStage = this._newYearCelebrating ? 'year' : 'countdown';
      this._newYearStageStart = Date.now();
      this._buildNewYearStage(true);
    }
    else if (centerpiece === 'moon') this._buildCanvasShape(drawMoonCanvas(), count, (nx, ny) => this._moonRole(nx, ny));
    else if (centerpiece === 'cake') this._buildCanvasShape(drawCakeCanvas(), count, (nx, ny) => this._cakeRole(nx, ny));
    else if (centerpiece === 'heart') this._buildCanvasShape(drawHeartCanvas(), count, (nx, ny) => this._heartRole(nx, ny));
    else if (centerpiece === 'fu') this._buildCanvasShape(drawFuCanvas(), count, (nx, ny) => this._fuRole(nx, ny));
    else if (centerpiece === 'pumpkin') this._buildCanvasShape(drawPumpkinCanvas(), count, (nx, ny) => this._pumpkinRole(nx, ny));
    else if (centerpiece === 'delivery') this._buildDelivery();
    else {
      this.active = false;
      this.group.visible = false;
    }
  }

  setNewYearTarget({ targetMs, year } = {}) {
    if (!Number.isFinite(targetMs)) return;
    this._newYearTargetMs = targetMs;
    this._newYearYear = Number.isFinite(year) ? year : new Date(targetMs).getFullYear();
    this._newYearCelebrating = targetMs <= Date.now();
    if (this.active && this._atmosphere?.centerpiece === 'year') {
      this._newYearStage = this._newYearCelebrating ? 'year' : 'countdown';
      this._newYearStageStart = Date.now();
      this._newYearLoadedStage = '';
      this._newYearLastText = '';
      this._newYearPulse = 1;
      this._buildNewYearStage(true);
    }
  }

  _setNewYearStage(stage) {
    this._newYearStage = stage;
    this._newYearStageStart = Date.now();
    this._newYearLoadedStage = '';
    this._newYearPulse = 1;
    this._buildNewYearStage(true);
  }

  _buildNewYearStage(force = false) {
    if (!this.active || !this._atmosphere || this._atmosphere.centerpiece !== 'year') return;
    const count = this._mobile ? 3300 : 5800;
    const now = Date.now();
    const targetMs = this._newYearTargetMs ?? getNewYearTarget(new Date()).target.getTime();
    const remaining = Math.max(0, targetMs - now);
    if (remaining <= 0) this._newYearCelebrating = true;
    if (this._newYearCelebrating && this._newYearStage === 'countdown') {
      this._newYearStage = 'year';
      this._newYearStageStart = now;
    }
    if (this._newYearStage === 'countdown') {
      const total = Math.ceil(remaining / 1000);
      const h = Math.floor(total / 3600);
      const m = Math.floor((total % 3600) / 60);
      const s = total % 60;
      const text = [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
      if (!force && text === this._newYearLastText && this._newYearLoadedStage === 'countdown') return;
      this._newYearLastText = text;
      this._newYearLoadedStage = 'countdown';
      this._buildCanvasShape(drawCountdownCanvas(text), count, (nx) => this._yearRole(nx));
      return;
    }
    if (this._newYearStage === 'year') {
      if (!force && this._newYearLoadedStage === 'year') return;
      this._newYearLoadedStage = 'year';
      this._buildCanvasShape(drawYearCanvas(this._newYearYear), count, (nx) => this._yearRole(nx));
      return;
    }
    if (!force && this._newYearLoadedStage === 'greeting') return;
    this._newYearLoadedStage = 'greeting';
    this._buildCanvasShape(drawNewYearGreetingCanvas(), count, (nx) => this._yearRole(nx));
  }

  _updateNewYearStage(dt) {
    if (!this.active || !this._atmosphere || this._atmosphere.centerpiece !== 'year') return;
    const now = Date.now();
    const targetMs = this._newYearTargetMs ?? getNewYearTarget(new Date()).target.getTime();
    if (now >= targetMs) this._newYearCelebrating = true;
    const stageAge = now - this._newYearStageStart;
    if (this._newYearCelebrating) {
      if (this._newYearStage === 'countdown') this._setNewYearStage('year');
      else if (this._newYearStage === 'year' && stageAge >= 3800) this._setNewYearStage('greeting');
      else if (this._newYearStage === 'greeting' && stageAge >= 6500) this._setNewYearStage('year');
      return;
    }
    if (this._newYearStage === 'countdown') {
      this._buildNewYearStage(false);
      if (stageAge >= 7000) this._setNewYearStage('year');
    } else if (this._newYearStage === 'year') {
      if (stageAge >= 3600) this._setNewYearStage('greeting');
    } else if (this._newYearStage === 'greeting' && stageAge >= 6200) {
      this._setNewYearStage('countdown');
    }
    this._newYearPulse = Math.max(0, this._newYearPulse - dt * 2.3);
  }

  _buildDelivery() {
    const count = this._mobile ? 3300 : 5800;
    const brand = getBrand(this.brandId);
    const wantsLogo = this.deliveryMode === 'logo' && brand.id !== 'none' && brand.mark;
    this._deliveryIsLogo = Boolean(wantsLogo);
    const spec = wantsLogo ? drawBrandMarkCanvas(brand) : drawDeliveryTextCanvas(this.deliveryMode === 'logo' ? '喜提新车' : this.deliveryMode);
    this._buildCanvasShape(spec, count, (nx, ny) => this._deliveryRole(nx, ny));
  }

  _deliveryRole(nx, ny) {
    if (this._deliveryIsLogo) {
      // 品牌 LOGO 以白色星芒为主，少量香槟金与冰蓝闪点，不再染成粉紫。
      return pickWeighted([[2, 0.62], [0, 0.2], [1, 0.14], [4, 0.04]]);
    }
    if (ny > 0.72) return pickWeighted([[0, 0.38], [4, 0.28], [3, 0.2], [2, 0.14]]);
    return pickWeighted([[2, 0.28], [0, 0.25], [1, 0.21], [4, 0.16], [3, 0.1]]);
  }

  _fuRole() {
    return pickWeighted([[4, 0.34], [0, 0.28], [2, 0.2], [1, 0.12], [3, 0.06]]);
  }

  _pumpkinRole(nx, ny) {
    if (ny < 0.22) return pickWeighted([[3, 0.55], [1, 0.3], [2, 0.15]]);
    return pickWeighted([[0, 0.4], [1, 0.22], [2, 0.16], [4, 0.16], [3, 0.06]]);
  }

  _yearRole(nx) {
    return pickWeighted([
      [nx < 0.5 ? 1 : 0, 0.42],
      [4, 0.26],
      [2, 0.28],
      [0, 0.16],
    ]);
  }

  _moonRole(nx, ny) {
    if (nx > 0.64 && ny > 0.64) {
      return pickWeighted([[2, 0.68], [1, 0.32]]);
    }
    return pickWeighted([[1, 0.42], [2, 0.32], [3, 0.14], [4, 0.12]]);
  }

  _cakeRole(nx, ny) {
    if (ny > 0.68) return pickWeighted([[0, 0.62], [4, 0.26], [2, 0.12]]);
    if (ny > 0.42) return pickWeighted([[1, 0.46], [2, 0.34], [0, 0.20]]);
    return pickWeighted([[1, 0.42], [4, 0.22], [2, 0.20], [0, 0.16]]);
  }

  _carRole(nx, ny) {
    if (ny < 0.24) return pickWeighted([[3, 0.42], [1, 0.28], [0, 0.18], [2, 0.12]]);
    return pickWeighted([[2, 0.36], [1, 0.32], [0, 0.18], [3, 0.09], [4, 0.05]]);
  }

  _heartRole(nx, ny) {
    return pickWeighted([[0, 0.34], [4, 0.28], [1, 0.2], [2, 0.18]]);
  }

  _infinityRole(nx, ny) {
    const center = Math.hypot(nx - 0.5, ny - 0.5);
    if (center < 0.16) return pickWeighted([[2, 0.56], [0, 0.44]]);
    return pickWeighted([[0, 0.34], [4, 0.28], [1, 0.22], [2, 0.16]]);
  }

  _colorForRole(role, gain, out) {
    const palette = this._palette;
    if (!palette || !palette.length) {
      out.set(1.6, 1.4, 1.1);
      out.multiplyScalar(gain);
      return out;
    }
    const color = palette[Math.max(0, Math.min(palette.length - 1, role | 0))] || palette[0];
    out.set(color[0], color[1], color[2]);
    out.multiplyScalar(gain);
    return out;
  }

  _commit(points, centerY) {
    const n = points.length;
    const positions = new Float32Array(n * 3);
    const colors = new Float32Array(n * 3);
    const sizes = new Float32Array(n);
    const phases = new Float32Array(n);
    const sparks = new Float32Array(n);
    const color = this._color;
    for (let i = 0; i < n; i++) {
      const point = points[i];
      positions[i * 3] = point.x;
      positions[i * 3 + 1] = point.y - centerY;
      positions[i * 3 + 2] = point.z;
      this._colorForRole(point.role, point.gain, color);
      colors[i * 3] = color.x;
      colors[i * 3 + 1] = color.y;
      colors[i * 3 + 2] = color.z;
      sizes[i] = point.size;
      phases[i] = point.phase;
      sparks[i] = point.spark ? 1 : 0;
    }
    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    this.geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    this.geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    this.geometry.setAttribute('aSpark', new THREE.BufferAttribute(sparks, 1));
    this.geometry.computeBoundingSphere();
    this.centerY = centerY;
    this.group.position.set(0, centerY, 0);
    this.uniforms.u_densityNormalizer.value = n < 3500 ? 1.24 : 1.08;
  }

  _randomRole(roleFn, nx, ny) {
    return roleFn(nx, ny, Math.random());
  }

  _buildCanvasShape(spec, count, roleFn) {
    const { canvas, worldW, worldH, centerY, thickness, sizeBase, sparkChance } = spec;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const width = canvas.width;
    const height = canvas.height;
    const data = ctx.getImageData(0, 0, width, height).data;
    const step = 3;
    const pixels = [];
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        if (data[(y * width + x) * 4 + 3] > 64) pixels.push(x, y);
      }
    }
    if (!pixels.length) {
      this.active = false;
      this.group.visible = false;
      return;
    }
    const pixelCount = pixels.length / 2;
    const target = Math.min(count, Math.max(1800, pixelCount * 3));
    const points = [];
    for (let i = 0; i < target; i++) {
      const p = (Math.floor(Math.random() * pixelCount) * 2) | 0;
      const x = pixels[p] + (Math.random() - 0.5) * step;
      const y = pixels[p + 1] + (Math.random() - 0.5) * step;
      const nx = clamp01((x + 0.5) / width);
      const ny = clamp01(1 - (y + 0.5) / height);
      const role = this._randomRole(roleFn, nx, ny);
      const isSpark = Math.random() < sparkChance;
      points.push({
        x: (nx - 0.5) * worldW,
        y: centerY + (ny - 0.5) * worldH,
        z: (Math.random() - 0.5) * thickness,
        role,
        gain: 0.55 + Math.random() * 0.48 + (isSpark ? 0.18 : 0),
        size: sizeBase * (0.65 + Math.random() * 1.05) + (isSpark ? sizeBase * 0.9 : 0),
        phase: Math.random() * TAU,
        spark: isSpark,
      });
    }
    this._commit(points, centerY);
  }

  _buildFireworks(count) {
    const centerY = 5.82;
    const bursts = [
      { x: 0, y: 6.45, r: 3.05, weight: 0.34, roles: [4, 0, 2, 1] },
      { x: -2.95, y: 5.05, r: 1.85, weight: 0.18, roles: [0, 4, 2] },
      { x: 3.0, y: 5.3, r: 1.95, weight: 0.18, roles: [1, 0, 2, 4] },
      { x: 0.8, y: 8.55, r: 1.28, weight: 0.12, roles: [4, 2, 0] },
      { x: -1.25, y: 8.1, r: 1.15, weight: 0.1, roles: [0, 2, 1] },
      { x: 0.1, y: 4.65, r: 1.4, weight: 0.08, roles: [2, 4, 1] },
    ];
    // 把每个烟花拆成清晰的放射光轨，避免所有粒子混成一块发光的“云”。
    const rays = bursts.map((burst) =>
      Array.from({ length: 30 }, (_, rayIndex) => ({
        angle: (rayIndex / 30) * TAU + (Math.random() - 0.5) * 0.16,
        len: 0.76 + Math.random() * 0.3,
        curve: (Math.random() - 0.5) * 0.28,
        droop: 0.22 + Math.random() * 0.42,
        role: burst.roles[Math.floor(Math.random() * burst.roles.length)],
        sparkChance: 0.06 + Math.random() * 0.18,
      }))
    );
    const points = [];
    for (let i = 0; i < count; i++) {
      const burstIndex = pickWeighted(bursts.map((item, index) => [index, item.weight]));
      const selected = bursts[burstIndex] || bursts[0];
      const ray = rays[burstIndex][Math.floor(Math.random() * rays[burstIndex].length)];
      const theta = ray.angle + (Math.random() - 0.5) * 0.05;
      const u = Math.pow(Math.random(), 0.72);
      const radius = selected.r * (0.1 + 0.9 * u) * ray.len;
      const x = selected.x + Math.cos(theta + (1 - u) * ray.curve) * radius;
      const y =
        selected.y +
        Math.sin(theta + (1 - u) * ray.curve) * radius * 0.94 -
        (1 - u) * (1 - u) * ray.droop;
      const isSpark = u > 0.72 && Math.random() < ray.sparkChance;
      const role = Math.random() < 0.12
        ? selected.roles[Math.floor(Math.random() * selected.roles.length)]
        : ray.role;
      points.push({
        x,
        y,
        z: (Math.random() - 0.5) * 0.95,
        role,
        gain: 0.28 + 0.74 * u + Math.random() * 0.14,
        size: 0.046 + Math.random() * 0.052 + (isSpark ? 0.09 : 0),
        phase: Math.random() * TAU,
        spark: isSpark,
      });
    }
    // 每个爆点中心再补一点明亮花芯。
    for (const burst of bursts) {
      const coreCount = burst.weight > 0.25 ? 90 : 52;
      for (let i = 0; i < coreCount; i++) {
        const a = Math.random() * TAU;
        const r = Math.pow(Math.random(), 0.7) * burst.r * 0.13;
        points.push({
          x: burst.x + Math.cos(a) * r,
          y: burst.y + Math.sin(a) * r,
          z: (Math.random() - 0.5) * 0.6,
          role: burst.roles[0],
          gain: 0.9 + Math.random() * 0.25,
          size: 0.075 + Math.random() * 0.06,
          phase: Math.random() * TAU,
          spark: Math.random() < 0.14,
        });
      }
    }
    this._commit(points, centerY);
  }

  update(dt, elapsed, options = {}) {
    const {
      scatter = 0,
      introProgress = 1,
      countdownVisibility = 1,
      treeVisible = true,
      camera = null,
      pixelScale = 500,
      snap = false,
    } = options;

    if (this.active && this._atmosphere?.centerpiece === 'year') this._updateNewYearStage(dt);

    let target = 0;
    if (this.active && treeVisible) {
      const reveal = smooth((introProgress - 0.24) / 0.36);
      target = reveal * (1 - smooth(scatter / 0.42)) * clamp01(countdownVisibility);
    }
    if (this._capture) target = this.active ? 1 : 0;
    const ease = snap || this._capture ? 1 : 1 - Math.exp(-Math.max(0, dt) * 6.5);
    this.appearance += (target - this.appearance) * ease;

    const visible = this.active && this.appearance > 0.004;
    this.group.visible = visible;
    if (!visible) return;

    this.uniforms.u_time.value = elapsed;
    this.uniforms.u_pixelScale.value = pixelScale;
    this.uniforms.u_appear.value = this.appearance;
    this.group.position.y = this.centerY + Math.sin(elapsed * 0.62) * 0.075;
    if (camera) {
      const facing = Math.atan2(
        camera.position.x - this.group.position.x,
        camera.position.z - this.group.position.z
      );
      this.group.rotation.y = facing + Math.sin(elapsed * 0.3) * 0.12;
    }
    const pulse = this._atmosphere?.centerpiece === 'year' && this._newYearPulse > 0
      ? 1 + Math.sin(this._newYearPulse * Math.PI) * 0.055
      : 1;
    this.group.scale.setScalar(pulse);
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
