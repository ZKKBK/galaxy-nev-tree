/**
 * 二十四节气场景配置。
 * 每个节气拥有独立的主题色、主标题、副标题、祝福与四季粒子的中心光影；
 * 3D 主造型由 SceneSculpture 的「节气印章」统一生成，文字取节气名称。
 */

export const SOLAR_SEASONS = [
  { id: 'spring', name: '春', label: '春 · 立春 — 谷雨', title: '春', colors: ['#ffe1e9', '#bde9c4', '#fff1d2', '#f7b6ca'] },
  { id: 'summer', name: '夏', label: '夏 · 立夏 — 大暑', title: '夏', colors: ['#9ff0d0', '#b7e6ff', '#ffe17a', '#ffb98a'] },
  { id: 'autumn', name: '秋', label: '秋 · 立秋 — 霜降', title: '秋', colors: ['#ffd08a', '#ffb26b', '#ffe2b8', '#ff9c7a'] },
  { id: 'winter', name: '冬', label: '冬 · 立冬 — 大寒', title: '冬', colors: ['#d6f0ff', '#b8d8ff', '#eef7ff', '#c7c9ff'] },
];

export const SOLAR_TERMS = [
  { id: 'lichun', name: '立春', season: 'spring', greeting: '东风解冻', subtitle: '东风解冻，万物复苏', chip: '万物起始', baseTheme: 'classicEmerald', accent: '#d8f5a5' },
  { id: 'yushui', name: '雨水', season: 'spring', greeting: '好雨知时', subtitle: '好雨知时节，润物细无声', chip: '春雨润物', baseTheme: 'pinkGold', accent: '#bfe9d0' },
  { id: 'jingzhe', name: '惊蛰', season: 'spring', greeting: '蛰虫始振', subtitle: '春雷乍动，万物生长', chip: '春雷乍动', baseTheme: 'classicEmerald', accent: '#ffd6e2' },
  { id: 'chunfen', name: '春分', season: 'spring', greeting: '昼夜平分', subtitle: '昼夜平分，草长莺飞', chip: '草长莺飞', baseTheme: 'pinkGold', accent: '#f7e7b0' },
  { id: 'qingming', name: '清明', season: 'spring', greeting: '慎终追远', subtitle: '气清景明，慎终追远', chip: '气清景明', baseTheme: 'classicEmerald', accent: '#c6e8a1' },
  { id: 'guyu', name: '谷雨', season: 'spring', greeting: '雨生百谷', subtitle: '雨生百谷，春和景明', chip: '春和景明', baseTheme: 'pinkGold', accent: '#f2f0c8' },
  { id: 'lixia', name: '立夏', season: 'summer', greeting: '绿荫初长', subtitle: '绿荫初长，万物繁茂', chip: '万物繁茂', baseTheme: 'pineAurora', accent: '#9ff0cf' },
  { id: 'xiaoman', name: '小满', season: 'summer', greeting: '小满胜全', subtitle: '小满胜万全，麦穗初齐', chip: '麦穗初齐', baseTheme: 'newYearNocturne', accent: '#b7e6ff' },
  { id: 'mangzhong', name: '芒种', season: 'summer', greeting: '时雨芒种', subtitle: '时雨及芒种，耕耘有获', chip: '耕耘有获', baseTheme: 'pineAurora', accent: '#ffe17a' },
  { id: 'xiazhi', name: '夏至', season: 'summer', greeting: '日长之至', subtitle: '日长之至，盛夏光年', chip: '盛夏光年', baseTheme: 'auroraIce', accent: '#ffb98a' },
  { id: 'xiaoshu', name: '小暑', season: 'summer', greeting: '温风忽至', subtitle: '倏忽温风至，荷风送香', chip: '荷风送香', baseTheme: 'pineAurora', accent: '#9fe4ff' },
  { id: 'dashu', name: '大暑', season: 'summer', greeting: '赤日几时', subtitle: '赤日几时过，炎夏清心', chip: '炎夏清心', baseTheme: 'auroraIce', accent: '#ffe9a8' },
  { id: 'liqiu', name: '立秋', season: 'autumn', greeting: '一叶知秋', subtitle: '一叶知秋，凉风初起', chip: '凉风初起', baseTheme: 'deliveryDawn', accent: '#ffd08a' },
  { id: 'chushu', name: '处暑', season: 'autumn', greeting: '暑气渐止', subtitle: '暑气至此而止，天高云淡', chip: '天高云淡', baseTheme: 'newYearNocturne', accent: '#ffb26b' },
  { id: 'bailu', name: '白露', season: 'autumn', greeting: '蒹葭苍苍', subtitle: '蒹葭苍苍，白露为霜', chip: '露白为霜', baseTheme: 'deliveryDawn', accent: '#ffe2b8' },
  { id: 'qiufen', name: '秋分', season: 'autumn', greeting: '昼夜平分', subtitle: '昼夜平分，桂子飘香', chip: '桂子飘香', baseTheme: 'newYearNocturne', accent: '#ff9c7a' },
  { id: 'hanlu', name: '寒露', season: 'autumn', greeting: '寒露惊秋', subtitle: '寒露惊秋晚，秋意渐浓', chip: '秋意渐浓', baseTheme: 'deliveryDawn', accent: '#f4d69b' },
  { id: 'shuangjiang', name: '霜降', season: 'autumn', greeting: '霜叶红于', subtitle: '霜叶红于二月花，层林尽染', chip: '层林尽染', baseTheme: 'newYearNocturne', accent: '#e8c184' },
  { id: 'lidong', name: '立冬', season: 'winter', greeting: '水始成冰', subtitle: '水始冰，万物收藏', chip: '万物收藏', baseTheme: 'auroraIce', accent: '#d6f0ff' },
  { id: 'xiaoxue', name: '小雪', season: 'winter', greeting: '晚来欲雪', subtitle: '晚来天欲雪，初雪轻落', chip: '初雪轻落', baseTheme: 'meteorNocturne', accent: '#b8d8ff' },
  { id: 'daxue', name: '大雪', season: 'winter', greeting: '千里冰封', subtitle: '千里冰封，瑞雪丰年', chip: '瑞雪丰年', baseTheme: 'auroraIce', accent: '#eef7ff' },
  { id: 'dongzhi', name: '冬至', season: 'winter', greeting: '冬至如年', subtitle: '冬至大如年，岁暮团圆', chip: '岁暮团圆', baseTheme: 'meteorNocturne', accent: '#c7c9ff' },
  { id: 'xiaohan', name: '小寒', season: 'winter', greeting: '小寒料峭', subtitle: '小寒料峭，岁寒三友', chip: '岁寒三友', baseTheme: 'auroraIce', accent: '#a9d8ff' },
  { id: 'dahan', name: '大寒', season: 'winter', greeting: '岁寒将尽', subtitle: '寒气之逆极，静候春归', chip: '静候春归', baseTheme: 'meteorNocturne', accent: '#e6f6ff' },
];

export const SOLAR_TERM_ORDER = SOLAR_TERMS.map((term) => term.id);

export const SOLAR_TERMS_BY_SEASON = SOLAR_SEASONS.map((season) => ({
  ...season,
  terms: SOLAR_TERMS.filter((term) => term.season === season.id),
}));

export function getSolarTerm(id) {
  return SOLAR_TERMS.find((term) => term.id === id) || null;
}

export function getSolarSeason(id) {
  return SOLAR_SEASONS.find((season) => season.id === id) || null;
}
