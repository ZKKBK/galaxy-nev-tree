import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ATMOSPHERES,
  ATMOSPHERE_ORDER,
  formatAtmosphereChip,
  getAtmosphere,
  getNewYearTarget,
  getSpringFestival,
} from '../src/config/atmospheres.js';
import { BRANDS, BRAND_NONE, BRAND_ORDER, brandMarkSvg, getBrand } from '../src/config/brands.js';
import { THEMES } from '../src/config/themes.js';
import { ATMOSPHERE_TRACKS, CHRISTMAS_TRACKS } from '../src/config/tracks.js';
import { classifyDisplay } from '../src/layout/displayProfile.js';
import { BRAND_MARK_REFERENCE_AREA, fitBrandMark } from '../src/config/brandMetrics.js';

test('nine scenes cover distinct themes, effects, greetings and centerpieces', () => {
  assert.deepEqual(ATMOSPHERE_ORDER, [
    'christmas',
    'newyear',
    'spring',
    'meteor',
    'birthday',
    'delivery',
    'anniversary',
    'halloween',
    'proposal',
  ]);
  const themeIds = new Set();
  const greetings = new Set();
  const effects = new Set();
  const centerpieces = new Set();

  for (const id of ATMOSPHERE_ORDER) {
    const atmosphere = ATMOSPHERES[id];
    assert.equal(atmosphere.id, id);
    assert.ok(THEMES[atmosphere.themeId], `${id} theme should exist`);
    assert.ok(atmosphere.name && atmosphere.fullName && atmosphere.en);
    assert.ok(atmosphere.greeting);
    assert.ok(atmosphere.centerpiece, `${id} should define a centerpiece`);
    assert.equal('subtitle' in atmosphere, false, `${id} no longer has a subtitle`);
    assert.equal('showSubtitle' in atmosphere, false, `${id} no longer has a subtitle toggle`);
    assert.ok(atmosphere.fxColors.length >= 4);
    themeIds.add(atmosphere.themeId);
    greetings.add(atmosphere.greeting);
    effects.add(atmosphere.fx);
    centerpieces.add(atmosphere.centerpiece);
  }

  assert.equal(themeIds.size, 9);
  assert.equal(greetings.size, 9);
  assert.equal(centerpieces.size, 9, 'every scene should have its own centerpiece');
  for (const effect of ['auroraDust', 'fireworks', 'lanterns', 'meteors', 'confetti', 'partyRibbons', 'hearts', 'halloween', 'romantic']) {
    assert.ok(effects.has(effect), `missing effect ${effect}`);
  }
  assert.equal(ATMOSPHERES.christmas.centerpiece, 'tree');
  assert.equal(ATMOSPHERES.spring.centerpiece, 'fu2d');
  assert.equal(ATMOSPHERES.spring.hideGalaxy, true);
  assert.equal(ATMOSPHERES.delivery.fx, 'partyRibbons');
  assert.equal(ATMOSPHERES.newyear.centerpiece, 'year');
  assert.equal(ATMOSPHERES.newyear.name, '新年');
  assert.equal(ATMOSPHERES.newyear.fullName, '新年烟花');
  assert.equal(ATMOSPHERES.meteor.centerpiece, 'moon');
  assert.equal(ATMOSPHERES.birthday.centerpiece, 'cake3d');
  assert.equal(ATMOSPHERES.delivery.centerpiece, 'delivery');
  assert.equal(ATMOSPHERES.anniversary.centerpiece, 'heart');
  assert.equal(ATMOSPHERES.halloween.centerpiece, 'pumpkin');
  assert.equal(ATMOSPHERES.halloween.fx, 'halloween');
  assert.equal(ATMOSPHERES.proposal.centerpiece, 'none');
  assert.equal(ATMOSPHERES.proposal.fx, 'romantic');
  assert.equal(ATMOSPHERES.proposal.hideGalaxy, true);
  assert.equal(ATMOSPHERES.delivery.hideGalaxy, true);
  for (const id of ['spring', 'delivery', 'birthday', 'proposal', 'halloween']) {
    assert.equal(ATMOSPHERES[id].shootingStars, false, `${id} should not use shooting stars`);
  }
  assert.equal(ATMOSPHERES.christmas.snow, 1);
  assert.equal(ATMOSPHERES.newyear.snow, 0);
  assert.equal(ATMOSPHERES.birthday.snow, 0);
  assert.equal(getAtmosphere('unknown').id, 'christmas');
  assert.equal(getAtmosphere('birthday').greeting, 'Happy Birthday');
  assert.equal(getAtmosphere('delivery').greeting, 'New Car Day');
  assert.equal(getAtmosphere('anniversary').greeting, 'Happy Anniversary');
  assert.equal(getAtmosphere('proposal').greeting, 'Marry Me');
  assert.ok(getAtmosphere('proposal').titleFactor > 0);
});

test('new year countdown targets the upcoming year and celebrates during the first week of January', () => {
  const before = new Date(2026, 11, 21, 12, 0, 0);
  const info = getNewYearTarget(before);
  assert.equal(info.year, 2027);
  assert.equal(info.celebrating, false);
  assert.equal(formatAtmosphereChip('newyear', before), '距 2027 新年 10 天 12:00:00');

  const after = new Date(2027, 0, 2, 8, 30, 0);
  const celebrate = getNewYearTarget(after);
  assert.equal(celebrate.celebrating, true);
  assert.equal(formatAtmosphereChip('newyear', after), '2027 · 新年快乐 · 万象更新');

  const later = new Date(2027, 2, 1, 9, 0, 0);
  assert.equal(getNewYearTarget(later).year, 2028);
});

test('spring festival and meteor shower chips follow the calendar', () => {
  const winter = new Date(2026, 11, 21, 12, 0, 0);
  const spring = getSpringFestival(winter);
  assert.equal(spring.year, 2027);
  assert.equal(spring.label, '丁未羊年');
  assert.equal(spring.active, false);
  assert.match(formatAtmosphereChip('spring', winter), /2027 丁未羊年 · 新春纳福/);

  const during = new Date(2027, 1, 8, 12, 0, 0);
  assert.equal(getSpringFestival(during).active, true);
  assert.equal(formatAtmosphereChip('spring', during), '2027 丁未羊年 · 新春大吉');

  assert.equal(
    formatAtmosphereChip('meteor', new Date(2026, 11, 14, 22, 0, 0)),
    '12 月 · 双子座流星雨许愿夜'
  );
  assert.equal(formatAtmosphereChip('christmas', new Date(2026, 11, 21, 12, 0, 0)), '距圣诞 4 天 · 星河许愿季');
  assert.equal(formatAtmosphereChip('birthday', winter), '许个愿吧 · 今天的主角是你');
  assert.equal(formatAtmosphereChip('delivery', winter), '新车落地 · 一路平安');
  assert.equal(formatAtmosphereChip('anniversary', winter), '岁岁年年 · 爱意如初');
  assert.equal(formatAtmosphereChip('proposal', winter), '以爱之名 · 共赴余生');
});

test('brand switcher ships nineteen NEV brands plus the default no-logo option', () => {
  assert.deepEqual(BRAND_ORDER, [
    'zeekr', 'nio', 'xpeng', 'liAuto', 'xiaomi',
    'byd', 'aito', 'leapmotor', 'deepal', 'avatr', 'voyah', 'geely',
    'galaxy', 'lynkco', 'hima', 'onvo', 'firefly', 'im', 'tesla',
  ]);
  assert.equal(BRAND_NONE.id, 'none');
  assert.equal(getBrand(undefined).id, 'none');
  const names = BRAND_ORDER.map((id) => BRANDS[id].name);
  assert.deepEqual(names, ['极氪', '蔚来', '小鹏', '理想', '小米', '比亚迪', '问界', '零跑', '深蓝', '阿维塔', '岚图', '吉利', '银河', '领克', '鸿蒙智行', '乐道', '萤火虫', '智己', '特斯拉']);
  for (const id of ['byd', 'aito', 'leapmotor', 'deepal', 'avatr', 'voyah', 'geely', 'galaxy', 'lynkco', 'hima', 'onvo', 'firefly', 'im']) {
    assert.ok(BRANDS[id], `missing new brand ${id}`);
    assert.ok(BRANDS[id].accent.startsWith('#'));
  }

  for (const id of BRAND_ORDER) {
    const brand = BRANDS[id];
    assert.ok(brand.nameEn);
    assert.ok(brand.mark.paths.length >= 1);
    assert.equal(brand.mark.viewBox.length, 4);
    const svg = brandMarkSvg(brand);
    assert.match(svg, /^<svg/);
    assert.match(svg, /<path/);
    assert.ok(!svg.includes('undefined'));
  }
  assert.match(brandMarkSvg('liAuto'), /fill-rule="evenodd"/);
  assert.match(brandMarkSvg('none'), /circle/);
  // 深蓝只保留图形徽标，不再带英文文字路径。
  assert.equal(BRANDS.deepal.mark.paths.length, 1);
  assert.ok(BRANDS.deepal.mark.viewBox[2] < 25);
  // 阿维塔同样只保留图形徽标，不再带英文文字路径。
  assert.equal(BRANDS.avatr.mark.paths.length, 1);
  assert.ok(BRANDS.avatr.mark.viewBox[2] < 40);
});

test('brand marks use NIO x 0.85 visual-area sizing with width and height caps', () => {
  const nio = fitBrandMark(BRANDS.nio.mark.viewBox);
  assert.ok(Math.abs(nio.height - 357) < 0.5, `NIO height should be 357, got ${nio.height}`);
  assert.ok(Math.abs(nio.width * nio.height - BRAND_MARK_REFERENCE_AREA) < 1, 'NIO defines the reference area');

  const lynk = fitBrandMark(BRANDS.lynkco.mark.viewBox);
  assert.equal(lynk.width, 760, 'wide wordmark reaches the width cap');
  assert.ok(lynk.height > 90, 'wide wordmark stays optically larger than max-dimension-only sizing');
  const xpeng = fitBrandMark(BRANDS.xpeng.mark.viewBox);
  assert.ok(Math.abs(xpeng.width * xpeng.height - BRAND_MARK_REFERENCE_AREA) < 1, 'ordinary wide marks keep equal visual area');
  for (const id of BRAND_ORDER) {
    const fit = fitBrandMark(BRANDS[id].mark.viewBox);
    assert.ok(fit.width <= 760 && fit.height <= 380, `${id} stays inside its display bounds`);
  }
});

test('car head-unit touch screens get desktop rendering while phones stay in mobile mode', () => {
  assert.deepEqual(classifyDisplay({ width: 1920, height: 720, coarsePointer: true }), { mobile: false, carDisplay: true });
  assert.deepEqual(classifyDisplay({ width: 1280, height: 720, coarsePointer: true }), { mobile: false, carDisplay: true });
  assert.deepEqual(classifyDisplay({ width: 1024, height: 600, coarsePointer: true }), { mobile: false, carDisplay: true });
  assert.deepEqual(classifyDisplay({ width: 2560, height: 720, coarsePointer: true }), { mobile: false, carDisplay: true });
  assert.deepEqual(classifyDisplay({ width: 844, height: 390, coarsePointer: true }), { mobile: true, carDisplay: false });
  assert.deepEqual(classifyDisplay({ width: 390, height: 844, coarsePointer: true }), { mobile: true, carDisplay: false });
  assert.deepEqual(classifyDisplay({ width: 1024, height: 768, coarsePointer: true }), { mobile: false, carDisplay: false });
  assert.deepEqual(classifyDisplay({ width: 1440, height: 900, coarsePointer: false }), { mobile: false, carDisplay: false });
});

test('every atmosphere has its own aligned, switchable soundtrack and Christmas keeps the original three', () => {
  assert.equal(CHRISTMAS_TRACKS.length, 3);
  assert.equal(ATMOSPHERE_TRACKS.christmas, CHRISTMAS_TRACKS);
  assert.deepEqual(Object.keys(ATMOSPHERE_TRACKS), [
    'christmas',
    'newyear',
    'spring',
    'meteor',
    'birthday',
    'delivery',
    'anniversary',
    'halloween',
    'proposal',
  ]);

  for (const id of ATMOSPHERE_ORDER) {
    const tracks = ATMOSPHERE_TRACKS[id];
    assert.ok(tracks.length >= 1);
    if (id !== 'christmas') assert.ok(tracks.length >= 2, `${id} should have at least two tracks`);
    for (const track of tracks) {
      assert.ok(track.tempoMs >= 200);
      assert.equal(track.melody.length % 8, 0);
      const bars = track.melody.length / 8;
      assert.equal(track.chords.length, bars);
      assert.equal(track.bass.length, bars);
    }
  }
});
