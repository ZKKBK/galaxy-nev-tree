import { SOLAR_SEASONS, SOLAR_TERMS } from './solarTerms.js';
import { FESTIVALS } from './festivals.js';

/**
 * 八种场景配置：四种节日氛围 + 生日 / 提车 / 纪念日 / 求婚表白
 * 每种场景拥有独立的配色主题、3D 主造型、主副标题、默认祝福、音乐歌单、粒子天气与背景特效。
 * 另追加 24 节气场景（独立面板切换，不占用主场景 8 个按钮）。
 */

export const ATMOSPHERE_ORDER = [
  'christmas',
  'newyear',
  'spring',
  'meteor',
  'birthday',
  'delivery',
  'anniversary',
  'proposal',
];

const DAY = 24 * 60 * 60 * 1000;

const SPRING_FESTIVALS = [
  { year: 2024, month: 2, day: 10, label: '甲辰龙年' },
  { year: 2025, month: 1, day: 29, label: '乙巳蛇年' },
  { year: 2026, month: 2, day: 17, label: '丙午马年' },
  { year: 2027, month: 2, day: 6, label: '丁未羊年' },
  { year: 2028, month: 1, day: 26, label: '戊申猴年' },
  { year: 2029, month: 2, day: 13, label: '己酉鸡年' },
  { year: 2030, month: 2, day: 3, label: '庚戌狗年' },
  { year: 2031, month: 1, day: 23, label: '辛亥猪年' },
  { year: 2032, month: 2, day: 11, label: '壬子鼠年' },
  { year: 2033, month: 1, day: 31, label: '癸丑牛年' },
  { year: 2034, month: 2, day: 19, label: '甲寅虎年' },
  { year: 2035, month: 2, day: 8, label: '乙卯兔年' },
  { year: 2036, month: 1, day: 28, label: '丙辰龙年' },
];

const METEOR_SHOWERS = {
  1: '象限仪座流星雨',
  4: '天琴座流星雨',
  5: '宝瓶座 η 流星雨',
  8: '英仙座流星雨',
  10: '猎户座流星雨',
  11: '狮子座流星雨',
  12: '双子座流星雨',
};

export function getSpringFestival(now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (const item of SPRING_FESTIVALS) {
    const start = new Date(item.year, item.month - 1, item.day);
    const end = new Date(start.getTime() + 15 * DAY);
    if (today >= start && today <= end) return { ...item, active: true, start };
    if (start > today) return { ...item, active: false, start };
  }
  const last = SPRING_FESTIVALS[SPRING_FESTIVALS.length - 1];
  return { ...last, active: false, start: new Date(last.year, last.month - 1, last.day) };
}

export function getNewYearTarget(now = new Date()) {
  const year = now.getFullYear();
  // 元旦后的前七天仍保留「新年快乐」状态，之后重新倒计时到下一年。
  const settleEnd = new Date(year, 0, 8);
  if (now < settleEnd) {
    return { year, target: new Date(year, 0, 1), celebrating: true };
  }
  return { year: year + 1, target: new Date(year + 1, 0, 1), celebrating: false };
}

function pad2(value) {
  return String(value).padStart(2, '0');
}

function countdownText(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return days > 0
    ? `${days} 天 ${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
    : `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

/** 主视觉下方的动态氛围提示（新年倒计时、春节年俗、流星雨名称等）。 */
export function formatAtmosphereChip(atmosphereId, now = new Date()) {
  if (atmosphereId === 'newyear') {
    const info = getNewYearTarget(now);
    if (info.celebrating) return `${info.year} · 新年快乐 · 万象更新`;
    return `距 ${info.year} 新年 ${countdownText(info.target.getTime() - now.getTime())}`;
  }

  if (atmosphereId === 'spring') {
    const info = getSpringFestival(now);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.round((info.start.getTime() - today.getTime()) / DAY);
    if (info.active) return `${info.year} ${info.label} · 新春大吉`;
    if (days > 0 && days <= 30) return `距 ${info.year} 春节 ${days} 天 · ${info.label}`;
    return `${info.year} ${info.label} · 新春纳福`;
  }

  if (atmosphereId === 'meteor') {
    const month = now.getMonth() + 1;
    const name = METEOR_SHOWERS[month];
    return name ? `${month} 月 · ${name}许愿夜` : '流星划过 · 闭眼许愿';
  }

  if (atmosphereId === 'birthday') return '许个愿吧 · 今天的主角是你';
  if (atmosphereId === 'delivery') return '新车落地 · 一路平安';
  if (atmosphereId === 'anniversary') return '岁岁年年 · 爱意如初';
  if (atmosphereId === 'proposal') return '以爱之名 · 共赴余生';

  const solarTerm = SOLAR_TERMS.find((term) => term.id === atmosphereId);
  if (solarTerm) return `${solarTerm.name} · ${solarTerm.chip}`;

  const festival = FESTIVALS.find((item) => item.id === atmosphereId);
  if (festival) return `${festival.name} · ${festival.chip}`;

  const christmas = new Date(now.getFullYear(), 11, 25);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((christmas.getTime() - today.getTime()) / DAY);
  if (days > 0 && days <= 14) return `距圣诞 ${days} 天 · 星河许愿季`;
  if (days === 0) return 'Merry Christmas · 星河许愿季';
  return '冬夜星河 · 愿你被温柔环绕';
}

export const ATMOSPHERES = {
  christmas: {
    id: 'christmas',
    index: '01',
    name: '圣诞',
    fullName: '圣诞氛围',
    en: 'CHRISTMAS',
    themeId: 'pineAurora',
    fx: 'auroraDust',
    snow: 1,
    greeting: 'Merry Christmas',
    subtitle: '',
    showSubtitle: false,
    centerpiece: 'tree',
    eyebrow: '01 / CHRISTMAS · 圣诞星河',
    fireworkText: '圣诞快乐',
    shareName: '圣诞',
    tabHint: '飘雪 · 圣诞树',
    blessing: {
      to: '',
      lines: [
        '圣诞快乐！',
        '但愿这个冬天，爱与好运同在，',
        '在无法预料的未来里，',
        '我们平安就好。',
        '祝眉目舒展，顺问冬安。',
      ],
    },
    fxColors: ['#f6d48a', '#7de5bd', '#ffffff', '#ffb6c9'],
    logoAccent: '#f6d48a',
  },
  newyear: {
    id: 'newyear',
    index: '02',
    name: '新年',
    fullName: '新年烟花',
    en: 'NEW YEAR',
    themeId: 'newYearNocturne',
    fx: 'fireworks',
    snow: 0,
    greeting: 'Happy New Year',
    subtitle: 'To: 新的一年 · 万象更新',
    showSubtitle: true,
    centerpiece: 'year',
    eyebrow: '02 / NEW YEAR · 新年烟花',
    fireworkText: '新年快乐',
    shareName: '新年',
    tabHint: '烟花 · 倒计时',
    blessing: {
      to: 'TO: 新的一年',
      lines: [
        '愿新岁胜旧年，',
        '所求皆如愿，所行化坦途。',
        '跨过今夜的烟火，',
        '我们一起奔赴下一场山海。',
      ],
    },
    fxColors: ['#ffd27d', '#72d9ff', '#ff91b4', '#c6a4ff', '#9ff4d1'],
    logoAccent: '#ffd27d',
  },
  spring: {
    id: 'spring',
    index: '03',
    name: '春节',
    fullName: '春节纳福',
    en: 'SPRING FESTIVAL',
    themeId: 'crimsonSpring',
    fx: 'lanterns',
    snow: 0,
    greeting: '新春快乐',
    subtitle: 'To: 亲爱的你 · 新春大吉',
    showSubtitle: true,
    centerpiece: 'fu',
    shootingStars: false,
    eyebrow: '03 / SPRING FESTIVAL · 新春纳福',
    greetingFont: 'cn',
    fireworkText: '新春大吉',
    shareName: '新春',
    tabHint: '灯笼 · 福满门',
    blessing: {
      to: 'TO: 新的一年',
      lines: [
        '新春纳福，万事顺意。',
        '愿家人闲坐，灯火可亲，',
        '岁岁常欢愉，年年皆胜意。',
        '前路皆坦途，所愿皆所得。',
      ],
    },
    fxColors: ['#ffd16a', '#ff5b45', '#ffb14a', '#ffe6b0'],
    logoAccent: '#ffd16a',
  },
  meteor: {
    id: 'meteor',
    index: '04',
    name: '流星雨',
    fullName: '流星许愿夜',
    en: 'METEOR SHOWER',
    themeId: 'meteorNocturne',
    fx: 'meteors',
    snow: 0,
    greeting: 'Wish Upon a Star',
    subtitle: 'To: 仰望星空的你 · 心愿成真',
    showSubtitle: true,
    centerpiece: 'moon',
    eyebrow: '04 / METEOR SHOWER · 流星许愿夜',
    fireworkText: '心愿成真',
    shareName: '流星',
    tabHint: '流星 · 许愿夜',
    blessing: {
      to: 'TO: 仰望星空的你',
      lines: [
        '当流星划过夜空，',
        '把心愿交给星河。',
        '愿你眼里有光，心中有梦，',
        '所念皆星河，所愿皆成真。',
      ],
    },
    fxColors: ['#a9c8ff', '#e5ecff', '#b79bff', '#ffe4ac', '#8fe8ff'],
    logoAccent: '#a9c8ff',
  },
  birthday: {
    id: 'birthday',
    index: '05',
    name: '生日',
    fullName: '生日派对',
    en: 'BIRTHDAY',
    themeId: 'birthdayBloom',
    fx: 'confetti',
    snow: 0,
    greeting: 'Happy Birthday',
    subtitle: 'To: 亲爱的你 · 新的一岁，闪闪发光',
    showSubtitle: true,
    centerpiece: 'cake',
    shootingStars: false,
    eyebrow: '05 / BIRTHDAY · 生日派对',
    fireworkText: '生日快乐',
    shareName: '生日',
    tabHint: '彩带 · 气球 · 许愿',
    titleFactor: 0.94,
    blessing: {
      to: 'TO: 今天的主角',
      lines: [
        '生日快乐！',
        '愿你新的一岁，',
        '眼里有光，心中有爱，',
        '所有美好都如期而至。',
      ],
    },
    fxColors: ['#ffd27d', '#ff9ec4', '#9be7ff', '#b9a1ff', '#ffe6a7'],
    logoAccent: '#ffd27d',
  },
  delivery: {
    id: 'delivery',
    index: '06',
    name: '提车',
    fullName: '提车大吉',
    en: 'NEW CAR DAY',
    themeId: 'deliveryDawn',
    fx: 'partyRibbons',
    snow: 0,
    greeting: 'New Car Day',
    subtitle: '我的第一台爱车 · 提车大吉',
    showSubtitle: true,
    centerpiece: 'logo',
    shootingStars: false,
    eyebrow: '06 / NEW CAR DAY · 提车大吉',
    fireworkText: '提车大吉',
    shareName: '提车',
    tabHint: '车标 · 新车落地',
    greetingFont: 'modern',
    titleFactor: 0.92,
    blessing: {
      to: 'TO: 新车主',
      lines: [
        '恭喜提车！',
        '愿新车载着好运与热爱，',
        '穿过每一段风雨，',
        '奔赴每一场山海。',
      ],
    },
    fxColors: ['#ffbd6b', '#8fe8ff', '#ffffff', '#ff7e6a', '#d7e6ff'],
    logoAccent: '#ffbd6b',
  },
  anniversary: {
    id: 'anniversary',
    index: '07',
    name: '纪念日',
    fullName: '纪念日',
    en: 'ANNIVERSARY',
    themeId: 'anniversaryRose',
    fx: 'hearts',
    snow: 0,
    greeting: 'Happy Anniversary',
    subtitle: '我们的故事 · 爱意如初',
    showSubtitle: true,
    centerpiece: 'heart',
    eyebrow: '07 / ANNIVERSARY · 岁岁年年',
    fireworkText: '纪念日快乐',
    shareName: '纪念日',
    tabHint: '玫瑰 · 心动如初',
    titleFactor: 0.82,
    blessing: {
      to: 'TO: 亲爱的你',
      lines: [
        '纪念日快乐！',
        '谢谢你陪我走过平凡日常，',
        '愿往后的每一个春夏秋冬，',
        '都有你在身旁。',
      ],
    },
    fxColors: ['#ffc6b0', '#ff8fa3', '#ffe0c2', '#ffd6e8', '#fff1e6'],
    logoAccent: '#ffc6b0',
  },
  proposal: {
    id: 'proposal',
    index: '08',
    name: '求婚',
    fullName: '求婚 / 表白',
    en: 'PROPOSAL',
    themeId: 'proposalVelvet',
    fx: 'petals',
    snow: 0,
    greeting: 'Marry Me',
    subtitle: 'To: 亲爱的你 · 往后余生，请多指教',
    showSubtitle: true,
    centerpiece: 'infinity',
    eyebrow: '08 / PROPOSAL · 求婚表白',
    fireworkText: '我愿意',
    shareName: '求婚',
    tabHint: '无限 · 以爱之名',
    titleFactor: 0.98,
    blessing: {
      to: 'TO: 最爱的你',
      lines: [
        '遇见你，是我最好的运气。',
        '我想把往后的每一个日出日落，',
        '都写成我们的故事。',
        '你愿意吗？',
      ],
    },
    fxColors: ['#ffd7b0', '#ff8fb6', '#ffffff', '#c9b6ff', '#ffb4c8'],
    logoAccent: '#ffd7b0',
  },
};

const SOLAR_SEASON_BLESSINGS = {
  spring: ['春回大地，万物向新。', '愿你心有暖阳，', '所行皆坦途，所遇皆温柔。', '四时有序，岁岁安然。'],
  summer: ['夏日悠长，万物繁盛。', '愿你清凉自在，', '心有热望，步履从容。', '四时有序，岁岁安然。'],
  autumn: ['秋光清浅，万物有成。', '愿你收获满满，', '眉目舒展，顺问秋安。', '四时有序，岁岁安然。'],
  winter: ['冬藏万物，静待春来。', '愿你温暖常伴，', '灯火可亲，所念皆安。', '四时有序，岁岁安然。'],
};

const SOLAR_TERM_ATMOSPHERES = Object.fromEntries(
  SOLAR_TERMS.map((term) => {
    const season = SOLAR_SEASONS.find((item) => item.id === term.season) || SOLAR_SEASONS[0];
    const lines = SOLAR_SEASON_BLESSINGS[term.season] || SOLAR_SEASON_BLESSINGS.spring;
    return [
      term.id,
      {
        id: term.id,
        name: term.name,
        fullName: `节气 · ${term.name}`,
        en: 'SOLAR TERM',
        themeId: `solar_${term.id}`,
        fx: 'seasonal',
        snow: 0,
        greeting: term.greeting,
        subtitle: `To: 四时与你 · ${term.chip}`,
        showSubtitle: true,
        centerpiece: 'solarTerm',
        solarTerm: term.name,
        season: term.season,
        solar: true,
        eyebrow: `24 SOLAR TERMS · ${term.name}`,
        fireworkText: term.name,
        shareName: term.name,
        tabHint: term.chip,
        chip: term.chip,
        greetingFont: 'cn',
        titleFactor: 0.93,
        shootingStars: false,
        blessing: {
          to: 'TO: 四时与你',
          lines: [...lines],
        },
        fxColors: [...season.colors],
        logoAccent: term.accent,
      },
    ];
  })
);

Object.assign(ATMOSPHERES, SOLAR_TERM_ATMOSPHERES);

const FESTIVAL_GREETING_FONTS = {
  valentine: 'romantic',
  qixi: 'romantic',
  lantern: 'cn',
  midautumn: 'festive',
  duanwu: 'cn',
  children: 'playful',
  national: 'modern',
  chongyang: 'cn',
  mothers: 'romantic',
  fathers: 'classic',
  teachers: 'classic',
  halloween: 'serif',
};

const FESTIVAL_ATMOSPHERES = Object.fromEntries(
  FESTIVALS.map((festival) => [
    festival.id,
    {
      id: festival.id,
      name: festival.name,
      fullName: `节日 · ${festival.name}`,
      en: 'FESTIVAL',
      themeId: `festival_${festival.id}`,
      fx: festival.fx,
      snow: 0,
      greeting: festival.greeting,
      subtitle: festival.subtitle,
      showSubtitle: true,
      centerpiece: festival.centerpiece,
      festivalName: festival.name,
      festivalMark: festival.mark || '✦',
      festival: true,
      season: festival.fx === 'seasonal' ? festival.season : undefined,
      eyebrow: `FESTIVAL · ${festival.name}`,
      fireworkText: festival.name,
      shareName: festival.name,
      tabHint: festival.chip,
      chip: festival.chip,
      greetingFont: FESTIVAL_GREETING_FONTS[festival.id] || 'cn',
      titleFactor: 0.94,
      shootingStars: false,
      blessing: {
        to: 'TO: 此刻的你',
        lines: ['愿这一刻的欢喜，', '被星河好好收藏。', '朝朝暮暮，岁岁年年，', '心中有爱，眼里有光。'],
      },
      fxColors: [...festival.colors],
      logoAccent: festival.accent,
      musicKey: festival.musicKey,
    },
  ])
);

Object.assign(ATMOSPHERES, FESTIVAL_ATMOSPHERES);

// 主场景各自使用不同的标题字体；节气与节日由各自配置指定。
const MAIN_GREETING_FONTS = {
  christmas: 'script',
  newyear: 'festive',
  spring: 'cn',
  meteor: 'serif',
  birthday: 'playful',
  delivery: 'modern',
  anniversary: 'romantic',
  proposal: 'script',
};
for (const [id, font] of Object.entries(MAIN_GREETING_FONTS)) {
  if (ATMOSPHERES[id]) ATMOSPHERES[id].greetingFont = font;
}

// 默认全部不显示第二行文案；用户仍可在「Aa 文案」中按场景手动开启。
for (const atmosphere of Object.values(ATMOSPHERES)) atmosphere.showSubtitle = false;

const THEME_TO_ATMOSPHERE = {
  pineAurora: 'christmas',
  classicEmerald: 'christmas',
  pinkGold: 'christmas',
  newYearNocturne: 'newyear',
  auroraIce: 'newyear',
  crimsonSpring: 'spring',
  meteorNocturne: 'meteor',
  violetNebula: 'meteor',
  birthdayBloom: 'birthday',
  deliveryDawn: 'delivery',
  anniversaryRose: 'anniversary',
  proposalVelvet: 'proposal',
  ...Object.fromEntries(SOLAR_TERMS.map((term) => [`solar_${term.id}`, term.id])),
  ...Object.fromEntries(FESTIVALS.map((festival) => [`festival_${festival.id}`, festival.id])),
};

export function getAtmosphere(id) {
  return ATMOSPHERES[id] || ATMOSPHERES.christmas;
}

export function atmosphereForTheme(themeId) {
  return THEME_TO_ATMOSPHERE[themeId] || 'christmas';
}
