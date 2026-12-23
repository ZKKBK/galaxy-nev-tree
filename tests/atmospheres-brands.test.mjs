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
import { sanitizeManifest } from '../supabase/functions/tree-share/validation.mjs';
import { classifyDisplay } from '../src/layout/displayProfile.js';

test('eight scenes cover distinct themes, effects, greetings, subtitles and blessing content', () => {
  assert.deepEqual(ATMOSPHERE_ORDER, [
    'christmas',
    'newyear',
    'spring',
    'meteor',
    'birthday',
    'delivery',
    'anniversary',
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
    assert.equal(typeof atmosphere.subtitle, 'string');
    assert.equal(atmosphere.showSubtitle, false, `${id} should hide the second line by default`);
    if (id === 'christmas') {
      assert.equal(atmosphere.subtitle, '', 'Christmas should not default to any TO: line');
      assert.equal(atmosphere.blessing.to, '');
    } else {
      assert.ok(atmosphere.subtitle, `${id} should have a default second line`);
      assert.ok(atmosphere.blessing.to, `${id} should keep its opening letter heading`);
    }
    assert.ok(atmosphere.blessing.lines.length >= 3);
    assert.ok(atmosphere.fireworkText);
    assert.ok(atmosphere.fxColors.length >= 4);
    themeIds.add(atmosphere.themeId);
    greetings.add(atmosphere.greeting);
    effects.add(atmosphere.fx);
    centerpieces.add(atmosphere.centerpiece);
  }

  assert.equal(themeIds.size, 8);
  assert.equal(greetings.size, 8);
  assert.equal(centerpieces.size, 8, 'every scene should have its own 3D centerpiece');
  for (const effect of ['fireworks', 'lanterns', 'meteors', 'confetti', 'partyRibbons', 'hearts', 'petals']) {
    assert.ok(effects.has(effect), `missing effect ${effect}`);
  }
  assert.equal(ATMOSPHERES.christmas.centerpiece, 'tree');
  assert.equal(ATMOSPHERES.spring.centerpiece, 'none');
  assert.equal(ATMOSPHERES.delivery.fx, 'partyRibbons');
  assert.equal(ATMOSPHERES.newyear.centerpiece, 'year');
  assert.equal(ATMOSPHERES.meteor.centerpiece, 'moon');
  assert.equal(ATMOSPHERES.birthday.centerpiece, 'cake');
  assert.equal(ATMOSPHERES.delivery.centerpiece, 'logo');
  assert.equal(ATMOSPHERES.spring.shootingStars, false);
  assert.equal(ATMOSPHERES.delivery.shootingStars, false);
  assert.equal(ATMOSPHERES.birthday.shootingStars, false);
  assert.equal(ATMOSPHERES.anniversary.centerpiece, 'heartBalloons');
  assert.equal(ATMOSPHERES.proposal.centerpiece, 'ring');
  assert.equal(ATMOSPHERES.proposal.noGalaxy, true);
  assert.equal(ATMOSPHERES.newyear.greetingFont, 'hello');
  assert.equal(ATMOSPHERES.meteor.hideGreeting, true);
  assert.equal(ATMOSPHERES.delivery.hideGreeting, true);
  assert.equal(ATMOSPHERES.proposal.fx, 'petals');
  assert.equal(ATMOSPHERES.christmas.snow, 1);
  assert.equal(ATMOSPHERES.newyear.snow, 0);
  assert.equal(ATMOSPHERES.birthday.snow, 0);
  assert.equal(getAtmosphere('unknown').id, 'christmas');
  assert.equal(getAtmosphere('birthday').greeting, 'Happy Birthday');
  assert.equal(getAtmosphere('delivery').greeting, 'New Car Day');
  assert.equal(getAtmosphere('anniversary').greeting, 'Happy Anniversary');
  assert.equal(getAtmosphere('proposal').greeting, 'Marry Me');
  assert.match(getAtmosphere('proposal').subtitle, /rest of our lives/i);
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
  assert.match(formatAtmosphereChip('spring', winter), /2027 丁未羊年 · 新春大吉/);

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

test('brand switcher ships mainstream domestic NEV and global brands plus the default no-logo option', () => {
  assert.deepEqual(BRAND_ORDER.slice(0, 19), [
    'zeekr', 'nio', 'xpeng', 'liAuto', 'xiaomi',
    'byd', 'aito', 'leapmotor', 'deepal', 'avatr', 'voyah', 'geely',
    'galaxy', 'lynkco', 'onvo', 'firefly', 'fangchengbao', 'hima', 'tesla',
  ]);
  assert.ok(BRAND_ORDER.length >= 40, 'brand switcher should include added mainstream brands');
  assert.equal(BRAND_NONE.id, 'none');
  assert.equal(getBrand(undefined).id, 'none');
  const names = BRAND_ORDER.map((id) => BRANDS[id].name);
  for (const name of ['极氪', '蔚来', '小鹏', '理想', '小米', '比亚迪', '问界', '领克', '乐道', '萤火虫', '小米澎程', '智己', '欧拉', '创维', '宝马', '奥迪', '保时捷', '法拉利', '劳斯莱斯']) {
    assert.ok(names.includes(name), `missing brand name ${name}`);
  }
  assert.equal(BRANDS.liAuto.markScale, 0.5);
  assert.equal(BRANDS.galaxy.markScale, 0.5);
  assert.equal(BRANDS.geely.markScale, 0.5);
  assert.equal(BRANDS.onvo.markScale, 0.5);
  assert.equal(BRANDS.fangchengbao.markScale, 0.75);
  for (const id of ['byd', 'aito', 'leapmotor', 'deepal', 'avatr', 'voyah', 'geely', 'galaxy', 'lynkco', 'onvo', 'firefly', 'fangchengbao', 'hima']) {
    assert.ok(BRANDS[id], `missing new brand ${id}`);
    assert.ok(BRANDS[id].accent.startsWith('#'));
  }
  assert.equal(BRANDS.deepal.mark.paths.length, 1, '深蓝只保留图形徽标，不带文字');
  assert.equal(BRANDS.avatr.mark.paths.length, 1, '阿维塔只保留图形徽标，不带文字');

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

test('shared manifests carry new scenes, custom subtitle and fixed pixel title size within bounds', () => {
  const shareId = '12345678-1234-4123-8123-123456789abc';
  const manifest = sanitizeManifest({
    photos: [],
    files: [],
    greeting: 'Marry Me',
    blessing: { to: '', lines: [] },
    themeId: 'proposalVelvet',
    atmosphereId: 'proposal',
    brandId: 'zeekr',
    subtitle: '  To: 小美 · 极氪 001  ',
    showSubtitle: true,
    titleSize: 120,
  }, shareId);
  assert.equal(manifest.themeId, 'proposalVelvet');
  assert.equal(manifest.atmosphereId, 'proposal');
  assert.equal(manifest.brandId, 'zeekr');
  assert.equal(manifest.subtitle, 'To: 小美 · 极氪 001');
  assert.equal(manifest.showSubtitle, true);
  assert.equal(manifest.titleSize, 120);

  const clamped = sanitizeManifest({
    photos: [],
    files: [],
    greeting: 'New Car Day',
    themeId: 'deliveryDawn',
    atmosphereId: 'delivery',
    brandId: 'tesla',
    subtitle: '我的第一台爱车',
    titleSize: 999,
  }, shareId);
  assert.equal(clamped.titleSize, 160);
  assert.equal(clamped.atmosphereId, 'delivery');
  assert.equal(clamped.brandId, 'tesla');

  const stripped = sanitizeManifest({
    photos: [],
    files: [],
    themeId: 'unknownTheme',
    atmosphereId: 'unknownScene',
    brandId: 'unknownBrand',
    titleSize: 5,
  }, shareId);
  assert.equal(stripped.themeId, 'pinkGold');
  assert.equal(stripped.atmosphereId, undefined);
  assert.equal(stripped.brandId, undefined);
  assert.equal(stripped.titleSize, 28);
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
