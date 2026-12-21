import {
  ATMOSPHERES,
  ATMOSPHERE_ORDER,
  formatAtmosphereChip,
  getAtmosphere,
  getNewYearTarget,
} from '../config/atmospheres.js';
import { BRANDS, BRAND_ORDER, brandMarkSvg, getBrand } from '../config/brands.js';
import { CHRISTMAS_THEME_ORDER, THEMES } from '../config/themes.js';
import {
  getFullscreenElement,
  isFullscreenSupported,
  enterFullscreen,
  exitFullscreen,
} from './MobileLandscape.js';

const ATMOSPHERE_STORAGE_KEY = 'galaxy_tree_atmosphere';
const BRAND_STORAGE_KEY = 'galaxy_tree_brand';
const CHRISTMAS_THEME_STORAGE_KEY = 'galaxy_tree_christmas_theme';
const DELIVERY_CENTER_STORAGE_KEY = 'galaxy_tree_delivery_center';
const GREETING_STORAGE_KEY = 'galaxy_tree_greeting';
const TITLE_SIZE_STORAGE_KEY = 'galaxy_tree_title_size';
const TITLE_VISIBLE_STORAGE_KEY = 'galaxy_tree_title_visible';
const BIRTHDAY_AGE_STORAGE_KEY = 'galaxy_tree_birthday_age';
const NEWYEAR_TARGET_STORAGE_KEY = 'galaxy_tree_newyear_target';
const TITLE_SIZE_MIN = 28;
const TITLE_SIZE_MAX = 160;
const DELIVERY_CENTERS = [
  { id: 'logo', label: '品牌 LOGO' },
  { id: '新车落地', label: '新车落地' },
  { id: '顺顺利利', label: '顺顺利利' },
  { id: '喜提新车', label: '喜提新车' },
];
const clampNumber = (value, min, max) => Math.max(min, Math.min(max, value));

const ATMOSPHERE_ICONS = {
  christmas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l3.8 5.4h-2.2l3.6 5.1h-2.4l4.1 5.6H5.1l4.1-5.6H6.8l3.6-5.1H8.2L12 3z"/><path d="M12 19.1v2.4"/></svg>',
  newyear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/></svg>',
  spring: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.4v2.2M8.5 4.6h7"/><rect x="8" y="5.9" width="8" height="9.5" rx="4"/><path d="M12 6v9.4M9.4 8.9h5.2M9.4 12.4h5.2M9.2 15.4h5.6M10 17.7v1.2M12 17.7v2.6M14 17.7v1.2"/></svg>',
  meteor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3L10.5 13.5"/><path d="M21 3l-2.2 6.8-4.6-4.6L21 3z"/><path d="M5.6 6.2l2.8 2.8M3.4 11.2l2 2M14 19.2l2 2"/><circle cx="8.6" cy="15.4" r="1.5"/></svg>',
  birthday: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 20h15M6.5 20v-5.5h11V20M8 14.5V10m4 4.5V10m4 4.5V10M8 9.2c0-.9.8-1.3.8-2.2C8.8 6.3 8 5.8 8 5.8s-.8.5-.8 1.2c0 .9.8 1.3.8 2.2zm4 0c0-.9.8-1.3.8-2.2 0-.7-.8-1.2-.8-1.2s-.8.5-.8 1.2c0 .9.8 1.3.8 2.2zm4 0c0-.9.8-1.3.8-2.2 0-.7-.8-1.2-.8-1.2s-.8.5-.8 1.2c0 .9.8 1.3.8 2.2z"/></svg>',
  delivery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 15.5l1.6-4.6A2 2 0 0 1 7 9.5h10a2 2 0 0 1 1.9 1.4l1.6 4.6v3.2h-2.3M5.8 18.7H3.5v-3.2h17v3.2h-2.3"/><circle cx="7.2" cy="18.7" r="1.8"/><circle cx="16.8" cy="18.7" r="1.8"/><path d="M5 15.5h14"/></svg>',
  anniversary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.3-7-9.6A3.8 3.8 0 0 1 12 7.9a3.8 3.8 0 0 1 7 2.5C19 15.7 12 20 12 20z"/><path d="M8.5 13.2h2l1-2 1.5 3.4 1-1.4h1.5"/></svg>',
  halloween: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5.4c.8-1.8 2.3-2.4 3.4-2.2-.5 1.5-1.5 2.4-3 2.6"/><path d="M5.4 12.1c0-3.2 2.8-5.2 6.6-5.2s6.6 2 6.6 5.2c0 3.8-2.7 6.8-6.6 6.8s-6.6-3-6.6-6.8z"/><path d="M8 11.4l1.8 1.6-1.7 1.3M16 11.4l-1.8 1.6 1.7 1.3M8.3 16.2c1.1-.7 2.2-.9 3.7-.9s2.6.2 3.7.9"/></svg>',
  proposal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7.1 8.6c-2.3 0-4.2 1.5-4.2 3.4s1.9 3.4 4.2 3.4c2.6 0 4-2.1 4.9-3.4.9 1.3 2.3 3.4 4.9 3.4 2.3 0 4.2-1.5 4.2-3.4s-1.9-3.4-4.2-3.4c-2.6 0-4 2.1-4.9 3.4-.9-1.3-2.3-3.4-4.9-3.4z"/><path d="M18.6 4.2l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5.5-1.4z"/></svg>',
};

const rgbTriplet = (hex) => {
  const value = String(hex || '#f6d48a').replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value.padEnd(6, '0').slice(0, 6);
  const n = Number.parseInt(full, 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
};

export class Controls {
  constructor({ experience, sound = null, fx = null }) {
    this.experience = experience;
    this.sound = sound;
    this.fx = fx;
    this.atmosphereId = this._loadAtmosphere();
    this.brandId = this._loadBrand();
    this.deliveryMode = this._loadDeliveryMode();
    this.textHidden = false;
    this.settingsOpen = false;
    this.chipTimer = 0;
    this.fullscreenExitTimer = 0;
    this.toolbarHidden = false;

    this.greetingEl = document.getElementById('greeting');
    this.heroCopy = document.querySelector('.hero-copy');
    this.topQuick = document.querySelector('.top-quick');
    this.btnCopyEdit = document.getElementById('btn-copy-edit');
    this.btnCopyEditSettings = document.getElementById('btn-copy-edit-settings');
    this.atmosphereChip = document.getElementById('atmosphere-chip');
    this.atmosphereGroup = document.getElementById('atmosphere-group');
    this.brandGroup = document.getElementById('brand-group');
    this.brandPrev = document.getElementById('brand-prev');
    this.brandNext = document.getElementById('brand-next');
    this.btnSettings = document.getElementById('btn-settings');
    this.btnSettingsClose = document.getElementById('btn-settings-close');
    this.settingsPanel = document.getElementById('settings-panel');
    this.settingsBackdrop = document.getElementById('settings-backdrop');
    this.btnFullscreenExit = document.getElementById('btn-fullscreen-exit');
    this.btnHideText = document.getElementById('btn-hide-text');

    this.btnRotate = document.getElementById('btn-rotate');
    this.rotateLabel = document.getElementById('rotate-label');
    this.btnReplay = document.getElementById('btn-replay');
    this.btnMode = document.getElementById('btn-mode');
    this.modeLabel = document.getElementById('mode-label');
    this.selectQuality = document.getElementById('select-quality');
    this.btnReset = document.getElementById('btn-reset');
    this.btnFull = document.getElementById('btn-full');
    this.btnToolbarHide = document.getElementById('btn-toolbar-hide');
    this.btnToolbarShow = document.getElementById('btn-toolbar-show');
    this.btnSound = document.getElementById('btn-sound');
    this.btnMusicNext = document.getElementById('btn-music-next');
    this.trackDisplay = document.getElementById('track-display');
    this.statusEl = document.getElementById('status');
    this.hintEl = document.getElementById('hint');

    this.deliverySection = document.getElementById('delivery-center-section');
    this.deliveryOptions = document.getElementById('delivery-center-options');
    this.christmasSection = document.getElementById('christmas-palette-section');
    this.christmasOptions = document.getElementById('christmas-palette-options');
    this.birthdaySection = document.getElementById('birthday-section');
    this.inputBirthdayAge = document.getElementById('input-birthday-age');
    this.newyearSection = document.getElementById('newyear-section');
    this.inputNewYearTarget = document.getElementById('input-newyear-target');

    this.copyModal = document.getElementById('copy-modal');
    this.copyModalScene = document.getElementById('copy-modal-scene');
    this.btnCopyClose = document.getElementById('btn-copy-close');
    this.inputHeroTitleVisible = document.getElementById('input-hero-title-visible');
    this.inputHeroTitle = document.getElementById('input-hero-title');
    this.inputHeroSize = document.getElementById('input-hero-size');
    this.copySizeValue = document.getElementById('copy-size-value');
    this.btnCopySave = document.getElementById('btn-copy-save');
    this.btnCopyReset = document.getElementById('btn-copy-reset');
    this.btnCopyCancel = document.getElementById('btn-copy-cancel');

    this.atmosphereButtons = new Map();
    this.brandButtons = new Map();
    this.deliveryButtons = new Map();
    this.paletteButtons = new Map();
    this.editingGreeting = false;

    this.savedGreeting = this._loadGreeting(this.atmosphereId) || this._defaultGreeting();
    this.titleSize = this._loadTitleSize(this.atmosphereId);
    this.titleVisible = this._loadTitleVisible(this.atmosphereId);
    this.birthdayAge = this._loadBirthdayAge();
    this.newYearTargetMs = this._loadNewYearTargetMs();

    this.experience.setNewYearTargetMs(this.newYearTargetMs);
    this.experience.setDeliveryMode(this.deliveryMode);
    this.experience.setAtmosphere(this.atmosphereId, {
      immediate: true,
      themeId: this._themeForAtmosphere(this.atmosphereId),
    });
    this.experience.setBrand(this.brandId);
    this.experience.setBirthdayAge(this.birthdayAge);
    this.sound?.setAtmosphere?.(this.atmosphereId);
    this.fx?.setAtmosphere?.(this.atmosphereId, this._atmosphere().fxColors);

    this._initGreeting();
    this._initAtmosphereTabs();
    this._initBrandTiles();
    this._initDeliveryOptions();
    this._initPaletteOptions();
    if (this.inputBirthdayAge) this.inputBirthdayAge.value = String(this.birthdayAge);
    this._initHintText();
    this._initDeckMetrics();
    this._bindEvents();
    this.setSettingsOpen(false);

    this.applyAtmosphereUI();
    this.syncBrandUI();
    this.syncRotateUI();
    this.syncModeUI();
    this.syncFullscreenUI();
    this.syncSoundUI();
    this.sound?.setOnChange?.(() => this.syncSoundUI());
    this._syncTextHiddenUI();
    this._startChipTicker();
  }

  _atmosphere() {
    return getAtmosphere(this.atmosphereId || 'christmas');
  }

  _defaultGreeting() {
    return this._atmosphere().greeting || 'Merry Christmas';
  }

  _greetingKey(atmosphereId = this.atmosphereId) {
    return `${GREETING_STORAGE_KEY}:${atmosphereId || 'christmas'}`;
  }

  _titleSizeKey(atmosphereId = this.atmosphereId) {
    return `${TITLE_SIZE_STORAGE_KEY}:${atmosphereId || 'christmas'}`;
  }

  _titleVisibleKey(atmosphereId = this.atmosphereId) {
    return `${TITLE_VISIBLE_STORAGE_KEY}:${atmosphereId || 'christmas'}`;
  }

  _loadAtmosphere() {
    try {
      const saved = localStorage.getItem(ATMOSPHERE_STORAGE_KEY);
      if (ATMOSPHERES[saved]) return saved;
    } catch {}
    return 'christmas';
  }

  _loadBrand() {
    try {
      const saved = localStorage.getItem(BRAND_STORAGE_KEY);
      if (BRANDS[saved]) return saved;
    } catch {}
    return 'none';
  }

  _loadDeliveryMode() {
    try {
      const saved = localStorage.getItem(DELIVERY_CENTER_STORAGE_KEY);
      if (DELIVERY_CENTERS.some((item) => item.id === saved)) return saved;
    } catch {}
    return 'logo';
  }

  _themeForAtmosphere(atmosphereId = this.atmosphereId) {
    const atmosphere = getAtmosphere(atmosphereId);
    if (atmosphere.id === 'christmas') {
      try {
        const saved = localStorage.getItem(CHRISTMAS_THEME_STORAGE_KEY);
        if (CHRISTMAS_THEME_ORDER.includes(saved)) return saved;
      } catch {}
    }
    return atmosphere.themeId;
  }

  _loadGreeting(atmosphereId = this.atmosphereId) {
    const id = atmosphereId || 'christmas';
    try {
      const scoped = localStorage.getItem(this._greetingKey(id));
      if (scoped && scoped.trim()) return scoped.trim();
      if (id === 'christmas') {
        const legacy = localStorage.getItem(GREETING_STORAGE_KEY);
        if (legacy && legacy.trim()) return legacy.trim();
      }
    } catch {}
    return getAtmosphere(id).greeting || 'Merry Christmas';
  }

  _loadBirthdayAge() {
    try {
      const saved = Number.parseInt(localStorage.getItem(BIRTHDAY_AGE_STORAGE_KEY), 10);
      if (Number.isFinite(saved) && saved >= 1 && saved <= 120) return saved;
    } catch {}
    return 18;
  }

  _loadNewYearTargetMs() {
    try {
      const saved = localStorage.getItem(NEWYEAR_TARGET_STORAGE_KEY);
      if (saved) {
        const ms = new Date(saved).getTime();
        if (Number.isFinite(ms)) return ms;
      }
    } catch {}
    return getNewYearTarget(new Date()).target.getTime();
  }

  _toLocalDateTimeValue(ms) {
    const d = new Date(ms);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  _syncNewYearInput() {
    if (!this.inputNewYearTarget) return;
    if (document.activeElement === this.inputNewYearTarget) return;
    this.inputNewYearTarget.value = this._toLocalDateTimeValue(this.newYearTargetMs);
  }

  _loadTitleSize(atmosphereId = this.atmosphereId) {
    const id = atmosphereId || 'christmas';
    try {
      const saved = Number.parseFloat(localStorage.getItem(this._titleSizeKey(id)));
      if (Number.isFinite(saved)) return clampNumber(saved, TITLE_SIZE_MIN, TITLE_SIZE_MAX);
    } catch {}
    return this._defaultTitleSize(id);
  }

  _loadTitleVisible(atmosphereId = this.atmosphereId) {
    const id = atmosphereId || 'christmas';
    try {
      return localStorage.getItem(this._titleVisibleKey(id)) !== '0';
    } catch {
      return true;
    }
  }

  _syncCopySizeLabel() {
    if (!this.copySizeValue || !this.inputHeroSize) return;
    this.copySizeValue.textContent = `${Math.round(Number(this.inputHeroSize.value) || this._defaultTitleSize())}px`;
  }

  _fillCopyDefaults() {
    const defaults = this._atmosphere();
    if (this.inputHeroTitleVisible) this.inputHeroTitleVisible.checked = true;
    if (this.inputHeroTitle) this.inputHeroTitle.value = defaults.greeting || '';
    if (this.inputHeroSize) this.inputHeroSize.value = String(Math.round(this._defaultTitleSize()));
    this._syncCopySizeLabel();
  }

  openCopyModal() {
    if (!this.copyModal) return;
    this.setSettingsOpen(false);
    if (this.editingGreeting) this._finishEditGreeting(true);
    if (this.copyModalScene) this.copyModalScene.textContent = this._atmosphere().fullName;
    if (this.inputHeroTitleVisible) this.inputHeroTitleVisible.checked = this.titleVisible !== false;
    if (this.inputHeroTitle) this.inputHeroTitle.value = this.savedGreeting || '';
    if (this.inputHeroSize) {
      this.inputHeroSize.value = String(Math.round(clampNumber(
        Number.isFinite(this.titleSize) ? this.titleSize : this._defaultTitleSize(),
        TITLE_SIZE_MIN,
        TITLE_SIZE_MAX
      )));
    }
    this._syncCopySizeLabel();
    this.copyModal.classList.remove('hidden');
    this.inputHeroTitle?.focus();
    this.inputHeroTitle?.select?.();
  }

  closeCopyModal() {
    this.copyModal?.classList.add('hidden');
  }

  _saveCopy() {
    if (!this.copyModal) return;
    const title = (this.inputHeroTitle?.value || '').trim() || this._defaultGreeting();
    const titleVisible = this.inputHeroTitleVisible ? Boolean(this.inputHeroTitleVisible.checked) : true;
    const rawSize = Number.parseFloat(this.inputHeroSize?.value);
    const size = Math.round(clampNumber(
      Number.isFinite(rawSize) ? rawSize : this._defaultTitleSize(),
      TITLE_SIZE_MIN,
      TITLE_SIZE_MAX
    ));
    this.savedGreeting = title;
    this.titleSize = size;
    this.titleVisible = titleVisible;
    try {
      localStorage.setItem(this._greetingKey(), title);
      localStorage.setItem(this._titleSizeKey(), String(size));
      localStorage.setItem(this._titleVisibleKey(), titleVisible ? '1' : '0');
      if (this.atmosphereId === 'christmas') localStorage.setItem(GREETING_STORAGE_KEY, title);
    } catch {}
    this._applyHeroCopy();
    this.closeCopyModal();
    this._showToast('主标题已更新 · 点击标题也可以直接修改');
  }

  _defaultTitleSize(atmosphereId = this.atmosphereId) {
    const width = window.innerWidth || 1440;
    const height = window.innerHeight || 900;
    const atmosphere = getAtmosphere(atmosphereId || 'christmas');
    const factor = atmosphere.titleFactor || 1;
    if (width <= 860) {
      const short = height <= 720;
      let base;
      if (atmosphere.id === 'spring') base = short ? clampNumber(width * 0.108, 36, 54) : clampNumber(width * 0.128, 42, 64);
      else if (atmosphere.id === 'meteor') base = short ? clampNumber(width * 0.094, 31, 46) : clampNumber(width * 0.106, 35, 52);
      else base = short ? clampNumber(width * 0.102, 34, 50) : clampNumber(width * 0.114, 38, 58);
      return base * factor;
    }
    let base;
    if (atmosphere.id === 'spring') base = clampNumber(width * 0.067, 58, 112);
    else if (atmosphere.id === 'meteor') base = clampNumber(width * 0.0535, 48, 92);
    else base = clampNumber(width * 0.058, 52, 98);
    return base * factor;
  }

  _applyTitleSize() {
    if (!this.greetingEl) return;
    const size = Number.isFinite(this.titleSize) ? this.titleSize : this._defaultTitleSize();
    this.greetingEl.style.fontSize = `${Math.round(clampNumber(size, TITLE_SIZE_MIN, TITLE_SIZE_MAX))}px`;
  }

  _applyHeroCopy() {
    if (this.greetingEl) this.greetingEl.textContent = this.savedGreeting;
    this._applyTitleSize();
    this._applyTitleVisibility();
  }

  _applyTitleVisibility() {
    if (!this.greetingEl) return;
    const visible = this.titleVisible !== false;
    this.greetingEl.classList.toggle('greeting-hidden', !visible);
    this.greetingEl.setAttribute('aria-hidden', String(!visible));
    this.greetingEl.inert = !visible || this.experience.mode !== 'TREE';
  }

  _initGreeting() {
    this._applyHeroCopy();
  }

  _initAtmosphereTabs() {
    this.atmosphereGroup.innerHTML = '';
    for (const id of ATMOSPHERE_ORDER) {
      const atmosphere = ATMOSPHERES[id];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'atmo-btn';
      btn.dataset.atmosphereId = id;
      btn.setAttribute('role', 'tab');
      btn.title = `${atmosphere.fullName} · ${atmosphere.tabHint}`;
      btn.setAttribute('aria-label', `切换到${atmosphere.fullName}`);
      btn.innerHTML =
        `<span class="atmo-icon" aria-hidden="true">${ATMOSPHERE_ICONS[id] || ''}</span>` +
        `<span class="atmo-text"><strong>${atmosphere.name}</strong><small>${atmosphere.en.split(' ')[0]}</small></span>`;
      btn.addEventListener('click', () => this.switchAtmosphere(id));
      this.atmosphereGroup.appendChild(btn);
      this.atmosphereButtons.set(id, btn);
    }
  }

  _initBrandTiles() {
    this.brandGroup.innerHTML = '';
    for (const id of ['none', ...BRAND_ORDER]) {
      const brand = id === 'none' ? { ...BRANDS.none, id: 'none', name: '无车标', nameEn: 'NO EMBLEM', mark: null } : getBrand(id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'brand-tile';
      if (id === 'none') btn.classList.add('is-none');
      btn.dataset.brandId = id;
      btn.title = id === 'none' ? '隐藏车标，保留场景原始顶部' : `${brand.name} · ${brand.nameEn}`;
      btn.setAttribute('aria-label', id === 'none' ? '不显示品牌车标' : `切换${brand.name}车标`);
      btn.setAttribute('aria-pressed', String(id === this.brandId));
      btn.innerHTML = `${brandMarkSvg(brand, 'brand-mark')}<span class="brand-name">${id === 'none' ? '无车标' : brand.name}</span>`;
      btn.addEventListener('click', () => this.switchBrand(id));
      this.brandGroup.appendChild(btn);
      this.brandButtons.set(id, btn);
    }
    this.brandPrev?.addEventListener('click', () => this._scrollBrand(-1));
    this.brandNext?.addEventListener('click', () => this._scrollBrand(1));
    this.brandGroup.addEventListener('scroll', () => this._updateBrandArrows(), { passive: true });
    this.brandGroup.addEventListener('wheel', (event) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      this.brandGroup.scrollLeft += event.deltaY;
      event.preventDefault();
    }, { passive: false });
    window.addEventListener('resize', () => {
      this._updateBrandArrows();
      this._revealActiveBrand(false);
    });
    requestAnimationFrame(() => {
      this._updateBrandArrows();
      this._revealActiveBrand(false);
    });
  }

  _initDeliveryOptions() {
    if (!this.deliveryOptions) return;
    this.deliveryOptions.innerHTML = '';
    for (const option of DELIVERY_CENTERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-chip';
      btn.dataset.deliveryCenter = option.id;
      btn.textContent = option.label;
      btn.addEventListener('click', () => this._switchDeliveryMode(option.id));
      this.deliveryOptions.appendChild(btn);
      this.deliveryButtons.set(option.id, btn);
    }
  }

  _initPaletteOptions() {
    if (!this.christmasOptions) return;
    this.christmasOptions.innerHTML = '';
    for (const themeId of CHRISTMAS_THEME_ORDER) {
      const theme = THEMES[themeId];
      if (!theme) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'palette-option';
      btn.dataset.themeId = themeId;
      btn.title = `切换圣诞配色：${theme.name}`;
      btn.setAttribute('aria-label', `圣诞配色：${theme.name}`);
      const swatch = document.createElement('span');
      swatch.className = 'palette-swatch';
      swatch.style.background = theme.swatch;
      swatch.setAttribute('aria-hidden', 'true');
      const name = document.createElement('span');
      name.className = 'palette-name';
      name.textContent = theme.name;
      btn.append(swatch, name);
      btn.addEventListener('click', () => this._switchChristmasTheme(themeId));
      this.christmasOptions.appendChild(btn);
      this.paletteButtons.set(themeId, btn);
    }
  }

  _scrollBrand(direction) {
    if (!this.brandGroup) return;
    const amount = Math.max(180, Math.round(this.brandGroup.clientWidth * 0.62));
    this.brandGroup.scrollBy({ left: amount * direction, behavior: 'smooth' });
  }

  _updateBrandArrows() {
    if (!this.brandGroup || !this.brandPrev || !this.brandNext) return;
    const max = Math.max(0, this.brandGroup.scrollWidth - this.brandGroup.clientWidth);
    this.brandPrev.disabled = this.brandGroup.scrollLeft <= 2;
    this.brandNext.disabled = this.brandGroup.scrollLeft >= max - 2;
  }

  _revealActiveBrand(smooth = true) {
    if (!this.brandGroup) return;
    if (!smooth && this._revealedBrandId === this.brandId) return;
    const active = this.brandButtons.get(this.brandId);
    if (!active) return;
    this._revealedBrandId = this.brandId;
    const target = active.offsetLeft - (this.brandGroup.clientWidth - active.offsetWidth) / 2;
    this.brandGroup.scrollTo({ left: Math.max(0, target), behavior: smooth ? 'smooth' : 'auto' });
  }

  _initDeckMetrics() {
    this.deckEl = document.querySelector('.control-deck');
    if (!this.deckEl) return;
    this._syncDeckHeight = () => {
      const height = this.deckEl?.offsetHeight || 0;
      if (height > 0) document.documentElement.style.setProperty('--deck-h', `${height}px`);
    };
    this._syncDeckHeight();
    if (typeof ResizeObserver === 'function') {
      this._deckResizeObserver = new ResizeObserver(() => this._syncDeckHeight());
      this._deckResizeObserver.observe(this.deckEl);
    }
    window.addEventListener('resize', this._syncDeckHeight);
  }

  _initHintText() {
    this._hintTipTimer = 0;
    this._autoplayHintActive = false;
    this._updateHintText = () => {
      if (!this.hintEl || this.hintEl.classList.contains('is-toast')) return;
      const compact = this.experience.mobile || window.innerWidth <= 820;
      if (this.experience.carDisplay) this.hintEl.textContent = '单指旋转 · 双指缩放 · 点击撒星光 · 底部切换场景与车标';
      else if (compact) this.hintEl.textContent = '单指旋转 · 双指缩放 · 点击撒星光';
      else this.hintEl.textContent = '拖拽旋转 · 滚轮缩放 · 点击撒星光 · 底部切换场景与车标';
    };
    this._updateHintText();
    window.addEventListener('resize', this._updateHintText);
  }

  _showToast(message, durationMs = 2600) {
    if (!this.hintEl || !message) return;
    clearTimeout(this._hintTipTimer);
    this._autoplayHintActive = false;
    this.hintEl.textContent = message;
    this.hintEl.classList.add('is-toast');
    this._hintTipTimer = setTimeout(() => {
      this._autoplayHintActive = false;
      this.hintEl.classList.remove('is-toast');
      this._updateHintText?.();
    }, durationMs);
  }

  showAutoplayHint() {
    if (!this.sound?.isPendingUnlock) return;
    if (this.hintEl?.classList.contains('is-toast')) return;
    this._showToast('音乐已默认开启 · 点击任意处开始播放', 4200);
    this._autoplayHintActive = true;
  }

  _showFullscreenFallbackTip() {
    const ua = navigator?.userAgent || '';
    const message = /MicroMessenger/i.test(ua)
      ? '微信内不支持网页全屏，请点右上角「···」用浏览器打开'
      : /iPhone|iPod/i.test(ua)
        ? 'iPhone 浏览器不支持按钮全屏，可「添加到主屏幕」或隐藏界面控件'
        : '当前浏览器不支持网页全屏';
    this._showToast(message, 4500);
  }

  _updateAtmosphereChip() {
    if (!this.atmosphereChip) return;
    if (this.atmosphereId === 'newyear' && Number.isFinite(this.newYearTargetMs)) {
      const target = new Date(this.newYearTargetMs);
      const diff = this.newYearTargetMs - Date.now();
      if (diff <= 0) {
        this.atmosphereChip.textContent = `${target.getFullYear()} · 新年快乐 · 万象更新`;
      } else {
        const total = Math.floor(diff / 1000);
        const days = Math.floor(total / 86400);
        const pad = (n) => String(n).padStart(2, '0');
        const clock = `${pad(Math.floor((total % 86400) / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
        this.atmosphereChip.textContent = days > 0
          ? `距 ${target.getFullYear()} 新年 ${days} 天 ${clock}`
          : `距 ${target.getFullYear()} 新年 ${clock}`;
      }
      return;
    }
    this.atmosphereChip.textContent = formatAtmosphereChip(this.atmosphereId || 'christmas');
  }

  _startChipTicker() {
    this._updateAtmosphereChip();
    window.clearInterval(this.chipTimer);
    this.chipTimer = window.setInterval(() => {
      if (!document.hidden) this._updateAtmosphereChip();
    }, 1000);
  }

  _syncSceneSections() {
    if (this.deliverySection) this.deliverySection.classList.toggle('hidden', this.atmosphereId !== 'delivery');
    if (this.christmasSection) this.christmasSection.classList.toggle('hidden', this.atmosphereId !== 'christmas');
    if (this.birthdaySection) this.birthdaySection.classList.toggle('hidden', this.atmosphereId !== 'birthday');
    if (this.newyearSection) this.newyearSection.classList.toggle('hidden', this.atmosphereId !== 'newyear');
    this._syncNewYearInput();
    for (const [id, btn] of this.deliveryButtons) {
      const active = id === this.deliveryMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    const currentTheme = this.experience.targetTheme?.id;
    for (const [id, btn] of this.paletteButtons) {
      const active = id === currentTheme;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
  }

  applyAtmosphereUI() {
    const atmosphere = this._atmosphere();
    const theme = this.experience.targetTheme || THEMES[atmosphere.themeId] || THEMES.pineAurora;
    const root = document.documentElement.style;
    root.setProperty('--accent', theme.accent);
    root.setProperty('--accent-rgb', rgbTriplet(theme.accent));
    root.setProperty('--accent-soft', theme.accentSoft || atmosphere.accentSoft || 'rgba(246, 212, 138, 0.24)');
    root.setProperty('--greeting-color', theme.textColor);
    root.setProperty('--greeting-shadow', theme.textShadow);
    document.body.dataset.atmosphere = atmosphere.id;
    this._updateAtmosphereChip();
    for (const [id, btn] of this.atmosphereButtons) {
      const active = id === this.atmosphereId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active ? 0 : -1;
    }
    this._syncSceneSections();
    this._applyTitleSize();
  }

  syncBrandUI() {
    document.body.dataset.brand = this.brandId;
    for (const [id, btn] of this.brandButtons) {
      const active = id === this.brandId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    this._revealActiveBrand();
    requestAnimationFrame(() => this._updateBrandArrows());
  }

  switchAtmosphere(atmosphereId) {
    if (!ATMOSPHERES[atmosphereId] || atmosphereId === this.atmosphereId) return;
    if (this.editingGreeting) this._finishEditGreeting(true);
    this.atmosphereId = atmosphereId;
    try {
      localStorage.setItem(ATMOSPHERE_STORAGE_KEY, atmosphereId);
    } catch {}
    this.experience.setAtmosphere(atmosphereId, { themeId: this._themeForAtmosphere(atmosphereId) });
    this.sound?.setAtmosphere?.(atmosphereId);
    this.fx?.setAtmosphere?.(atmosphereId, getAtmosphere(atmosphereId).fxColors);
    this.savedGreeting = this._loadGreeting(atmosphereId);
    this.titleSize = this._loadTitleSize(atmosphereId);
    this.titleVisible = this._loadTitleVisible(atmosphereId);
    this._initGreeting();
    this.applyAtmosphereUI();
    this.syncSoundUI();
    this.sound?.playSfx?.('theme');
    const sceneToasts = {
      newyear: '新年烟花已点亮 · 抬头看夜空',
      spring: '新春纳福 · 福气正在汇聚',
      meteor: '流星雨降临 · 记得闭眼许愿',
      birthday: '生日派对已点亮 · 记得许愿',
      delivery: '提车大吉 · 烟花彩带为你庆祝',
      anniversary: '纪念日快乐 · 岁岁年年',
      halloween: '万圣奇遇开启 · 不给糖就捣蛋',
      proposal: '花园气球已升起 · 以爱之名',
    };
    this._showToast(sceneToasts[atmosphereId] || `已切换至「${getAtmosphere(atmosphereId).fullName}」`, 3000);
  }

  switchBrand(brandId) {
    const brand = getBrand(brandId);
    if (brand.id === this.brandId) return;
    this.brandId = brand.id;
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, brand.id);
    } catch {}
    this.experience.setBrand(brand.id);
    this.syncBrandUI();
    if (brand.id === 'none') {
      this._showToast('已隐藏车标 · 恢复场景原始顶部', 2400);
      this.sound?.playSfx?.('gather');
    } else {
      this.experience.brandLogo?.triggerPulse?.();
      this.experience.triggerSparkAtNDC?.(0, 0.78);
      this.sound?.playSfx?.('theme');
      this._showToast(`已点亮「${brand.name} ${brand.nameEn}」车标`, 2600);
    }
  }

  _switchDeliveryMode(mode) {
    if (!DELIVERY_CENTERS.some((item) => item.id === mode) || mode === this.deliveryMode) return;
    this.deliveryMode = mode;
    try {
      localStorage.setItem(DELIVERY_CENTER_STORAGE_KEY, mode);
    } catch {}
    this.experience.setDeliveryMode(mode);
    this._syncSceneSections();
    const label = mode === 'logo' ? '品牌 LOGO 粒子' : `「${mode}」粒子`;
    this._showToast(`提车中心已切换为${label}`, 2400);
  }

  _switchChristmasTheme(themeId) {
    if (this.atmosphereId !== 'christmas' || !CHRISTMAS_THEME_ORDER.includes(themeId)) return;
    if (this.experience.targetTheme?.id === themeId) return;
    try {
      localStorage.setItem(CHRISTMAS_THEME_STORAGE_KEY, themeId);
    } catch {}
    this.experience.setTheme(themeId);
    this.applyAtmosphereUI();
    this._showToast(`圣诞配色已切换：${THEMES[themeId].name}`, 2400);
  }

  syncRotateUI() {
    const auto = this.experience.autoRotate;
    if (this.rotateLabel) this.rotateLabel.textContent = auto ? '暂停旋转' : '继续旋转';
    if (this.btnRotate) {
      this.btnRotate.classList.toggle('active', !auto);
      this.btnRotate.setAttribute('aria-label', auto ? '暂停自动旋转' : '继续自动旋转');
    }
  }

  syncModeUI() {
    const isScatter = this.experience.mode === 'SCATTER';
    if (this.modeLabel) this.modeLabel.textContent = isScatter ? '聚合成树' : '星云散开';
    this.btnMode?.classList.toggle('active', isScatter);
    this._syncGreetingVisibility();
  }

  _syncGreetingVisibility() {
    if (!this.greetingEl) return;
    const hidden = this.experience.mode !== 'TREE';
    if (hidden && this.editingGreeting) this._finishEditGreeting(true);
    this._applyTitleVisibility();
    this.heroCopy?.classList.toggle('copy-hidden', hidden);
    this.topQuick?.classList.toggle('copy-hidden', hidden);
  }

  updateStatus({ count, ms, mode, theme, fps }) {
    if (!this.statusEl) return;
    const modeText = mode === 'SCATTER' ? '星云态' : '星河态';
    const atmosphere = this._atmosphere();
    const brand = getBrand(this.brandId);
    const brandPart = brand.id === 'none' ? '' : ` · ${brand.name}`;
    const fpsPart = fps ? ` · ${fps} FPS` : '';
    const timePart = ms !== undefined ? ` · ${ms} ms` : '';
    this.statusEl.textContent = `${count.toLocaleString()} 粒子 · ${theme || atmosphere.name} · ${atmosphere.name}${brandPart} · ${modeText}${fpsPart}${timePart}`;
  }

  _beginEditGreeting() {
    if (this.editingGreeting || this.titleVisible === false) return;
    this.editingGreeting = true;
    this.savedGreeting = this.greetingEl.textContent.trim() || this.savedGreeting || this._defaultGreeting();
    this.greetingEl.contentEditable = 'true';
    this.greetingEl.focus();
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(this.greetingEl);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  _finishEditGreeting(save) {
    if (!this.editingGreeting) return;
    this.editingGreeting = false;
    this.greetingEl.contentEditable = 'false';
    if (save) {
      const next = this.greetingEl.textContent.replace(/\s+/g, ' ').trim().slice(0, 40);
      this.savedGreeting = next || this._defaultGreeting();
      this.greetingEl.textContent = this.savedGreeting;
      try {
        localStorage.setItem(this._greetingKey(), this.savedGreeting);
        if (this.atmosphereId === 'christmas') localStorage.setItem(GREETING_STORAGE_KEY, this.savedGreeting);
      } catch {}
    } else {
      this.greetingEl.textContent = this.savedGreeting;
    }
  }

  setSettingsOpen(open) {
    const next = Boolean(open) && !document.body.classList.contains('is-fullscreen');
    this.settingsOpen = next;
    document.body.classList.toggle('settings-open', next);
    this.settingsBackdrop?.classList.toggle('hidden', !next);
    if (this.settingsPanel) {
      this.settingsPanel.inert = !next;
      this.settingsPanel.setAttribute('aria-hidden', String(!next));
    }
    if (this.btnSettings) this.btnSettings.setAttribute('aria-expanded', String(next));
  }

  syncFullscreenUI() {
    const active = Boolean(getFullscreenElement());
    document.body.classList.toggle('is-fullscreen', active);
    window.clearTimeout(this.fullscreenExitTimer);
    document.body.classList.remove('fullscreen-controls-visible');
    if (active) this.setSettingsOpen(false);
    if (this.btnFull) {
      this.btnFull.classList.toggle('active', active);
      this.btnFull.setAttribute('aria-label', active ? '退出全屏' : '进入全屏');
      this.btnFull.title = active ? '退出全屏 (Esc)' : '进入全屏 (F)';
    }
    if (this.btnFullscreenExit) this.btnFullscreenExit.hidden = !active;
  }

  /** 全屏时默认隐藏退出按钮；点击画布后在屏幕底部居中短暂显示。 */
  flashFullscreenExit() {
    if (!getFullscreenElement() || !this.btnFullscreenExit) return;
    document.body.classList.add('fullscreen-controls-visible');
  }

  syncSoundUI() {
    const playing = Boolean(this.sound?.isPlaying);
    const pending = Boolean(this.sound?.isPendingUnlock);
    const on = playing || pending;
    const trackName = this.sound?.currentTrack?.name || '';
    if (this.btnSound) {
      this.btnSound.classList.toggle('active', playing);
      this.btnSound.classList.toggle('pending', pending);
      this.btnSound.setAttribute('aria-pressed', String(on));
      this.btnSound.setAttribute('aria-label', playing ? '关闭音乐与音效' : pending ? '音乐已默认开启，点击开始播放' : '开启音乐与音效');
      this.btnSound.title = pending
        ? `音乐已默认开启，点击开始播放${trackName ? ` · ${trackName}` : ''} (M)`
        : `${playing ? '关闭' : '开启'}音乐与音效${trackName ? ` · ${trackName}` : ''} (M)`;
    }
    if (this.trackDisplay) this.trackDisplay.textContent = trackName || '—';
    if (playing && this._autoplayHintActive && this.hintEl?.classList.contains('is-toast')) {
      this._autoplayHintActive = false;
      clearTimeout(this._hintTipTimer);
      this.hintEl.classList.remove('is-toast');
      this._updateHintText?.();
    }
    if (this.btnMusicNext) this.btnMusicNext.title = `切换当前氛围歌单${trackName ? `：${trackName}` : ''} (N)`;
  }

  async _switchTrack() {
    const track = await this.sound?.nextTrack();
    if (track?.name) this._showToast(`正在播放：${track.name}`);
  }

  _toggleFullscreen() {
    if (getFullscreenElement()) {
      exitFullscreen().then(() => this.syncFullscreenUI());
      return;
    }
    if (!isFullscreenSupported()) {
      this._showFullscreenFallbackTip();
      return;
    }
    enterFullscreen().then((ok) => {
      if (!ok) this._showFullscreenFallbackTip();
      else this.syncFullscreenUI();
    });
  }

  setToolbarHidden(hidden) {
    const next = Boolean(hidden);
    if (next) this.setSettingsOpen(false);
    const active = document.activeElement;
    const targets = [...document.querySelectorAll('.topbar, .top-quick, .control-deck')];
    const moveFocus = next
      ? targets.some((node) => node.contains(active))
      : active === this.btnToolbarShow;
    this.toolbarHidden = next;
    document.body.classList.toggle('toolbar-hidden', next);
    for (const node of targets) node.inert = next;
    this.btnToolbarShow?.classList.toggle('hidden', !next);
    if (moveFocus) (next ? this.btnToolbarShow : this.btnRotate)?.focus?.({ preventScroll: true });
  }

  _syncTextHiddenUI() {
    document.body.classList.toggle('text-hidden', this.textHidden);
    if (!this.btnHideText) return;
    this.btnHideText.classList.toggle('active', this.textHidden);
    this.btnHideText.setAttribute('aria-pressed', String(this.textHidden));
    this.btnHideText.title = `${this.textHidden ? '显示' : '隐藏'}所有文字 (U)`;
    this.btnHideText.setAttribute('aria-label', `${this.textHidden ? '显示' : '隐藏'}所有文字`);
  }

  toggleTextHidden(next = !this.textHidden) {
    this.textHidden = Boolean(next);
    if (this.textHidden) this.setSettingsOpen(false);
    this._syncTextHiddenUI();
  }

  setNewYearCenterStage(stage) {
    const hideHero = this.atmosphereId === 'newyear' && stage === 'greeting';
    document.body.classList.toggle('newyear-center-greeting', hideHero);
  }

  _onKeydown(e) {
    if (this.editingGreeting) return;
    if (e.key === 'Escape') {
      if (this.settingsOpen) {
        this.setSettingsOpen(false);
        return;
      }
      if (this.copyModal && !this.copyModal.classList.contains('hidden')) {
        this.closeCopyModal();
        return;
      }
      return;
    }
    const tag = document.activeElement?.tagName;
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;

    const k = e.key.toLowerCase();
    if (e.code === 'Space') {
      if (tag === 'BUTTON' && document.activeElement.matches(':focus-visible')) return;
      e.preventDefault();
      this.experience.setAutoRotate(!this.experience.autoRotate);
      this.syncRotateUI();
    } else if (k === 'x' || k === '2') {
      const nextMode = this.experience.mode === 'TREE' ? 'SCATTER' : 'TREE';
      this.experience.setMode(nextMode);
      this.syncModeUI();
      this.sound?.playSfx(nextMode === 'SCATTER' ? 'explode' : 'gather');
    } else if (k === 't' || k === '1') {
      const prevMode = this.experience.mode;
      this.experience.setMode('TREE');
      this.syncModeUI();
      if (prevMode !== 'TREE') this.sound?.playSfx('gather');
    } else if (k === 'r') {
      const prevMode = this.experience.mode;
      this.experience.resetView();
      this.syncModeUI();
      if (prevMode !== 'TREE') this.sound?.playSfx('gather');
    } else if (k === 'i') {
      this.experience.replayIntro();
      this.syncModeUI();
    } else if (k === 'f') {
      this._toggleFullscreen();
    } else if (k === 'h') {
      if (document.body.classList.contains('is-fullscreen')) return;
      this.setToolbarHidden(!this.toolbarHidden);
    } else if (k === 'u') {
      this.toggleTextHidden();
    } else if (k === 'm') {
      this.sound?.toggle();
    } else if (k === 'n') {
      this._switchTrack();
    }
  }

  _bindEvents() {
    this.btnRotate?.addEventListener('click', () => {
      this.experience.setAutoRotate(!this.experience.autoRotate);
      this.syncRotateUI();
    });
    this.btnReplay?.addEventListener('click', () => {
      this.setSettingsOpen(false);
      this.experience.replayIntro();
      this.syncModeUI();
    });
    this.btnMode?.addEventListener('click', () => {
      const nextMode = this.experience.mode === 'TREE' ? 'SCATTER' : 'TREE';
      this.experience.setMode(nextMode);
      this.syncModeUI();
      this.sound?.playSfx(nextMode === 'SCATTER' ? 'explode' : 'gather');
      this.setSettingsOpen(false);
    });
    this.btnSettings?.addEventListener('click', () => {
      this.setToolbarHidden(false);
      this.setSettingsOpen(!this.settingsOpen);
    });
    this.btnSettingsClose?.addEventListener('click', () => this.setSettingsOpen(false));
    this.settingsBackdrop?.addEventListener('click', () => this.setSettingsOpen(false));

    this.btnCopyEdit?.addEventListener('click', () => this.openCopyModal());
    this.btnCopyEditSettings?.addEventListener('click', () => this.openCopyModal());
    this.btnCopyClose?.addEventListener('click', () => this.closeCopyModal());
    this.btnCopyCancel?.addEventListener('click', () => this.closeCopyModal());
    this.copyModal?.addEventListener('click', (e) => {
      if (e.target === this.copyModal) this.closeCopyModal();
    });
    this.copyModal?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target instanceof HTMLInputElement && e.target.type === 'text') {
        e.preventDefault();
        this._saveCopy();
      }
    });
    this.inputHeroSize?.addEventListener('input', () => this._syncCopySizeLabel());
    this.btnCopySave?.addEventListener('click', () => this._saveCopy());
    this.btnCopyReset?.addEventListener('click', () => this._fillCopyDefaults());
    this.inputBirthdayAge?.addEventListener('change', () => {
      const raw = Number.parseInt(this.inputBirthdayAge.value, 10);
      const age = Number.isFinite(raw) ? clampNumber(Math.round(raw), 1, 120) : 18;
      this.birthdayAge = age;
      this.inputBirthdayAge.value = String(age);
      try {
        localStorage.setItem(BIRTHDAY_AGE_STORAGE_KEY, String(age));
      } catch {}
      this.experience.setBirthdayAge(age);
    });
    this.inputNewYearTarget?.addEventListener('change', () => {
      const ms = new Date(this.inputNewYearTarget.value).getTime();
      if (!Number.isFinite(ms)) {
        this._syncNewYearInput();
        return;
      }
      this.newYearTargetMs = ms;
      try {
        localStorage.setItem(NEWYEAR_TARGET_STORAGE_KEY, new Date(ms).toISOString());
      } catch {}
      this.experience.setNewYearTargetMs(ms);
      this._syncNewYearInput();
      this._updateAtmosphereChip();
      this._showToast('新年倒计时时间已更新', 2200);
    });

    this.selectQuality?.addEventListener('change', (e) => this.experience.setQuality(e.target.value));
    this.btnReset?.addEventListener('click', () => {
      const prevMode = this.experience.mode;
      this.experience.resetView();
      this.syncModeUI();
      if (prevMode !== 'TREE') this.sound?.playSfx('gather');
      this.setSettingsOpen(false);
    });
    this.btnFull?.addEventListener('click', () => this._toggleFullscreen());
    this.btnFullscreenExit?.addEventListener('click', () => {
      exitFullscreen().then(() => this.syncFullscreenUI());
    });
    document.addEventListener('fullscreenchange', () => this.syncFullscreenUI());
    document.addEventListener('webkitfullscreenchange', () => this.syncFullscreenUI());
    this.btnToolbarHide?.addEventListener('click', () => this.setToolbarHidden(true));
    this.btnToolbarShow?.addEventListener('click', () => this.setToolbarHidden(false));
    this.btnHideText?.addEventListener('click', () => this.toggleTextHidden());
    this.btnSound?.addEventListener('click', () => this.sound?.toggle());
    this.btnMusicNext?.addEventListener('click', () => this._switchTrack());

    this.greetingEl?.addEventListener('click', () => this._beginEditGreeting());
    this.greetingEl?.addEventListener('blur', () => this._finishEditGreeting(true));
    this.greetingEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        this._finishEditGreeting(true);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        this._finishEditGreeting(false);
      }
    });
    document.addEventListener('keydown', (e) => this._onKeydown(e));
  }
}
