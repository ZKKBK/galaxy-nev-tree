/**
 * 主题预设与画质档位配置
 * 每个主题包含 5 组 HDR 调色板颜色（供着色器平滑插值）、顶部五角星色彩、
 * 宇宙背景渐变、地面薄雾、螺旋丝带色、以及界面祝福语与星光粒子色彩。
 */

import { SOLAR_TERMS } from './solarTerms.js';
import { FESTIVALS } from './festivals.js';

export const THEMES = {
  pinkGold: {
    id: 'pinkGold',
    name: '粉金星河',
    swatch: 'linear-gradient(135deg, #f9dda0 0%, #f3a6d2 100%)',
    accent: '#f9dda0',
    accentSoft: 'rgba(249, 221, 160, 0.24)',
    palette: [
      [2.35, 1.85, 0.96], // 0: 香槟金主光
      [2.15, 1.18, 1.72], // 1: 玫瑰粉主色调
      [3.15, 2.86, 3.00], // 2: 珍珠粉白高光
      [1.65, 0.78, 1.32], // 3: 深玫红流苏/内体积
      [3.65, 2.85, 1.65], // 4: 璀璨星芒/金粉彩球
    ],
    starBody: [3.55, 2.26, 0.75],
    starCore: [9.5, 8.6, 6.8],
    skyBase: [0.006, 0.004, 0.006],
    skyGlow: [0.015, 0.007, 0.005],
    floorHaze: [0.030, 0.015, 0.008],
    ribbonColor: [2.75, 2.18, 2.52],
    textColor: '#f7e4f0',
    textShadow: '0 1px 2px #000, 0 0 6px #f5c9e9, 0 0 18px #e79abc',
    sparkColors: [
      [3.8, 2.8, 1.4],
      [3.6, 2.1, 2.9],
      [4.2, 3.9, 3.5],
    ],
  },
  auroraIce: {
    id: 'auroraIce',
    name: '冰蓝极光',
    swatch: 'linear-gradient(135deg, #a8f5ff 0%, #6d9bff 100%)',
    accent: '#9eeeff',
    accentSoft: 'rgba(158, 238, 255, 0.24)',
    palette: [
      [1.35, 2.30, 2.85], // 0: 冰晶蓝主光
      [0.95, 2.35, 2.05], // 1: 极光青绿
      [2.85, 3.15, 3.45], // 2: 霜雪银白
      [0.68, 1.28, 2.15], // 3: 深海幽蓝
      [2.60, 3.55, 3.85], // 4: 钻蓝星芒
    ],
    starBody: [1.65, 2.85, 3.85],
    starCore: [8.4, 9.5, 10.2],
    skyBase: [0.003, 0.006, 0.011],
    skyGlow: [0.005, 0.013, 0.020],
    floorHaze: [0.008, 0.022, 0.036],
    ribbonColor: [1.85, 2.85, 3.35],
    textColor: '#e4f6ff',
    textShadow: '0 1px 2px #000, 0 0 6px #9ae8ff, 0 0 18px #58a6ff',
    sparkColors: [
      [1.9, 3.4, 4.1],
      [1.6, 3.8, 3.1],
      [3.8, 4.1, 4.4],
    ],
  },
  classicEmerald: {
    id: 'classicEmerald',
    name: '经典绿金',
    swatch: 'linear-gradient(135deg, #f8d47b 0%, #37b874 100%)',
    accent: '#f8d47b',
    accentSoft: 'rgba(248, 212, 123, 0.24)',
    palette: [
      [2.55, 2.00, 0.88], // 0: 暖金流光
      [0.82, 2.05, 1.18], // 1: 祖母绿松针
      [3.15, 2.95, 2.35], // 2: 暖白丝带
      [0.48, 1.38, 0.76], // 3: 深邃松绿
      [3.65, 1.72, 1.15], // 4: 节日金红点缀
    ],
    starBody: [3.65, 2.35, 0.72],
    starCore: [9.8, 8.9, 6.5],
    skyBase: [0.004, 0.007, 0.005],
    skyGlow: [0.007, 0.015, 0.008],
    floorHaze: [0.020, 0.024, 0.009],
    ribbonColor: [2.95, 2.48, 1.48],
    textColor: '#fdf2d6',
    textShadow: '0 1px 2px #000, 0 0 6px #f6d37b, 0 0 18px #d78a35',
    sparkColors: [
      [3.9, 2.9, 1.1],
      [1.6, 3.3, 1.9],
      [4.0, 2.0, 1.4],
    ],
  },
  violetNebula: {
    id: 'violetNebula',
    name: '紫罗兰星云',
    swatch: 'linear-gradient(135deg, #c9a0ff 0%, #ff7ec9 100%)',
    accent: '#dbb6ff',
    accentSoft: 'rgba(219, 182, 255, 0.24)',
    palette: [
      [1.92, 1.42, 2.75], // 0: 梦幻紫罗兰
      [2.32, 1.15, 2.38], // 1: 霓虹洋红
      [3.12, 2.76, 3.45], // 2: 月光淡紫
      [1.18, 0.72, 2.05], // 3: 深空靛紫
      [2.65, 2.35, 3.95], // 4: 银河紫钻
    ],
    starBody: [2.85, 2.05, 3.65],
    starCore: [9.4, 8.8, 10.2],
    skyBase: [0.006, 0.004, 0.011],
    skyGlow: [0.013, 0.006, 0.021],
    floorHaze: [0.022, 0.010, 0.032],
    ribbonColor: [2.58, 1.92, 3.15],
    textColor: '#f3e7ff',
    textShadow: '0 1px 2px #000, 0 0 6px #d6a4ff, 0 0 18px #a15eff',
    sparkColors: [
      [3.2, 2.1, 4.2],
      [3.8, 1.9, 3.3],
      [4.1, 3.8, 4.5],
    ],
  },
  // ───────────── 二次开发：八种场景专属主题 ─────────────
  pineAurora: {
    id: 'pineAurora',
    name: '翡翠极光',
    swatch: 'linear-gradient(135deg, #f6d48a 0%, #43d6a2 55%, #0a4f63 100%)',
    accent: '#f6d48a',
    accentSoft: 'rgba(246, 212, 138, 0.24)',
    palette: [
      [2.45, 2.15, 1.05], // 0: 香槟金
      [0.48, 2.18, 1.34], // 1: 极光翡翠
      [2.82, 3.02, 2.72], // 2: 雪松霜白
      [0.36, 1.05, 1.22], // 3: 深松石绿
      [3.95, 2.72, 1.18], // 4: 琥珀星芒
    ],
    starBody: [3.55, 2.48, 0.96],
    starCore: [9.8, 9.1, 7.0],
    skyBase: [0.002, 0.005, 0.008],
    skyGlow: [0.004, 0.017, 0.016],
    floorHaze: [0.010, 0.028, 0.026],
    ribbonColor: [2.2, 2.9, 2.45],
    textColor: '#fff4dd',
    textShadow: '0 1px 2px #000, 0 0 6px #f6d48a, 0 0 20px #49c79b',
    sparkColors: [
      [3.9, 2.9, 1.2],
      [1.5, 3.5, 2.4],
      [4.0, 4.1, 3.5],
    ],
  },
  newYearNocturne: {
    id: 'newYearNocturne',
    name: '午夜流光',
    swatch: 'linear-gradient(135deg, #ffd27d 0%, #5d8dff 55%, #171a55 100%)',
    accent: '#ffd27d',
    accentSoft: 'rgba(255, 210, 125, 0.24)',
    palette: [
      [2.45, 2.12, 1.32], // 0: 午夜香槟金
      [0.58, 1.62, 3.35], // 1: 电光蓝
      [3.05, 3.38, 3.95], // 2: 冰白流星
      [0.42, 0.66, 2.05], // 3: 午夜靛蓝
      [3.7, 2.1, 3.1], // 4: 霓虹玫紫
    ],
    starBody: [3.4, 2.8, 1.36],
    starCore: [9.6, 9.1, 7.9],
    skyBase: [0.003, 0.004, 0.014],
    skyGlow: [0.008, 0.012, 0.032],
    floorHaze: [0.018, 0.014, 0.045],
    ribbonColor: [1.38, 2.22, 3.55],
    textColor: '#fff4df',
    textShadow: '0 1px 2px #000, 0 0 8px #ffd27d, 0 0 24px #4d7dff',
    sparkColors: [
      [4.0, 3.1, 1.6],
      [1.5, 2.7, 4.2],
      [4.1, 2.4, 3.8],
    ],
  },
  crimsonSpring: {
    id: 'crimsonSpring',
    name: '朱砂鎏金',
    swatch: 'linear-gradient(135deg, #ffd16a 0%, #e24632 58%, #4b0c11 100%)',
    accent: '#ffd16a',
    accentSoft: 'rgba(255, 209, 106, 0.24)',
    palette: [
      [3.55, 1.62, 0.55], // 0: 灯笼金
      [2.84, 0.42, 0.27], // 1: 朱砂红
      [3.72, 2.78, 1.22], // 2: 鎏金暖白
      [1.85, 0.22, 0.20], // 3: 深绛红
      [3.95, 2.30, 0.80], // 4: 新春金
    ],
    starBody: [3.82, 2.08, 0.62],
    starCore: [10.0, 8.6, 5.6],
    skyBase: [0.010, 0.002, 0.003],
    skyGlow: [0.028, 0.006, 0.004],
    floorHaze: [0.046, 0.012, 0.007],
    ribbonColor: [3.14, 1.6, 0.72],
    textColor: '#fff1d4',
    textShadow: '0 1px 2px #000, 0 0 7px #ffd16a, 0 0 22px #e64933',
    sparkColors: [
      [4.0, 2.8, 1.0],
      [4.1, 1.3, 0.7],
      [4.1, 3.7, 2.4],
    ],
  },
  meteorNocturne: {
    id: 'meteorNocturne',
    name: '星陨长夜',
    swatch: 'linear-gradient(135deg, #cfe0ff 0%, #8d8cff 50%, #16143d 100%)',
    accent: '#a9c8ff',
    accentSoft: 'rgba(169, 200, 255, 0.24)',
    palette: [
      [1.28, 2.05, 3.65], // 0: 星陨冰蓝
      [2.05, 1.30, 3.62], // 1: 暮光紫
      [3.28, 3.45, 4.22], // 2: 星辉银白
      [0.48, 0.58, 1.82], // 3: 深空靛蓝
      [2.86, 2.72, 4.25], // 4: 长春花蓝
    ],
    starBody: [2.18, 2.72, 3.98],
    starCore: [8.5, 9.5, 10.6],
    skyBase: [0.002, 0.003, 0.012],
    skyGlow: [0.007, 0.011, 0.033],
    floorHaze: [0.010, 0.014, 0.040],
    ribbonColor: [1.90, 2.35, 3.78],
    textColor: '#eef4ff',
    textShadow: '0 1px 2px #000, 0 0 7px #a9c8ff, 0 0 24px #6f5bff',
    sparkColors: [
      [1.5, 2.5, 4.3],
      [2.9, 1.8, 4.2],
      [4.0, 4.2, 4.5],
    ],
  },
  // ───────────── 二次开发：人生时刻场景主题 ─────────────
  birthdayBloom: {
    id: 'birthdayBloom',
    name: '奶油彩糖',
    swatch: 'linear-gradient(135deg, #ffd27d 0%, #ff9ec4 55%, #5b2b7a 100%)',
    accent: '#ffd27d',
    accentSoft: 'rgba(255, 210, 125, 0.24)',
    palette: [
      [2.60, 2.00, 1.25], // 0: 烛光香槟金
      [3.05, 1.08, 1.85], // 1: 草莓奶油粉
      [3.25, 3.08, 2.90], // 2: 香草白
      [1.55, 0.62, 1.72], // 3: 莓果紫
      [1.20, 3.05, 2.65], // 4: 薄荷糖
    ],
    starBody: [3.50, 2.65, 1.25],
    starCore: [9.8, 9.15, 7.7],
    skyBase: [0.006, 0.002, 0.009],
    skyGlow: [0.022, 0.007, 0.018],
    floorHaze: [0.040, 0.012, 0.026],
    ribbonColor: [3.10, 1.75, 2.40],
    textColor: '#fff1e8',
    textShadow: '0 1px 2px #000, 0 0 7px #ffd27d, 0 0 24px #ff8fc1',
    sparkColors: [
      [4.0, 3.0, 1.4],
      [4.1, 2.0, 3.2],
      [1.9, 3.8, 3.4],
    ],
  },
  deliveryDawn: {
    id: 'deliveryDawn',
    name: '晨曦光轨',
    swatch: 'linear-gradient(135deg, #ffbd6b 0%, #8fe8ff 48%, #101a3f 100%)',
    accent: '#ffbd6b',
    accentSoft: 'rgba(255, 189, 107, 0.24)',
    palette: [
      [3.15, 1.72, 0.78], // 0: 晨曦琥珀
      [0.45, 2.02, 3.15], // 1: 车流冰蓝
      [3.05, 3.22, 3.48], // 2: 金属银白
      [0.50, 0.85, 1.80], // 3: 深海蓝灰
      [3.70, 1.15, 0.62], // 4: 尾灯赤橙
    ],
    starBody: [2.85, 3.02, 3.45],
    starCore: [9.3, 9.6, 10.1],
    skyBase: [0.002, 0.004, 0.009],
    skyGlow: [0.006, 0.012, 0.025],
    floorHaze: [0.018, 0.020, 0.032],
    ribbonColor: [1.20, 2.55, 3.50],
    textColor: '#f4f7ff',
    textShadow: '0 1px 2px #000, 0 0 7px #8fe8ff, 0 0 22px #ffbd6b',
    sparkColors: [
      [4.0, 2.6, 1.2],
      [1.3, 3.0, 4.0],
      [3.8, 3.7, 3.8],
    ],
  },
  anniversaryRose: {
    id: 'anniversaryRose',
    name: '玫瑰岁月',
    swatch: 'linear-gradient(135deg, #ffc6b0 0%, #ff8fa3 48%, #4b1226 100%)',
    accent: '#ffc6b0',
    accentSoft: 'rgba(255, 198, 176, 0.24)',
    palette: [
      [3.35, 2.00, 1.62], // 0: 玫瑰金
      [2.85, 0.95, 1.35], // 1: 干枯玫瑰
      [3.45, 3.00, 2.75], // 2: 珍珠暖白
      [1.65, 0.35, 0.55], // 3: 酒红
      [3.90, 2.90, 1.60], // 4: 香槟粉金
    ],
    starBody: [3.50, 2.30, 1.80],
    starCore: [9.8, 8.7, 7.7],
    skyBase: [0.007, 0.002, 0.005],
    skyGlow: [0.022, 0.006, 0.012],
    floorHaze: [0.038, 0.012, 0.018],
    ribbonColor: [3.00, 1.60, 1.80],
    textColor: '#fff0e8',
    textShadow: '0 1px 2px #000, 0 0 7px #ffc6b0, 0 0 24px #ff6f91',
    sparkColors: [
      [4.0, 2.7, 1.8],
      [4.0, 1.8, 2.2],
      [4.1, 3.7, 3.2],
    ],
  },
  proposalVelvet: {
    id: 'proposalVelvet',
    name: '丝绒誓言',
    swatch: 'linear-gradient(135deg, #fff1dc 0%, #ff9dc0 45%, #2a0a2e 100%)',
    accent: '#ffd7b0',
    accentSoft: 'rgba(255, 215, 176, 0.24)',
    palette: [
      [3.60, 2.72, 1.50], // 0: 香槟钻光
      [3.10, 0.62, 1.18], // 1: 丝绒玫红
      [3.50, 3.55, 3.95], // 2: 钻石白
      [1.25, 0.40, 1.20], // 3: 深梅紫
      [3.95, 2.35, 2.60], // 4: 金粉玫瑰
    ],
    starBody: [3.48, 2.78, 2.72],
    starCore: [9.8, 9.3, 9.5],
    skyBase: [0.008, 0.002, 0.007],
    skyGlow: [0.025, 0.006, 0.018],
    floorHaze: [0.038, 0.010, 0.026],
    ribbonColor: [3.20, 1.70, 2.50],
    textColor: '#fff1ed',
    textShadow: '0 1px 2px #000, 0 0 7px #ffd7b0, 0 0 24px #ff6fa7',
    sparkColors: [
      [4.0, 3.1, 1.8],
      [4.1, 2.0, 2.7],
      [4.2, 4.3, 4.6],
    ],
  },
};

function hexTriplet(hex) {
  const value = String(hex || '#ffffff').replace('#', '').padEnd(6, '0').slice(0, 6);
  return [0, 2, 4].map((index) => Number.parseInt(value.slice(index, index + 2), 16));
}

/** 节气使用四季天空色调，不再复用深空星河背景；粒子调色板按季节选择。 */
const SOLAR_SEASON_SKY = {
  spring: {
    skyBase: [0.028, 0.046, 0.040],
    skyGlow: [0.100, 0.145, 0.085],
    floorHaze: [0.075, 0.060, 0.028],
  },
  summer: {
    skyBase: [0.016, 0.040, 0.052],
    skyGlow: [0.055, 0.130, 0.160],
    floorHaze: [0.035, 0.070, 0.045],
  },
  autumn: {
    skyBase: [0.045, 0.028, 0.014],
    skyGlow: [0.150, 0.090, 0.035],
    floorHaze: [0.095, 0.048, 0.018],
  },
  winter: {
    skyBase: [0.030, 0.044, 0.064],
    skyGlow: [0.100, 0.145, 0.195],
    floorHaze: [0.042, 0.058, 0.085],
  },
};

export const SOLAR_TERM_THEMES = Object.fromEntries(
  SOLAR_TERMS.map((term) => {
    const base = THEMES[term.baseTheme] || THEMES.classicEmerald;
    const rgb = hexTriplet(term.accent);
    const sky = SOLAR_SEASON_SKY[term.season] || SOLAR_SEASON_SKY.spring;
    return [
      `solar_${term.id}`,
      {
        ...base,
        id: `solar_${term.id}`,
        name: `${term.name} · 节气`,
        swatch: `linear-gradient(135deg, ${term.accent} 0%, ${base.accent} 100%)`,
        accent: term.accent,
        accentSoft: `rgba(${rgb.join(', ')}, 0.24)`,
        skyBase: [...sky.skyBase],
        skyGlow: [...sky.skyGlow],
        floorHaze: [...sky.floorHaze],
      },
    ];
  })
);

export const FESTIVAL_THEMES = Object.fromEntries(
  FESTIVALS.map((festival) => {
    const base = THEMES[festival.baseTheme] || THEMES.classicEmerald;
    const rgb = hexTriplet(festival.accent);
    return [
      `festival_${festival.id}`,
      {
        ...base,
        id: `festival_${festival.id}`,
        name: `${festival.name} · 节日`,
        swatch: `linear-gradient(135deg, ${festival.accent} 0%, ${base.accent} 100%)`,
        accent: festival.accent,
        accentSoft: `rgba(${rgb.join(', ')}, 0.24)`,
      },
    ];
  })
);

Object.assign(THEMES, SOLAR_TERM_THEMES);
Object.assign(THEMES, FESTIVAL_THEMES);

export const THEME_ORDER = ['classicEmerald', 'pinkGold', 'auroraIce', 'violetNebula'];

export const ATMOSPHERE_THEME_ORDER = [
  'pineAurora',
  'newYearNocturne',
  'crimsonSpring',
  'meteorNocturne',
  'birthdayBloom',
  'deliveryDawn',
  'anniversaryRose',
  'proposalVelvet',
];

export const QUALITY_PRESETS = {
  low: {
    id: 'low',
    label: '流畅',
    scaleDesktop: 0.16,
    scaleMobile: 0.12,
    maxDpr: 1.0,
    maxDim: 1280,
    sizeBoost: 1.24,
  },
  medium: {
    id: 'medium',
    label: '标准',
    scaleDesktop: 0.30,
    scaleMobile: 0.20,
    maxDpr: 1.25,
    maxDim: 1600,
    sizeBoost: 1.14,
  },
  high: {
    id: 'high',
    label: '精细',
    scaleDesktop: 0.56,
    scaleMobile: 0.35,
    maxDpr: 1.5,
    maxDim: 1920,
    sizeBoost: 1.04,
  },
};
