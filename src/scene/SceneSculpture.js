import * as THREE from 'three';
import { getNewYearTarget } from '../config/atmospheres.js';
import { BRAND_NONE, getBrand } from '../config/brands.js';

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
uniform float u_gather;

attribute vec3 aColor;
attribute vec3 aScatter;
attribute float aSize;
attribute float aPhase;
attribute float aSpark;

out vec3 v_color;
out float v_phase;
out float v_spark;
out float v_gain;

void main() {
  // 提车徽标粒子：先分散成星云，再旋转汇聚成车标；其他中心造型始终处于汇聚完成状态。
  float gather = smoothstep(0.0, 1.0, u_gather);
  float swirl = (1.0 - gather) * (1.35 + sin(aPhase * 2.1) * 0.45);
  float cs = cos(swirl);
  float sn = sin(swirl);
  vec3 scattered = vec3(
    aScatter.x * cs - aScatter.z * sn,
    aScatter.y,
    aScatter.x * sn + aScatter.z * cs
  );
  vec3 p = mix(scattered, position, gather);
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

function drawYearCanvas(label = null) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 560;
  const ctx = canvas.getContext('2d');
  const year = label ?? getNewYearTarget(new Date()).year;
  fittedText(ctx, String(year), canvas.width, canvas.height);
  return { canvas, worldW: 8.0, worldH: 3.8, centerY: 5.98, thickness: 0.5, sizeBase: 0.066, sparkChance: 0.11 };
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

function drawFuCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 640px "Kaiti SC", "STKaiti", "KaiTi", "Songti SC", "Noto Serif SC", serif';
  ctx.fillText('福', canvas.width / 2, canvas.height / 2 + 22);
  // 细圆环让福字像一枚悬浮的金印。
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, 382, 0, TAU);
  ctx.stroke();
  return { canvas, worldW: 6.4, worldH: 6.4, centerY: 5.86, thickness: 0.72, sizeBase: 0.072, sparkChance: 0.15 };
}

function drawSolarTermCanvas(label, season) {
  const text = String(label || '立春');
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 920;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, 330, 0, TAU);
  ctx.stroke();
  // 四季角标：春瓣 / 夏阳 / 秋叶 / 冬雪，让每个节气印章带有季节辨识度。
  const seasonMarks = { spring: '✿', summer: '☀', autumn: '❖', winter: '❄' };
  ctx.font = '900 74px "Kaiti SC", "STKaiti", "KaiTi", "Songti SC", "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(seasonMarks[season] || '✿', cx, 166);
  ctx.font = '900 246px "Kaiti SC", "STKaiti", "KaiTi", "Songti SC", "Noto Serif SC", serif';
  const chars = [...text].slice(0, 2);
  if (chars.length >= 2) {
    ctx.fillText(chars[0], cx, 356);
    ctx.fillText(chars[1], cx, 632);
  } else {
    ctx.fillText(chars[0] || '春', cx, cy);
  }
  // 底部细细一道横线，像节气印章的落款边。
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(cx - 94, 802);
  ctx.lineTo(cx + 94, 802);
  ctx.stroke();
  return { canvas, worldW: 4.9, worldH: 6.25, centerY: 5.86, thickness: 0.58, sizeBase: 0.064, sparkChance: 0.13 };
}

function drawSeasonMotifCanvas(season = 'spring') {
  const canvas = document.createElement('canvas');
  canvas.width = 920;
  canvas.height = 920;
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (season === 'spring') {
    // 春：花枝与五瓣花
    ctx.lineWidth = 34;
    ctx.beginPath();
    ctx.moveTo(150, 830);
    ctx.bezierCurveTo(235, 675, 300, 560, 430, 420);
    ctx.bezierCurveTo(530, 300, 610, 205, 720, 145);
    ctx.stroke();
    const branches = [
      [[385, 465], [500, 420], [605, 345]],
      [[455, 395], [385, 315], [325, 245]],
      [[560, 285], [640, 295], [735, 270]],
      [[255, 650], [320, 660], [405, 620]],
    ];
    ctx.lineWidth = 18;
    for (const [a, b, c] of branches) {
      ctx.beginPath();
      ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]);
      ctx.stroke();
    }
    const blossom = (x, y, r, turn = 0) => {
      for (let i = 0; i < 5; i++) {
        const angle = turn + (i / 5) * TAU;
        ctx.save();
        ctx.translate(x + Math.cos(angle) * r * 0.55, y + Math.sin(angle) * r * 0.55);
        ctx.rotate(angle + Math.PI / 2);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.4, r * 0.64, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, r * 0.17, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    };
    const blossoms = [
      [378, 502, 72, 0.2], [486, 392, 62, 1.1], [598, 304, 78, 2.2],
      [700, 178, 58, 0.7], [320, 285, 56, 1.7], [486, 600, 52, 2.6],
    ];
    for (const [x, y, r, turn] of blossoms) blossom(x, y, r, turn);
    for (let i = 0; i < 4; i++) {
      const x = 620 + i * 38;
      const y = 220 - i * 26;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.7 + i * 0.28);
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 48, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  } else if (season === 'summer') {
    // 夏：莲花
    const petal = (angle, length, width) => {
      ctx.save();
      ctx.translate(cx, cy - 50);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0, -length * 0.58, width, length * 0.58, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    };
    for (let i = 0; i < 8; i++) petal((i / 8) * TAU, 342, 78);
    for (let i = 0; i < 6; i++) petal((i / 6) * TAU + 0.55, 235, 58);
    ctx.beginPath();
    ctx.arc(cx, cy - 50, 62, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 32, cy - 50 + Math.sin(a) * 32, 9, 0, TAU);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx, cy - 50, 16, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.lineWidth = 24;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 10);
    ctx.quadraticCurveTo(cx - 90, cy + 230, cx, cy + 405);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx - 220, cy + 300, 190, 58, -0.2, 0, TAU);
    ctx.fill();
  } else if (season === 'autumn') {
    // 秋：枫叶
    const leafCy = cy - 30;
    ctx.save();
    ctx.translate(cx, leafCy);
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate(-Math.PI / 2 + (i / 5) * TAU);
      ctx.beginPath();
      ctx.moveTo(0, 30);
      ctx.quadraticCurveTo(155, -120, 0, -345);
      ctx.quadraticCurveTo(-155, -120, 0, 30);
      ctx.fill();
      ctx.restore();
    }
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.quadraticCurveTo(30, 190, 0, 365);
    ctx.stroke();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 8;
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate(-Math.PI / 2 + (i / 5) * TAU);
      ctx.beginPath();
      ctx.moveTo(0, 20);
      ctx.lineTo(0, -265);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  } else {
    // 冬：六角雪花
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i / 6) * TAU);
      ctx.lineWidth = 30;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -350);
      ctx.stroke();
      ctx.lineWidth = 20;
      for (const [y, len] of [[-155, 100], [-250, 78]]) {
        for (const sign of [-1, 1]) {
          ctx.save();
          ctx.translate(0, y);
          ctx.rotate(sign * (Math.PI / 3));
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -len);
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  return { canvas, worldW: 6.8, worldH: 6.8, centerY: 5.86, thickness: 0.7, sizeBase: 0.068, sparkChance: 0.14 };
}

function drawFestivalSealCanvas(label, mark = '✦') {
  const text = String(label || '节日');
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 920;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, 330, 0, TAU);
  ctx.stroke();
  ctx.font = '900 74px "Kaiti SC", "STKaiti", "KaiTi", "Songti SC", "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(mark, cx, 166);
  const chars = [...text].slice(0, 3);
  const fontPx = chars.length >= 3 ? 198 : 246;
  ctx.font = `900 ${fontPx}px "Kaiti SC", "STKaiti", "KaiTi", "Songti SC", "Noto Serif SC", serif`;
  if (chars.length >= 3) {
    ctx.fillText(chars[0], cx, 310);
    ctx.fillText(chars[1], cx, 515);
    ctx.fillText(chars[2], cx, 720);
  } else if (chars.length === 2) {
    ctx.fillText(chars[0], cx, 356);
    ctx.fillText(chars[1], cx, 632);
  } else {
    ctx.fillText(chars[0] || '节', cx, cy);
  }
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(cx - 94, 802);
  ctx.lineTo(cx + 94, 802);
  ctx.stroke();
  return { canvas, worldW: 4.9, worldH: 6.25, centerY: 5.86, thickness: 0.58, sizeBase: 0.064, sparkChance: 0.13 };
}

function drawFullMoonCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 820;
  canvas.height = 820;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(410, 410, 330, 0, TAU);
  ctx.fill();
  // 月海：挖出柔和斑块，让满月不是一块纯白圆盘。
  ctx.globalCompositeOperation = 'destination-out';
  const craters = [
    [310, 330, 74], [468, 286, 48], [560, 438, 86], [342, 510, 58], [476, 566, 42], [248, 420, 32],
  ];
  for (const [x, y, r] of craters) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  // 月下云气：几片细长云纹。
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 20;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(200, 668);
  ctx.quadraticCurveTo(300, 632, 420, 660);
  ctx.quadraticCurveTo(512, 684, 620, 652);
  ctx.stroke();
  return { canvas, worldW: 6.5, worldH: 6.5, centerY: 5.86, thickness: 0.62, sizeBase: 0.068, sparkChance: 0.13 };
}

function drawCarBadgeCanvas(ctx, size) {
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = size * 0.055;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.39, 0, TAU);
  ctx.stroke();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.042;
  ctx.beginPath();
  ctx.moveTo(size * 0.29, size * 0.54);
  ctx.lineTo(size * 0.34, size * 0.4);
  ctx.lineTo(size * 0.45, size * 0.35);
  ctx.lineTo(size * 0.55, size * 0.35);
  ctx.lineTo(size * 0.66, size * 0.4);
  ctx.lineTo(size * 0.71, size * 0.54);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.5, size * 0.075, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawLogoCanvas(brandId, logoMode = 'mark') {
  let brand = getBrand(brandId);
  if (logoMode === 'wordmark') {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 560;
    const ctx = canvas.getContext('2d');
    const wordmark = brand && brand.id !== 'none' ? (brand.wordmark || brand.nameEn) : 'NEW CAR';
    fittedText(ctx, wordmark || 'NEW CAR', canvas.width, canvas.height);
    return { canvas, worldW: 8.0, worldH: 3.72, centerY: 5.92, thickness: 0.55, sizeBase: 0.065, sparkChance: 0.12 };
  }
  if (!brand || brand.id === 'none' || !brand.mark) brand = getBrand('zeekr');
  const canvas = document.createElement('canvas');
  canvas.width = 820;
  canvas.height = 820;
  const ctx = canvas.getContext('2d');
  if (!brand || !brand.mark) {
    drawCarBadgeCanvas(ctx, canvas.width);
    return { canvas, worldW: 7.0, worldH: 7.0, centerY: 5.85, thickness: 0.72, sizeBase: 0.07, sparkChance: 0.12 };
  }
  ctx.fillStyle = '#ffffff';
  const [vx, vy, vw, vh] = brand.mark.viewBox;
  const markScale = Number.isFinite(brand.markScale) ? brand.markScale : 1;
  const target = canvas.width * 0.86 * markScale;
  const scale = Math.min(target / vw, target / vh);
  const ox = (canvas.width - vw * scale) / 2 - vx * scale;
  const oy = (canvas.height - vh * scale) / 2 - vy * scale;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  for (const pathData of brand.mark.paths) {
    if (pathData.particle === false) continue;
    const path = new Path2D(pathData.d);
    ctx.fill(path, pathData.evenOdd ? 'evenodd' : 'nonzero');
  }
  ctx.restore();
  return { canvas, worldW: 7.2, worldH: 7.2, centerY: 5.85, thickness: 0.72, sizeBase: 0.07, sparkChance: 0.12 };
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

function drawRingCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // 倾斜的戒圈
  ctx.save();
  ctx.translate(450, 545);
  ctx.rotate(-0.16);
  ctx.lineWidth = 44;
  ctx.beginPath();
  ctx.ellipse(0, 0, 208, 250, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
  // 钻石与镶爪
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(450, 160);
  ctx.lineTo(366, 245);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(450, 160);
  ctx.lineTo(534, 245);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(450, 78);
  ctx.lineTo(588, 205);
  ctx.lineTo(520, 352);
  ctx.lineTo(380, 352);
  ctx.lineTo(312, 205);
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.lineWidth = 9;
  for (const [x1, y1, x2, y2] of [[450, 78, 380, 352], [450, 78, 520, 352], [312, 205, 588, 205], [380, 352, 588, 205], [520, 352, 312, 205]]) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'source-over';
  return { canvas, worldW: 6.6, worldH: 6.6, centerY: 5.86, thickness: 0.68, sizeBase: 0.068, sparkChance: 0.15 };
}

function drawHeartBalloonsCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 920;
  canvas.height = 920;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  const balloons = [
    { x: 460, y: 300, size: 155 },
    { x: 250, y: 455, size: 105 },
    { x: 670, y: 430, size: 112 },
    { x: 500, y: 585, size: 92 },
  ];
  ctx.lineWidth = 9;
  for (const balloon of balloons) {
    const bottom = balloon.y + balloon.size * 0.85;
    ctx.beginPath();
    ctx.moveTo(balloon.x, bottom);
    ctx.bezierCurveTo(balloon.x + 28, bottom + 100, balloon.x - 22, bottom + 190, balloon.x + 18, 865);
    ctx.stroke();
    heartPath(ctx, balloon.x, balloon.y, balloon.size);
    ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.ellipse(balloon.x - balloon.size * 0.34, balloon.y - balloon.size * 0.35, balloon.size * 0.12, balloon.size * 0.28, -0.5, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // 小气球结
    ctx.beginPath();
    ctx.moveTo(balloon.x - 14, bottom);
    ctx.lineTo(balloon.x, bottom + 28);
    ctx.lineTo(balloon.x + 14, bottom);
    ctx.closePath();
    ctx.fill();
  }
  return { canvas, worldW: 7.1, worldH: 7.1, centerY: 5.86, thickness: 0.7, sizeBase: 0.068, sparkChance: 0.14 };
}

function drawHeartCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 700;
  canvas.height = 700;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = '#ffffff';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  heartPath(ctx, 350, 334, 196);
  ctx.lineWidth = 44;
  ctx.stroke();

  heartPath(ctx, 350, 352, 86);
  ctx.fill();

  return { canvas, worldW: 6.7, worldH: 6.7, centerY: 5.82, thickness: 0.66, sizeBase: 0.066, sparkChance: 0.11 };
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
      u_gather: { value: 1.0 },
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
    this.gatherEnabled = false;
    this.gatherElapsed = 0;
    this.gatherDuration = 2.6;
    this.yearShowRunning = false;
    this.yearShowElapsed = 0;
    this.yearShowLabel = '';
    this._sceneCount = 5800;
  }

  setCapture(active) {
    this._capture = Boolean(active);
  }

  replayEntrance() {
    if (!this.active) return;
    this.appearance = 0;
    this.gatherElapsed = 0;
    this.uniforms.u_gather.value = this.gatherEnabled ? 0 : 1;
  }

  setScene(atmosphere, theme, { mobile = false, brandId = 'none', logoMode = 'mark' } = {}) {
    const centerpiece = atmosphere?.centerpiece || 'tree';
    if (!atmosphere || centerpiece === 'tree') {
      this.active = false;
      this.sceneId = 'tree';
      this.appearance = 0;
      this.gatherEnabled = false;
      this.yearShowRunning = false;
      this.uniforms.u_gather.value = 1;
      this.group.visible = false;
      return;
    }
    this.active = true;
    this.yearShowRunning = false;
    this.sceneId = atmosphere.id;
    this._palette = theme?.palette || null;
    this.appearance = 0;
    this.gatherEnabled = true;
    this.gatherElapsed = 0;
    this.uniforms.u_gather.value = 0;
    this.group.visible = false;
    const count = mobile ? 3300 : 5800;
    this._sceneCount = count;
    if (centerpiece === 'year') {
      this.yearShowRunning = true;
      this.yearShowElapsed = 0;
      this.yearShowLabel = '5';
      this._buildCanvasShape(drawYearCanvas('5'), count, (nx) => this._yearRole(nx));
    }
    else if (centerpiece === 'moon') this._buildCanvasShape(drawMoonCanvas(), count, (nx, ny) => this._moonRole(nx, ny));
    else if (centerpiece === 'cake') this._buildCanvasShape(drawCakeCanvas(), count, (nx, ny) => this._cakeRole(nx, ny));
    else if (centerpiece === 'car') this._buildCanvasShape(drawCarCanvas(), count, (nx, ny) => this._carRole(nx, ny));
    else if (centerpiece === 'heart') this._buildCanvasShape(drawHeartCanvas(), count, (nx, ny) => this._heartRole(nx, ny));
    else if (centerpiece === 'ring') this._buildCanvasShape(drawRingCanvas(), count, (nx, ny) => this._heartRole(nx, ny));
    else if (centerpiece === 'heartBalloons') this._buildCanvasShape(drawHeartBalloonsCanvas(), count, (nx, ny) => this._heartRole(nx, ny));
    else if (centerpiece === 'infinity') this._buildCanvasShape(drawInfinityCanvas(), count, (nx, ny) => this._infinityRole(nx, ny));
    else if (centerpiece === 'fu') this._buildCanvasShape(drawFuCanvas(), count, (nx, ny) => this._fuRole(nx, ny));
    else if (centerpiece === 'logo') this._buildCanvasShape(drawLogoCanvas(brandId || 'none', logoMode), count, (nx, ny) => this._logoRole(nx, ny));
    else if (centerpiece === 'solarTerm') this._buildCanvasShape(drawSeasonMotifCanvas(atmosphere.season), count, (nx, ny) => this._solarRole(nx, ny));
    else if (centerpiece === 'festivalSeal') this._buildCanvasShape(drawFestivalSealCanvas(atmosphere.festivalName || atmosphere.name, atmosphere.festivalMark), count, (nx, ny) => this._solarRole(nx, ny));
    else if (centerpiece === 'fullMoon') this._buildCanvasShape(drawFullMoonCanvas(), count, (nx, ny) => this._solarRole(nx, ny));
    else if (centerpiece === 'fireworks') this._buildFireworks(count);
    else {
      this.active = false;
      this.group.visible = false;
    }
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

  _logoRole(nx, ny) {
    const center = Math.hypot(nx - 0.5, ny - 0.5);
    if (center < 0.2) return pickWeighted([[0, 0.44], [4, 0.3], [2, 0.26]]);
    return pickWeighted([[1, 0.36], [0, 0.26], [3, 0.2], [2, 0.18]]);
  }

  _fuRole(nx, ny) {
    const center = Math.hypot(nx - 0.5, ny - 0.5);
    if (center < 0.18) return pickWeighted([[0, 0.46], [2, 0.3], [4, 0.24]]);
    return pickWeighted([[1, 0.36], [3, 0.26], [0, 0.22], [2, 0.16]]);
  }

  _solarRole(nx, ny) {
    const center = Math.hypot(nx - 0.5, ny - 0.5);
    if (center < 0.18) return pickWeighted([[0, 0.4], [2, 0.34], [4, 0.26]]);
    if (ny > 0.64) return pickWeighted([[1, 0.36], [4, 0.28], [0, 0.2], [2, 0.16]]);
    return pickWeighted([[0, 0.3], [1, 0.22], [3, 0.18], [2, 0.2], [4, 0.1]]);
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
    const scatter = new Float32Array(n * 3);
    const color = this._color;
    for (let i = 0; i < n; i++) {
      const point = points[i];
      positions[i * 3] = point.x;
      positions[i * 3 + 1] = point.y - centerY;
      positions[i * 3 + 2] = point.z;
      const angle = Math.random() * TAU;
      const radius = 6.2 + Math.random() * 9.8;
      scatter[i * 3] = Math.cos(angle) * radius;
      scatter[i * 3 + 1] = (Math.random() - 0.5) * 10.5;
      scatter[i * 3 + 2] = Math.sin(angle) * radius * 0.78;
      this._colorForRole(point.role, point.gain, color);
      colors[i * 3] = color.x;
      colors[i * 3 + 1] = color.y;
      colors[i * 3 + 2] = color.z;
      sizes[i] = point.size;
      phases[i] = point.phase;
      sparks[i] = point.spark ? 1 : 0;
    }
    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3));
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
        z: (Math.random() - 0.5) * thickness * 1.55,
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

    let target = 0;
    if (this.active && treeVisible) {
      const reveal = smooth((introProgress - 0.24) / 0.36);
      target = reveal * (1 - smooth(scatter / 0.42)) * clamp01(countdownVisibility);
    }
    if (this._capture) target = this.active ? 1 : 0;
    const ease = snap || this._capture ? 1 : 1 - Math.exp(-Math.max(0, dt) * 6.5);
    this.appearance += (target - this.appearance) * ease;

    if (this.gatherEnabled) {
      if (snap || this._capture) {
        this.gatherElapsed = this.gatherDuration;
      } else if (this.appearance > 0.008) {
        this.gatherElapsed = Math.min(this.gatherDuration, this.gatherElapsed + Math.max(0, dt));
      }
      this.uniforms.u_gather.value = smooth(this.gatherElapsed / this.gatherDuration);
    } else {
      this.uniforms.u_gather.value = 1;
    }

    if (this.yearShowRunning) {
      this.yearShowElapsed += Math.max(0, dt);
      const cycle = 13.5;
      if (this.yearShowElapsed >= cycle) this.yearShowElapsed %= cycle;
      const label =
        this.yearShowElapsed < 5
          ? String(5 - Math.floor(this.yearShowElapsed))
          : String(getNewYearTarget(new Date()).year);
      if (label !== this.yearShowLabel) {
        this.yearShowLabel = label;
        this._buildCanvasShape(drawYearCanvas(label), this._sceneCount, (nx) => this._yearRole(nx));
      }
    }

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
      const swing = this.sceneId === 'ring' || this.sceneId === 'heartBalloons' ? 0.34 : 0.26;
      this.group.rotation.y = facing + Math.sin(elapsed * 0.3) * swing;
      this.group.rotation.x = Math.sin(elapsed * 0.23 + 0.7) * 0.065;
    }
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
