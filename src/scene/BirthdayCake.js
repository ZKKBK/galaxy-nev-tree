import * as THREE from 'three';

const TAU = Math.PI * 2;
const clamp01 = (value) => Math.max(0, Math.min(1, value));
const smooth = (value) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};
const clampAge = (value) => Math.max(1, Math.min(120, Math.round(Number(value) || 18)));

const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({
  color,
  roughness: 0.46,
  metalness: 0.03,
  ...extra,
});

function cylinder(radiusTop, radiusBottom, height, material, segments = 64) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

function torus(radius, tube, material, radialSegments = 16, tubularSegments = 72) {
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, radialSegments, tubularSegments), material);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}

/**
 * 生日场景的真实三维拟物蛋糕：奶油渐变材质、糖霜珍珠、樱桃、蜡烛与年龄糖牌。
 * 使用场景里的灯光与 HDR 后处理，不使用粒子剪影。
 */
export class BirthdayCake {
  constructor() {
    this.group = new THREE.Group();
    this.group.visible = false;
    this.active = false;
    this.age = 18;
    this.baseY = 2.25;
    this.baseScale = 1.22;
    this.flames = [];
    this.ageTexture = null;
    this.ageSprite = null;
    this.ageCanvas = null;
    this._disposables = [];
    this._build();
  }

  _track(...items) {
    this._disposables.push(...items);
    return items[0];
  }

  _build() {
    const root = this.group;

    // 生日场景专属灯光：暖白主光 + 莓粉补光 + 轮廓光，让材质有真实明暗层次。
    const ambient = new THREE.AmbientLight(0xffe7ec, 2.15);
    const key = new THREE.DirectionalLight(0xfff4e4, 3.5);
    key.position.set(4.5, 9.5, 8);
    const fill = new THREE.DirectionalLight(0xffb4d0, 2.35);
    fill.position.set(-6, 3.5, 5);
    const rim = new THREE.PointLight(0xffc2d8, 26, 26, 1.8);
    rim.position.set(-1.5, 7.5, -5);
    root.add(ambient, key, fill, rim);

    const stage = new THREE.Group();
    stage.position.y = this.baseY;
    stage.scale.setScalar(this.baseScale);
    this.stage = stage;
    root.add(stage);

    const porcelain = this._track(mat('#fff4f0', { roughness: 0.25, metalness: 0.08 }));
    const gold = this._track(mat('#f6c878', { roughness: 0.24, metalness: 0.6 }));
    const cream = this._track(mat('#fff8ee', { roughness: 0.52 }));
    const icing = this._track(mat('#ffc7da', { roughness: 0.3 }));
    const berry = this._track(mat('#ffc4d3', { roughness: 0.48 }));
    const chocolate = this._track(mat('#d49a82', { roughness: 0.68 }));
    const cherryRed = this._track(mat('#e7335c', { roughness: 0.18, metalness: 0.04 }));

    // 瓷盘与底座
    const plate = cylinder(2.62, 2.78, 0.17, porcelain, 80);
    plate.position.y = 0.085;
    stage.add(plate);
    const plateRim = torus(2.62, 0.065, gold, 12, 84);
    plateRim.position.y = 0.16;
    stage.add(plateRim);
    const foot = cylinder(1.45, 1.72, 0.22, porcelain, 64);
    foot.position.y = -0.06;
    stage.add(foot);

    // 下层：草莓奶油蛋糕胚
    const baseTier = cylinder(2.18, 2.3, 1.22, berry, 72);
    baseTier.position.y = 0.17 + 0.61;
    stage.add(baseTier);
    const baseCakeLine = cylinder(2.2, 2.22, 0.17, chocolate, 72);
    baseCakeLine.position.y = 0.66;
    stage.add(baseCakeLine);
    const baseFrost = cylinder(2.25, 2.29, 0.22, cream, 72);
    baseFrost.position.y = 1.4;
    stage.add(baseFrost);
    const baseRim = torus(2.22, 0.095, icing, 14, 84);
    baseRim.position.y = 1.5;
    stage.add(baseRim);

    // 下层边缘垂下的糖霜滴珠（长度错落，拟物质感）
    const pearlGeo = this._track(new THREE.SphereGeometry(0.15, 16, 12));
    for (let i = 0; i < 26; i++) {
      const angle = (i / 26) * TAU;
      const isLong = i % 4 === 0 || i % 7 === 3;
      const drop = new THREE.Mesh(pearlGeo, i % 5 === 0 ? icing : cream);
      drop.position.set(Math.cos(angle) * 2.23, 1.33 - (isLong ? 0.22 : 0.02), Math.sin(angle) * 2.23);
      drop.scale.set(0.95, isLong ? 1.65 : 1.05, 0.95);
      stage.add(drop);
    }

    // 上层：香草奶油蛋糕
    const topTier = cylinder(1.46, 1.56, 1.05, cream, 64);
    topTier.position.y = 1.52 + 0.525;
    stage.add(topTier);
    const topCakeLine = cylinder(1.48, 1.49, 0.15, chocolate, 64);
    topCakeLine.position.y = 1.88;
    stage.add(topCakeLine);
    const topFrost = cylinder(1.53, 1.56, 0.19, icing, 64);
    topFrost.position.y = 2.42;
    stage.add(topFrost);
    const topRim = torus(1.5, 0.082, gold, 12, 72);
    topRim.position.y = 2.51;
    stage.add(topRim);

    // 顶层一圈奶油小珍珠
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * TAU;
      const puff = new THREE.Mesh(pearlGeo, i % 2 ? cream : icing);
      puff.position.set(Math.cos(angle) * 1.3, 2.61, Math.sin(angle) * 1.3);
      puff.scale.set(1.15, 0.86, 1.15);
      stage.add(puff);
    }

    // 顶部五颗糖渍樱桃
    const cherryGeo = this._track(new THREE.SphereGeometry(0.21, 24, 16));
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * TAU + 0.28;
      const cherry = new THREE.Mesh(cherryGeo, cherryRed);
      cherry.position.set(Math.cos(angle) * 1.02, 2.79, Math.sin(angle) * 1.02);
      stage.add(cherry);
    }

    // 五根彩色蜡烛 + 烛芯
    const candleColors = ['#fff5ea', '#ffb6cb', '#ffd78f', '#d5c2ff', '#fff5ea'];
    const wickMat = this._track(new THREE.MeshStandardMaterial({ color: '#4a2b24', roughness: 0.85 }));
    const flameTexture = this._makeFlameTexture();
    const flameMat = this._track(new THREE.SpriteMaterial({
      map: flameTexture,
      color: 0xffd28a,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }));
    const candleGeo = this._track(new THREE.CylinderGeometry(0.075, 0.085, 0.66, 18));
    const wickGeo = this._track(new THREE.CylinderGeometry(0.018, 0.018, 0.11, 8));
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * TAU + 0.83;
      const x = Math.cos(angle) * 0.62;
      const z = Math.sin(angle) * 0.62;
      const candleMat = this._track(mat(candleColors[i], { roughness: 0.34 }));
      const candle = new THREE.Mesh(candleGeo, candleMat);
      candle.position.set(x, 2.86, z);
      stage.add(candle);
      const wick = new THREE.Mesh(wickGeo, wickMat);
      wick.position.set(x, 3.23, z);
      stage.add(wick);
      const flame = new THREE.Sprite(flameMat);
      flame.position.set(x, 3.4, z);
      flame.scale.set(0.34, 0.5, 1);
      stage.add(flame);
      this.flames.push(flame);
    }

    // 年龄糖牌：绘制成奶油白描边、莓粉阴影的立体数字，始终朝向镜头。
    this.ageCanvas = document.createElement('canvas');
    this.ageCanvas.width = 512;
    this.ageCanvas.height = 280;
    this.ageTexture = this._track(new THREE.CanvasTexture(this.ageCanvas));
    this.ageTexture.colorSpace = THREE.SRGBColorSpace;
    const ageMat = this._track(new THREE.SpriteMaterial({ map: this.ageTexture, transparent: true, depthTest: false, depthWrite: false }));
    this.ageSprite = new THREE.Sprite(ageMat);
    this.ageSprite.position.set(0, 4.15, 0);
    this.ageSprite.scale.set(2.55, 1.39, 1);
    this.ageSprite.renderOrder = 8;
    stage.add(this.ageSprite);
    this._drawAge();
    document.fonts?.load?.('600 175px Fredoka').then(() => this._drawAge()).catch(() => {});
  }

  _makeFlameTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const glow = ctx.createRadialGradient(48, 70, 2, 48, 70, 46);
    glow.addColorStop(0, 'rgba(255,255,246,1)');
    glow.addColorStop(0.22, 'rgba(255,238,167,0.98)');
    glow.addColorStop(0.5, 'rgba(255,164,67,0.76)');
    glow.addColorStop(1, 'rgba(255,110,34,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(48, 4);
    ctx.bezierCurveTo(73, 42, 84, 63, 78, 88);
    ctx.bezierCurveTo(73, 114, 23, 114, 18, 88);
    ctx.bezierCurveTo(12, 63, 23, 42, 48, 4);
    ctx.fill();
    const texture = this._track(new THREE.CanvasTexture(canvas));
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  _drawAge() {
    const ctx = this.ageCanvas?.getContext('2d');
    if (!ctx) return;
    const W = this.ageCanvas.width;
    const H = this.ageCanvas.height;
    ctx.clearRect(0, 0, W, H);
    const text = String(this.age);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 176px "Fredoka", "Arial Rounded MT Bold", "Microsoft YaHei", sans-serif';
    // 柔和投影
    ctx.save();
    ctx.shadowColor = 'rgba(95, 20, 55, 0.55)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = 'rgba(255, 210, 224, 0.96)';
    ctx.fillText(text, W / 2, H / 2 + 8, W - 54);
    ctx.restore();
    // 莓粉描边 + 奶油白渐变字面
    ctx.lineJoin = 'round';
    ctx.lineWidth = 20;
    ctx.strokeStyle = '#e76b95';
    ctx.strokeText(text, W / 2, H / 2, W - 54);
    const fill = ctx.createLinearGradient(0, 50, 0, H - 40);
    fill.addColorStop(0, '#fffdf8');
    fill.addColorStop(0.48, '#ffe5d5');
    fill.addColorStop(1, '#ffd0dd');
    ctx.fillStyle = fill;
    ctx.fillText(text, W / 2, H / 2, W - 54);
    // 两侧小星芒
    for (const [x, y, r] of [[44, 72, 17], [W - 42, 190, 13], [54, 216, 9]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = '#ffe0a0';
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
      ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
      ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
      ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
      ctx.fill();
      ctx.restore();
    }
    if (this.ageTexture) this.ageTexture.needsUpdate = true;
  }

  setAge(age) {
    const next = clampAge(age);
    if (next === this.age) return;
    this.age = next;
    this._drawAge();
  }

  setActive(active) {
    this.active = Boolean(active);
    if (!this.active) this.group.visible = false;
  }

  update(dt, elapsed, { introProgress = 1, scatter = 0, mobile = false } = {}) {
    if (!this.active) {
      this.group.visible = false;
      return;
    }
    const reveal = smooth((introProgress - 0.22) / 0.42);
    const visible = reveal > 0.015 && scatter < 0.62;
    this.group.visible = visible;
    if (!visible) return;
    const scale = this.baseScale * (mobile ? 0.9 : 1) * (0.8 + 0.2 * reveal) * (1 - 0.16 * smooth(scatter / 0.62));
    this.stage.scale.setScalar(scale);
    this.stage.position.y = this.baseY + Math.sin(elapsed * 0.72) * 0.05;
    this.stage.rotation.y = Math.sin(elapsed * 0.28) * 0.07;
    for (let i = 0; i < this.flames.length; i++) {
      const flame = this.flames[i];
      const flicker = 0.86 + 0.15 * Math.sin(elapsed * 7.5 + i * 1.7) + 0.08 * Math.sin(elapsed * 13 + i);
      flame.scale.set(0.34 * flicker, 0.5 * (0.92 + 0.1 * flicker), 1);
    }
    if (this.ageSprite) {
      this.ageSprite.material.opacity = 0.88 + 0.12 * reveal;
      const pulse = 1 + Math.sin(elapsed * 1.8) * 0.018;
      this.ageSprite.scale.set(2.55 * pulse, 1.39 * pulse, 1);
    }
  }

  dispose() {
    for (const item of this._disposables) item.dispose?.();
    this._disposables = [];
    this.geometry?.dispose?.();
  }
}
