/**
 * 额外节日场景：情人节、七夕、元宵、中秋、端午、儿童节、国庆、重阳、母亲节、父亲节、教师节、万圣节。
 * 与主场景、24 节气共用渲染框架；在「节日与二十四节气」面板中切换。
 */

export const FESTIVALS = [
  {
    id: 'valentine', name: '情人节', greeting: '情人节快乐', subtitle: 'To: 最爱的你 · 心动如初',
    chip: '2月14日 · 心动时刻', baseTheme: 'proposalVelvet', accent: '#ff9bc2',
    centerpiece: 'festivalSeal', mark: '♥', fx: 'petals', musicKey: 'proposal',
    colors: ['#ffd7e6', '#ff8fb6', '#fff1f5', '#ffc2d9'],
  },
  {
    id: 'qixi', name: '七夕节', greeting: '金风玉露', subtitle: 'To: 心上人 · 鹊桥相会',
    chip: '七夕 · 星河为证', baseTheme: 'proposalVelvet', accent: '#ffb7d9',
    centerpiece: 'festivalSeal', mark: '✦', fx: 'petals', musicKey: 'proposal',
    colors: ['#ffe4ef', '#ff9cc4', '#e9dcff', '#fff3f8'],
  },
  {
    id: 'lantern', name: '元宵节', greeting: '灯火万家', subtitle: 'To: 团圆 · 花好月圆',
    chip: '正月十五 · 灯火团圆', baseTheme: 'crimsonSpring', accent: '#ffcf7a',
    centerpiece: 'festivalSeal', mark: '◉', fx: 'lanterns', musicKey: 'spring',
    colors: ['#ffd16a', '#ff5b45', '#ffb14a', '#ffe6b0'],
  },
  {
    id: 'midautumn', name: '中秋节', greeting: '花好月圆', subtitle: 'To: 团圆 · 千里共婵娟',
    chip: '八月十五 · 花好月圆', baseTheme: 'newYearNocturne', accent: '#ffd98a',
    centerpiece: 'fullMoon', mark: '月', fx: 'auroraDust', musicKey: 'anniversary',
    colors: ['#ffe2a0', '#9fd8ff', '#fff6df', '#c7b8ff'],
  },
  {
    id: 'duanwu', name: '端午节', greeting: '端午安康', subtitle: 'To: 岁岁安康 · 粽香情长',
    chip: '五月初五 · 端午安康', baseTheme: 'classicEmerald', accent: '#b8e6b0',
    centerpiece: 'festivalSeal', mark: '◈', fx: 'auroraDust', musicKey: 'spring',
    colors: ['#c8f2a0', '#ffe08a', '#f4ffe6', '#8fe0b6'],
  },
  {
    id: 'children', name: '儿童节', greeting: '六一快乐', subtitle: 'To: 童心未泯 · 快乐万岁',
    chip: '6月1日 · 童心未泯', baseTheme: 'birthdayBloom', accent: '#9fe7ff',
    centerpiece: 'festivalSeal', mark: '★', fx: 'confetti', musicKey: 'birthday',
    colors: ['#ffd27d', '#ff9ec4', '#9be7ff', '#b9a1ff'],
  },
  {
    id: 'national', name: '国庆节', greeting: '盛世华诞', subtitle: 'To: 山河锦绣 · 国泰民安',
    chip: '10月1日 · 国泰民安', baseTheme: 'crimsonSpring', accent: '#ffd27d',
    centerpiece: 'festivalSeal', mark: '★', fx: 'fireworks', musicKey: 'newyear',
    colors: ['#ffd16a', '#ff5b45', '#ffb14a', '#ffe6b0'],
  },
  {
    id: 'chongyang', name: '重阳节', greeting: '九九重阳', subtitle: 'To: 久久安康 · 敬老情长',
    chip: '九月初九 · 久久安康', baseTheme: 'deliveryDawn', accent: '#ffcf8a',
    centerpiece: 'festivalSeal', mark: '❀', fx: 'seasonal', season: 'autumn', musicKey: 'anniversary',
    colors: ['#ffd08a', '#ffb26b', '#ffe2b8', '#ff9c7a'],
  },
  {
    id: 'mothers', name: '母亲节', greeting: '感恩母亲', subtitle: 'To: 妈妈 · 岁岁安康',
    chip: '五月 · 感恩有你', baseTheme: 'pinkGold', accent: '#ffc2d9',
    centerpiece: 'festivalSeal', mark: '♥', fx: 'hearts', musicKey: 'anniversary',
    colors: ['#ffd7e6', '#ff8fb6', '#fff1f5', '#ffc2d9'],
  },
  {
    id: 'fathers', name: '父亲节', greeting: '感恩父亲', subtitle: 'To: 爸爸 · 平安顺遂',
    chip: '六月 · 父爱如山', baseTheme: 'deliveryDawn', accent: '#a9c8ff',
    centerpiece: 'festivalSeal', mark: '♥', fx: 'hearts', musicKey: 'anniversary',
    colors: ['#a9c8ff', '#ffd9a0', '#ffffff', '#b8e6ff'],
  },
  {
    id: 'teachers', name: '教师节', greeting: '师恩难忘', subtitle: 'To: 老师 · 桃李芬芳',
    chip: '9月10日 · 桃李芬芳', baseTheme: 'classicEmerald', accent: '#ffe2a0',
    centerpiece: 'festivalSeal', mark: '✦', fx: 'auroraDust', musicKey: 'anniversary',
    colors: ['#ffe2a0', '#c8f2a0', '#fff8e3', '#9fd8ff'],
  },
  {
    id: 'halloween', name: '万圣节', greeting: '万圣狂欢', subtitle: 'To: 不给糖就捣蛋',
    chip: '10月31日 · 今夜狂欢', baseTheme: 'violetNebula', accent: '#ffb066',
    centerpiece: 'festivalSeal', mark: '☾', fx: 'auroraDust', musicKey: 'meteor',
    colors: ['#ffb066', '#b79bff', '#ffe4ac', '#8fe8ff'],
  },
];

export const FESTIVAL_ORDER = FESTIVALS.map((festival) => festival.id);
