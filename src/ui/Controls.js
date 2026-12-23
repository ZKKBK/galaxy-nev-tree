import {
  ATMOSPHERES,
  ATMOSPHERE_ORDER,
  atmosphereForTheme,
  formatAtmosphereChip,
  getAtmosphere,
} from '../config/atmospheres.js';
import { BRANDS, BRAND_GROUPS, BRAND_NONE, BRAND_ORDER, brandMarkSvg, getBrand } from '../config/brands.js';
import { ATMOSPHERE_THEME_ORDER, THEME_ORDER, THEMES } from '../config/themes.js';
import { FESTIVALS } from '../config/festivals.js';
import { FESTIVAL_ART } from '../config/festivalArt.js';
import { CLOUD_SHARE_ENABLED } from '../config/supabase.js';
import { normalizeImageFile } from '../storage/PhotoStore.js';
import { MAX_SHARE_PHOTOS, treeShareUrl } from '../storage/TreeShare.js';
import { TreeShareDialog } from './TreeShareDialog.js';
import { BlessingFinale } from './BlessingFinale.js';
import {
  getFullscreenElement,
  isFullscreenSupported,
  enterFullscreen,
  exitFullscreen,
} from './MobileLandscape.js';

const ATMOSPHERE_STORAGE_KEY = 'galaxy_tree_atmosphere';
const BRAND_STORAGE_KEY = 'galaxy_tree_brand';
const GREETING_STORAGE_KEY = 'galaxy_tree_greeting';
const SUBTITLE_STORAGE_KEY = 'galaxy_tree_subtitle';
const SUBTITLE_ENABLED_STORAGE_KEY = 'galaxy_tree_subtitle_enabled';
const TITLE_SIZE_STORAGE_KEY = 'galaxy_tree_title_size';
const BLESSING_STORAGE_KEY = 'galaxy_tree_blessing';
const THEME_STORAGE_PREFIX = 'galaxy_tree_theme:';
const TEXT_HIDDEN_STORAGE_KEY = 'galaxy_tree_text_hidden';
const DELIVERY_LOGO_STORAGE_KEY = 'galaxy_tree_delivery_logo_mode';
const DELIVERY_CENTER_STORAGE_KEY = 'galaxy_tree_delivery_center_mode';
const DELIVERY_TEXT_STORAGE_KEY = 'galaxy_tree_delivery_text';
const DELIVERY_TEXT_DEFAULTS = ['新车落地', '大吉大利'];
const DELIVERY_CHAR_PALETTES = [
  ['#ffd978', '#ff9cbf', '#8fe8ff'],
  ['#ff7ac8', '#ffd36b', '#8cffc1'],
  ['#8fe8ff', '#bd9bff', '#ffe36e'],
  ['#ff9d6b', '#ff7ac8', '#d5b3ff'],
  ['#ffe36e', '#8cffc1', '#8fe8ff'],
  ['#bd9bff', '#ffdf9c', '#ff8fb8'],
];
const THEME_PICKER_ORDER = [...THEME_ORDER, ...ATMOSPHERE_THEME_ORDER];
const TITLE_SIZE_MIN = 28;
const TITLE_SIZE_MAX = 160;
const CHRISTMAS_DEFAULT_GREETING = 'Merry Christmas';
const clampNumber = (value, min, max) => Math.max(min, Math.min(max, value));

const ATMOSPHERE_ICONS = {
  christmas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l3.8 5.4h-2.2l3.6 5.1h-2.4l4.1 5.6H5.1l4.1-5.6H6.8l3.6-5.1H8.2L12 3z"/><path d="M12 19.1v2.4"/></svg>',
  newyear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/><circle cx="19.2" cy="4.8" r=".8" fill="currentColor" stroke="none"/><circle cx="4.8" cy="19.2" r=".8" fill="currentColor" stroke="none"/></svg>',
  spring: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.4v2.2M8.5 4.6h7"/><rect x="8" y="5.9" width="8" height="9.5" rx="4"/><path d="M12 6v9.4M9.4 8.9h5.2M9.4 12.4h5.2M9.2 15.4h5.6M10 17.7v1.2M12 17.7v2.6M14 17.7v1.2"/></svg>',
  meteor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3L10.5 13.5"/><path d="M21 3l-2.2 6.8-4.6-4.6L21 3z"/><path d="M5.6 6.2l2.8 2.8M3.4 11.2l2 2M14 19.2l2 2"/><circle cx="8.6" cy="15.4" r="1.5"/></svg>',
  birthday: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 20h15M6.5 20v-5.5h11V20M8 14.5V10m4 4.5V10m4 4.5V10M8 9.2c0-.9.8-1.3.8-2.2C8.8 6.3 8 5.8 8 5.8s-.8.5-.8 1.2c0 .9.8 1.3.8 2.2zm4 0c0-.9.8-1.3.8-2.2 0-.7-.8-1.2-.8-1.2s-.8.5-.8 1.2c0 .9.8 1.3.8 2.2zm4 0c0-.9.8-1.3.8-2.2 0-.7-.8-1.2-.8-1.2s-.8.5-.8 1.2c0 .9.8 1.3.8 2.2z"/></svg>',
  delivery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 15.5l1.6-4.6A2 2 0 0 1 7 9.5h10a2 2 0 0 1 1.9 1.4l1.6 4.6v3.2h-2.3M5.8 18.7H3.5v-3.2h17v3.2h-2.3"/><circle cx="7.2" cy="18.7" r="1.8"/><circle cx="16.8" cy="18.7" r="1.8"/><path d="M5 15.5h14"/></svg>',
  anniversary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.3-7-9.6A3.8 3.8 0 0 1 12 7.9a3.8 3.8 0 0 1 7 2.5C19 15.7 12 20 12 20z"/><path d="M8.5 13.2h2l1-2 1.5 3.4 1-1.4h1.5"/></svg>',
  proposal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7.1 8.6c-2.3 0-4.2 1.5-4.2 3.4s1.9 3.4 4.2 3.4c2.6 0 4-2.1 4.9-3.4.9 1.3 2.3 3.4 4.9 3.4 2.3 0 4.2-1.5 4.2-3.4s-1.9-3.4-4.2-3.4c-2.6 0-4 2.1-4.9 3.4-.9-1.3-2.3-3.4-4.9-3.4z"/><path d="M18.6 4.2l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5.5-1.4z"/></svg>',
};

const rgbTriplet = (hex) => {
  const value = String(hex || '#f6d48a').replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value.padEnd(6, '0').slice(0, 6);
  const n = Number.parseInt(full, 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
};

export function sceneTabTarget(index, columns, key) {
  const count = ATMOSPHERE_ORDER.length;
  if (index < 0 || index >= count) return null;
  if (key === 'Home') return ATMOSPHERE_ORDER[0];
  if (key === 'End') return ATMOSPHERE_ORDER[count - 1];
  const jump = columns < count ? columns : 1;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -jump, ArrowDown: jump }[key];
  return typeof step === 'number' ? ATMOSPHERE_ORDER[(index + step + count) % count] : null;
}

export class Controls {
  constructor({
    experience,
    handController,
    photoStore,
    sharedTree,
    sound = null,
    fx = null,
    onOpeningPlaybackChange,
  }) {
    this.experience = experience;
    this.handController = handController;
    this.photoStore = photoStore;
    this.sound = sound;
    this.fx = fx;
    this.shared = Boolean(sharedTree);
    this.openingPlaying = false;
    this.onOpeningPlaybackChange = onOpeningPlaybackChange;

    this.atmosphereId = sharedTree
      ? (ATMOSPHERES[sharedTree.atmosphereId] ? sharedTree.atmosphereId : atmosphereForTheme(sharedTree.themeId))
      : this._loadAtmosphere();
    this.deliveryCenterMode = this._loadDeliveryCenterMode();
    this.deliveryCenterLines = this._loadDeliveryCenterLines();
    this.brandId = sharedTree
      ? (BRANDS[sharedTree.brandId] ? sharedTree.brandId : 'none')
      : this._loadBrand();
    if (!sharedTree && this.atmosphereId === 'delivery' && this.brandId === 'none' && this.deliveryCenterMode === 'logo') {
      this.brandId = 'zeekr';
      try { localStorage.setItem(BRAND_STORAGE_KEY, 'zeekr'); } catch { /* 忽略本地存储异常 */ }
    }

    this.greetingEl = document.getElementById('greeting');
    this.heroSubtitle = document.getElementById('hero-subtitle');
    this.heroCopy = this.greetingEl?.closest('.hero-copy') || document.querySelector('.hero-copy');
    this.btnGreetingClose = document.getElementById('btn-greeting-close');
    this.btnCopyEdit = document.getElementById('btn-copy-edit');
    this.btnCopyEditSettings = document.getElementById('btn-copy-edit-settings');
    this.atmosphereEyebrow = document.getElementById('atmosphere-eyebrow');
    this.atmosphereChip = document.getElementById('atmosphere-chip');
    this.atmosphereGroup = document.getElementById('atmosphere-group');
    this.themeGroup = document.getElementById('theme-group');
    this.themeButtons = new Map();
    this.deliveryLogoGroup = document.getElementById('delivery-logo-group');
    this.deliveryLogoButtons = new Map();
    this.deliveryBlessing = document.getElementById('delivery-blessing');
    this.deliveryBlessingLineEls = [
      document.getElementById('delivery-blessing-line1'),
      document.getElementById('delivery-blessing-line2'),
    ].filter(Boolean);
    this.deliveryModeButtons = [...document.querySelectorAll('.delivery-center-mode-btn')];
    this.deliveryLineInputs = [
      document.getElementById('input-delivery-line1'),
      document.getElementById('input-delivery-line2'),
    ].filter(Boolean);
    this.festivalArt = document.getElementById('festival-art');
    this.festivalArtIcon = document.getElementById('festival-art-icon');
    this.festivalArtName = document.getElementById('festival-art-name');
    this.experience.setDeliveryCenterMode?.(this.atmosphereId === 'delivery' ? this.deliveryCenterMode : 'logo');
    // 提车场景统一使用图形车标，不再提供英文文字车标。
    this.deliveryLogoMode = 'mark';
    this.experience.setDeliveryLogoMode?.('mark', { rebuild: false });
    this.brandGroup = document.getElementById('brand-group');
    this.brandPrev = document.getElementById('brand-prev');
    this.brandNext = document.getElementById('brand-next');
    this.brandPicker = document.getElementById('brand-picker');
    this.brandPickerTrigger = document.getElementById('btn-brand-picker');
    this.brandPickerMenu = document.getElementById('brand-picker-menu');
    this.brandPickerMark = document.getElementById('brand-picker-mark');
    this.brandPickerName = document.getElementById('brand-picker-name');
    this.brandPickerList = document.getElementById('brand-picker-list');
    this.brandPickerButtons = new Map();
    this.btnSolarTerms = document.getElementById('btn-solar-terms');
    this.solarWatermark = document.getElementById('solar-watermark');
    this.solarModal = document.getElementById('solar-modal');
    this.btnSolarClose = document.getElementById('btn-solar-close');
    this.solarBody = document.getElementById('solar-body');
    this.solarButtons = new Map();
    this.btnSettings = document.getElementById('btn-settings');
    this.btnSettingsClose = document.getElementById('btn-settings-close');
    this.settingsPanel = document.getElementById('settings-panel');
    this.settingsBackdrop = document.getElementById('settings-backdrop');
    this.btnFullscreenExit = document.getElementById('btn-fullscreen-exit');
    this.settingsOpen = false;
    this.chipTimer = 0;

    this.btnRotate = document.getElementById('btn-rotate');
    this.rotateLabel = document.getElementById('rotate-label');
    this.btnReplay = document.getElementById('btn-replay');
    this.btnMode = document.getElementById('btn-mode');
    this.btnPhotoFireworks = document.getElementById('btn-photo-fireworks');
    this.btnPhotoFireworksLabel = this.btnPhotoFireworks?.querySelector('span:last-child') || null;
    this.modeLabel = document.getElementById('mode-label');
    this.selectQuality = document.getElementById('select-quality');
    this.btnCam = document.getElementById('btn-cam');
    this.btnPhotos = document.getElementById('btn-photos');
    this.photoBadge = document.getElementById('photo-badge');
    this.btnBlessing = document.getElementById('btn-blessing');
    this.btnReset = document.getElementById('btn-reset');
    this.btnFull = document.getElementById('btn-full');
    this.btnToolbarHide = document.getElementById('btn-toolbar-hide');
    this.btnToolbarShow = document.getElementById('btn-toolbar-show');
    this.btnTextHide = document.getElementById('btn-text-hide');
    this.textHidden = false;
    this._fullscreenUiTimer = 0;
    this.utilityBar = document.querySelector('.utility-bar');
    this.btnSound = document.getElementById('btn-sound');
    this.btnMusicNext = document.getElementById('btn-music-next');
    this.trackDisplay = document.getElementById('track-display');
    this.toolbarHidden = false;

    this.photoInput = document.getElementById('photo-input');
    this.photoModal = document.getElementById('photo-modal');
    this.photoModalTitle = document.getElementById('photo-modal-title');
    this.photoModalStatus = document.getElementById('photo-modal-status');
    this.btnPhotoClose = document.getElementById('btn-photo-close');
    this.btnPhotoUpload = document.getElementById('btn-photo-upload');
    this.btnPhotoClear = document.getElementById('btn-photo-clear');
    this.photoGrid = document.getElementById('photo-grid');

    this.camHud = document.getElementById('cam-hud');
    this.handReticle = document.getElementById('hand-reticle');
    this.btnCamCollapse = document.getElementById('btn-cam-collapse');
    this.btnCamClose = document.getElementById('btn-cam-close');
    this.camCollapsed = false;
    this._lastReticle = { visible: false, px: -1, py: -1, locked: false, pinching: false };
    this.gestureBadge = document.getElementById('gesture-badge');
    this.camProgress = document.getElementById('cam-progress');
    this.camProgressBar = document.getElementById('cam-progress-bar');
    this.camError = document.getElementById('cam-error');
    this.statusEl = document.getElementById('status');
    this.hintEl = document.getElementById('hint');

    this.introPoetry = document.getElementById('intro-poetry');
    this.poetryLetter = document.getElementById('poetry-letter');
    this.poetryToEl = document.getElementById('poetry-to');
    this.poetryLinesEl = document.getElementById('poetry-lines');
    this.poetryTimers = [];
    this.poetryRunId = 0;
    this.finale = new BlessingFinale(
      document.getElementById('blessing-finale'),
      () => this.experience.targetTheme,
      (type, detail) => this.sound?.playFireworkEvent(type, detail)
    );
    this.plainFireworksActive = false;
    this._fontPreloadKey = '';
    this._fontPreloadPromise = null;

    this.copyModal = document.getElementById('copy-modal');
    this.copyModalScene = document.getElementById('copy-modal-scene');
    this.btnCopyClose = document.getElementById('btn-copy-close');
    this.inputHeroTitle = document.getElementById('input-hero-title');
    this.inputHeroSubtitleEnabled = document.getElementById('input-hero-subtitle-enabled');
    this.inputHeroSubtitle = document.getElementById('input-hero-subtitle');
    this.inputHeroSize = document.getElementById('input-hero-size');
    this.copySizeValue = document.getElementById('copy-size-value');
    this.btnCopySave = document.getElementById('btn-copy-save');
    this.btnCopyReset = document.getElementById('btn-copy-reset');
    this.btnCopyCancel = document.getElementById('btn-copy-cancel');

    this.blessingModal = document.getElementById('blessing-modal');
    this.btnBlessingClose = document.getElementById('btn-blessing-close');
    this.inputBlessingTo = document.getElementById('input-blessing-to');
    this.inputBlessingBody = document.getElementById('input-blessing-body');
    this.inputBlessingSender = document.getElementById('input-blessing-sender');
    this.inputBlessingFirework = document.getElementById('input-blessing-firework');
    this.btnBlessingSave = document.getElementById('btn-blessing-save');
    this.btnBlessingReset = document.getElementById('btn-blessing-reset');
    this.btnBlessingCancel = document.getElementById('btn-blessing-cancel');

    this.atmosphereButtons = new Map();
    this.brandButtons = new Map();
    this.editingGreeting = false;
    this.editingSubtitle = false;

    this.blessing = sharedTree ? sharedTree.blessing : this._loadBlessing(this.atmosphereId);
    this.savedGreeting =
      (sharedTree ? sharedTree.greeting : this._loadGreeting(this.atmosphereId)) ||
      this._defaultGreeting();
    this.subtitle =
      sharedTree
        ? (typeof sharedTree.subtitle === 'string' ? sharedTree.subtitle : this._defaultSubtitle())
        : this._loadSubtitle(this.atmosphereId);
    this.showSubtitle = sharedTree
      ? (typeof sharedTree.showSubtitle === 'boolean' ? sharedTree.showSubtitle : this._defaultShowSubtitle())
      : this._loadShowSubtitle(this.atmosphereId);
    const sharedTitleSize = Number(sharedTree?.titleSize);
    this.titleSize = sharedTree
      ? (Number.isFinite(sharedTitleSize)
          ? clampNumber(sharedTitleSize, TITLE_SIZE_MIN, TITLE_SIZE_MAX)
          : null)
      : this._loadTitleSize(this.atmosphereId);

    this._initGreeting();
    this._initAtmosphereTabs();
    this._initBrandTiles();
    this._initDockPanels();
    this._initBrandPicker();
    this._initDeliveryCenter();
    this._initThemeSwatches();
    this._initDeliveryLogoButtons();
    this._initSolarTerms();
    this._initHintText();
    this._initDeckMetrics();
    this._bindEvents();
    const refit = () => {
      cancelAnimationFrame(this.fitFrame);
      this.fitFrame = requestAnimationFrame(() => this._applyTitleSize());
    };
    window.addEventListener('resize', refit);
    window.addEventListener('resize', () => this._layoutDeliveryTextSize());
    document.fonts?.addEventListener?.('loadingdone', refit);
    this._initSettingsAccordion();
    if (this.settingsPanel) {
      this.settingsPanel.inert = true;
      this.settingsPanel.setAttribute('aria-hidden', 'true');
    }

    if (sharedTree) {
      this.experience.setBrand(this.brandId);
      this.experience.setAtmosphere(this.atmosphereId, { immediate: true });
      this.experience.setTheme(sharedTree.themeId);
      this.fx?.setAtmosphere?.(this.atmosphereId, this._atmosphere().fxColors);
      this.sound?.setAtmosphere?.(this.atmosphereId);
      this.applyAtmosphereUI();
    } else {
      this.experience.setAtmosphere(this.atmosphereId, { immediate: true });
      this.experience.setBrand(this.brandId);
      this.sound?.setAtmosphere?.(this.atmosphereId);
      this.fx?.setAtmosphere?.(this.atmosphereId, this._atmosphere().fxColors);
      const savedTheme = this._loadTheme(this.atmosphereId);
      if (savedTheme) this.experience.setTheme(savedTheme);
      this.applyAtmosphereUI();
    }
    this.syncBrandUI();
    this.syncThemeUI();
    this.syncDeliveryLogoUI();
    this.syncDeliveryCenterUI();
    this.syncRotateUI();
    this.syncModeUI();
    this.syncFullscreenUI();
    this.syncSoundUI();
    this._initAutoFullscreen();
    this.sound?.setOnChange?.(() => this.syncSoundUI());

    if (sharedTree) {
      document.body.classList.add('shared-mode');
      this.themeGroup?.closest('.settings-group')?.classList.add('hidden');
      this.btnBlessing?.classList.add('hidden');
      this.greetingEl.removeAttribute('title');
      this.greetingEl.removeAttribute('aria-label');
      this.heroSubtitle?.removeAttribute('title');
      this.heroSubtitle?.removeAttribute('aria-label');
      this.btnCopyEdit?.classList.add('hidden');
      this.btnCopyEditSettings?.classList.add('hidden');
      this.poetryLetter?.removeAttribute('title');
      document.getElementById('photo-edit-actions')?.classList.add('hidden');
      const makeTree = document.getElementById('make-own-tree');
      if (makeTree) {
        makeTree.href = treeShareUrl();
        makeTree.classList.remove('hidden');
      }
      for (const photo of sharedTree.photos) {
        this.experience.photoWall.addPhoto({ id: photo.id, dataUrl: photo.url });
      }
      this.refreshPhotoUI();
    } else {
      this.storedPhotosReady = this._loadStoredPhotos();
      if (CLOUD_SHARE_ENABLED) {
        new TreeShareDialog(() => ({
          greeting: this.savedGreeting,
          subtitle: this.subtitle,
          showSubtitle: this.showSubtitle,
          titleSize: this.titleSize ?? Math.round(this._defaultTitleSize()),
          blessing: this.blessing,
          themeId: this.experience.themeId,
          atmosphereId: this.atmosphereId,
          brandId: this.brandId,
          photos: this.experience.photoWall.items.map((photo) => photo.dataUrl),
          captureTree: () => this.experience.captureTreePosterFrame(),
        }));
      } else {
        // 纯静态部署时默认关闭依赖 Supabase 的云端二维码分享；核心体验不依赖任何服务器。
        document.getElementById('btn-tree-share')?.classList.add('hidden');
        document.getElementById('btn-tree-share-manage')?.classList.add('hidden');
      }
    }

    this._startChipTicker();
  }

  _atmosphere() {
    return getAtmosphere(this.atmosphereId || 'christmas');
  }

  _defaultGreeting() {
    return this._atmosphere().greeting || CHRISTMAS_DEFAULT_GREETING;
  }

  _defaultSubtitle() {
    return this._atmosphere().subtitle || '';
  }

  _defaultShowSubtitle() {
    return this._atmosphere().showSubtitle !== false;
  }

  _defaultBlessing() {
    return getAtmosphere(this.atmosphereId || 'christmas').blessing;
  }

  _defaultFireworkText() {
    return getAtmosphere(this.atmosphereId || 'christmas').blessing.fireworkText || '圣诞快乐';
  }

  _greetingKey(atmosphereId = this.atmosphereId) {
    return `${GREETING_STORAGE_KEY}:${atmosphereId || 'christmas'}`;
  }

  _subtitleKey(atmosphereId = this.atmosphereId) {
    return `${SUBTITLE_STORAGE_KEY}:${atmosphereId || 'christmas'}`;
  }

  _subtitleEnabledKey(atmosphereId = this.atmosphereId) {
    return `${SUBTITLE_ENABLED_STORAGE_KEY}:${atmosphereId || 'christmas'}`;
  }

  _titleSizeKey(atmosphereId = this.atmosphereId) {
    return `${TITLE_SIZE_STORAGE_KEY}:${atmosphereId || 'christmas'}`;
  }

  _blessingKey(atmosphereId = this.atmosphereId) {
    return `${BLESSING_STORAGE_KEY}:${atmosphereId || 'christmas'}`;
  }

  _loadAtmosphere() {
    try {
      const saved = localStorage.getItem(ATMOSPHERE_STORAGE_KEY);
      if (ATMOSPHERES[saved]) return saved;
    } catch {
      // 忽略本地存储异常
    }
    return 'christmas';
  }

  _loadBrand() {
    try {
      const saved = localStorage.getItem(BRAND_STORAGE_KEY);
      if (BRANDS[saved]) return saved;
    } catch {
      // 忽略本地存储异常
    }
    return 'none';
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
    } catch {
      // 忽略损坏的本地缓存
    }
    return getAtmosphere(id).greeting || CHRISTMAS_DEFAULT_GREETING;
  }

  _loadSubtitle(atmosphereId = this.atmosphereId) {
    const id = atmosphereId || 'christmas';
    try {
      const saved = localStorage.getItem(this._subtitleKey(id));
      if (typeof saved === 'string') return saved.slice(0, 60);
    } catch {
      // 忽略损坏的本地缓存
    }
    return getAtmosphere(id).subtitle || '';
  }

  _loadShowSubtitle(atmosphereId = this.atmosphereId) {
    const id = atmosphereId || 'christmas';
    try {
      const saved = localStorage.getItem(this._subtitleEnabledKey(id));
      if (saved === '0') return false;
      if (saved === '1') return true;
    } catch {
      // 忽略损坏的本地缓存
    }
    return getAtmosphere(id).showSubtitle !== false;
  }

  _loadTitleSize(atmosphereId = this.atmosphereId) {
    const id = atmosphereId || 'christmas';
    try {
      const saved = Number.parseFloat(localStorage.getItem(this._titleSizeKey(id)));
      if (Number.isFinite(saved)) return clampNumber(saved, TITLE_SIZE_MIN, TITLE_SIZE_MAX);
    } catch {
      // 忽略损坏的本地缓存
    }
    return null;
  }

  _loadBlessing(atmosphereId = this.atmosphereId) {
    const id = atmosphereId || 'christmas';
    const fallback = getAtmosphere(id).blessing;
    try {
      let raw = localStorage.getItem(this._blessingKey(id));
      if (!raw && id === 'christmas') raw = localStorage.getItem(BLESSING_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const to = typeof parsed?.to === 'string' ? parsed.to : fallback.to;
        const lines = Array.isArray(parsed?.lines)
          ? parsed.lines.filter((s) => typeof s === 'string')
          : fallback.lines;
        if (to || lines.length) {
          const blessing = { to, lines: [...lines] };
          if (typeof parsed.sender === 'string' && parsed.sender) blessing.sender = parsed.sender;
          if (typeof parsed.fireworkText === 'string' && parsed.fireworkText) {
            blessing.fireworkText = parsed.fireworkText;
          }
          return blessing;
        }
      }
    } catch {
      // 忽略损坏的本地缓存
    }
    return { to: fallback.to, lines: [...fallback.lines] };
  }

  _hasCustomBlessing() {
    const greeting = this.savedGreeting?.trim();
    const defaults = this._defaultBlessing();
    const { to, lines, sender, fireworkText } = this.blessing;
    const recipient = (to || '').trim();
    const message = (lines || []).map((line) => line.trim()).filter(Boolean).join('\n');
    return Boolean(
      sender?.trim() ||
        fireworkText?.trim() ||
        (greeting && greeting !== this._defaultGreeting()) ||
        (recipient && recipient !== defaults.to) ||
        (message && message !== defaults.lines.join('\n'))
    );
  }

  openBlessingModal() {
    if (this.shared) return;
    this.setSettingsOpen(false);
    this.cancelIntroPoetry();
    this.inputBlessingTo.value = this.blessing.to || '';
    this.inputBlessingBody.value = (this.blessing.lines || []).join('\n');
    this.inputBlessingSender.value = this.blessing.sender || '';
    this.inputBlessingFirework.value = this.blessing.fireworkText || '';
    this.inputBlessingFirework.placeholder = this._defaultFireworkText();
    this.blessingModal.classList.remove('hidden');
    this.inputBlessingBody.focus();
  }

  closeBlessingModal() {
    this.blessingModal.classList.add('hidden');
    this.btnSettings?.focus({ preventScroll: true });
  }

  _syncCopySizeLabel() {
    if (!this.copySizeValue || !this.inputHeroSize) return;
    this.copySizeValue.textContent = (this.autoTitleSize ? '自动 · ' : '') + `${Math.round(Number(this.inputHeroSize.value) || this._defaultTitleSize())}px`;
  }

  _syncSubtitleToggle() {
    if (!this.inputHeroSubtitleEnabled || !this.inputHeroSubtitle) return;
    const enabled = Boolean(this.inputHeroSubtitleEnabled.checked);
    this.inputHeroSubtitle.disabled = !enabled;
    this.inputHeroSubtitle.closest('.blessing-field')?.classList.toggle('is-disabled', !enabled);
  }

  _fillCopyDefaults() {
    const defaults = this._atmosphere();
    if (this.inputHeroTitle) this.inputHeroTitle.value = defaults.greeting || '';
    if (this.inputHeroSubtitleEnabled) {
      this.inputHeroSubtitleEnabled.checked = defaults.showSubtitle !== false;
    }
    if (this.inputHeroSubtitle) this.inputHeroSubtitle.value = defaults.subtitle || '';
    this.autoTitleSize = true;
    if (this.inputHeroSize) this.inputHeroSize.value = String(Math.round(this._defaultTitleSize()));
    this._syncSubtitleToggle();
    this._syncCopySizeLabel();
  }

  openCopyModal() {
    if (this.shared || !this.copyModal) return;
    this.copyReturn = this.settingsOpen ? this.btnSettings : this.btnCopyEdit;
    this.setSettingsOpen(false);
    if (this.editingGreeting) this._finishEditGreeting(true);
    if (this.editingSubtitle) this._finishEditSubtitle(true);
    this.cancelIntroPoetry();
    if (this.copyModalScene) this.copyModalScene.textContent = this._atmosphere().fullName;
    if (this.inputHeroTitle) this.inputHeroTitle.value = this.savedGreeting || '';
    if (this.inputHeroSubtitleEnabled) this.inputHeroSubtitleEnabled.checked = Boolean(this.showSubtitle);
    if (this.inputHeroSubtitle) this.inputHeroSubtitle.value = this.subtitle || '';
    this.autoTitleSize = this.titleSize == null;
    if (this.inputHeroSize) {
      this.inputHeroSize.value = String(Math.round(clampNumber(Number.isFinite(this.titleSize) ? this.titleSize : this._defaultTitleSize(), TITLE_SIZE_MIN, TITLE_SIZE_MAX)));
    }
    this._syncSubtitleToggle();
    this._syncCopySizeLabel();
    this.copyModal.classList.remove('hidden');
    this.inputHeroTitle?.focus();
    this.inputHeroTitle?.select?.();
  }

  closeCopyModal() {
    this.copyModal?.classList.add('hidden');
    this.copyReturn?.focus({ preventScroll: true });
  }

  _saveCopy() {
    if (this.shared || !this.copyModal) return;
    const title = (this.inputHeroTitle?.value || '').trim() || this._defaultGreeting();
    const subtitle = (this.inputHeroSubtitle?.value || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    const showSubtitle = this.inputHeroSubtitleEnabled
      ? Boolean(this.inputHeroSubtitleEnabled.checked)
      : Boolean(this.showSubtitle);
    const rawSize = Number.parseFloat(this.inputHeroSize?.value);
    const size = Math.round(
      clampNumber(Number.isFinite(rawSize) ? rawSize : this._defaultTitleSize(), TITLE_SIZE_MIN, TITLE_SIZE_MAX)
    );
    this.savedGreeting = title;
    this.subtitle = subtitle;
    this.showSubtitle = showSubtitle;
    this.titleSize = this.autoTitleSize ? null : size;
    try {
      localStorage.setItem(this._greetingKey(), title);
      localStorage.setItem(this._subtitleKey(), subtitle);
      localStorage.setItem(this._subtitleEnabledKey(), showSubtitle ? '1' : '0');
      if (this.autoTitleSize) localStorage.removeItem(this._titleSizeKey());
      else localStorage.setItem(this._titleSizeKey(), String(size));
      if (this.atmosphereId === 'christmas') {
        localStorage.setItem(GREETING_STORAGE_KEY, title);
      }
    } catch {
      // 忽略本地存储异常
    }
    this._applyHeroCopy();
    this.closeCopyModal();
    this._showToast('已保存当前场景的文案');
  }

  _getBlessingChars(blessing = this.blessing) {
    const fallbackFirework = this._defaultFireworkText?.() || '圣诞快乐';
    const text = [blessing?.to, ...(blessing?.lines || []), blessing?.sender, blessing?.fireworkText || fallbackFirework]
      .join('')
      .replace(/\s+/g, '');
    return Array.from(new Set(text));
  }

  _preloadBlessingFonts(blessing = this.blessing) {
    const chars = this._getBlessingChars(blessing);
    const key = chars.join('');
    if (!key || !document.fonts?.load) {
      return Promise.resolve(false);
    }
    if (this._fontPreloadKey === key && this._fontPreloadPromise) {
      return this._fontPreloadPromise;
    }

    const promise = Promise.all(chars.map((ch) => document.fonts.load('400 24px "Long Cang"', ch)))
      .then((results) => {
        const faces = new Set();
        for (const list of results) {
          for (const face of list || []) {
            faces.add(face);
          }
        }
        const allLoaded = faces.size > 0 && Array.from(faces).every((face) => face.status === 'loaded');
        if (!allLoaded && this._fontPreloadPromise === promise) {
          this._fontPreloadKey = '';
          this._fontPreloadPromise = null;
        }
        return allLoaded;
      })
      .catch(() => {
        if (this._fontPreloadPromise === promise) {
          this._fontPreloadKey = '';
          this._fontPreloadPromise = null;
        }
        return false;
      });

    this._fontPreloadKey = key;
    this._fontPreloadPromise = promise;
    return promise;
  }

  _waitForBlessingFonts(blessing, timeoutMs = 2200) {
    const preload = this._preloadBlessingFonts(blessing);
    return new Promise((resolve) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(false);
        }
      }, timeoutMs);

      preload.then((ready) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(ready);
        }
      });
    });
  }

  cancelIntroPoetry() {
    if (!this.plainFireworksActive) this.finale.cancel();
    if (!this.experience.fireworkCountdown) this.experience.cancelCountdown();
    this._clearIntroPoetry();
    this._setOpeningPlaying(false);
  }

  _clearIntroPoetry() {
    this.poetryRunId += 1;
    for (const id of this.poetryTimers) {
      clearTimeout(id);
    }
    this.poetryTimers = [];
    globalThis.document?.body?.classList.remove('poetry-playing');
    if (!this.introPoetry) return;
    this.introPoetry.classList.add('hidden');
    this.introPoetry.classList.remove('is-visible', 'is-fading');
    this.poetryToEl.textContent = '';
    this.poetryLinesEl.innerHTML = '';
  }

  _setOpeningPlaying(playing) {
    if (Boolean(this.openingPlaying) === playing) return;
    this.openingPlaying = playing;
    this.onOpeningPlaybackChange?.();
  }

  async playIntroPoetry() {
    if (
      !this.introPoetry ||
      this.experience.mode !== 'TREE' ||
      this.experience.photoFireworks.playing ||
      !this.blessingModal.classList.contains('hidden')
    ) {
      return;
    }
    this.cancelIntroPoetry();
    this._setOpeningPlaying(true);
    const runId = this.poetryRunId;

    const preloadPromise = this._preloadBlessingFonts(this.blessing);
    const fontReady = await this._waitForBlessingFonts(this.blessing, 2200);
    if (runId !== this.poetryRunId || !this.introPoetry) return;

    this.introPoetry.classList.toggle('poetry-font-ready', fontReady);
    if (!fontReady) {
      preloadPromise.then((ready) => {
        if (
          ready &&
          runId === this.poetryRunId &&
          this.introPoetry &&
          !this.introPoetry.classList.contains('hidden') &&
          !this.introPoetry.classList.contains('is-fading')
        ) {
          this.introPoetry.classList.add('poetry-font-ready');
        }
      });
    }

    const schedule = (fn, delay) => {
      const id = setTimeout(fn, delay);
      this.poetryTimers.push(id);
      return id;
    };

    globalThis.document?.body?.classList.add('poetry-playing');
    this.introPoetry.classList.remove('hidden', 'is-fading');
    requestAnimationFrame(() => {
      if (runId === this.poetryRunId) this.introPoetry.classList.add('is-visible');
    });

    // 祝福语逐字打印
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';

    let t = 80;
    let lastCharacterAt = t;
    this.poetryToEl.textContent = this.blessing.to || '';

    (this.blessing.lines || []).forEach((lineText) => {
      const lineDiv = document.createElement('div');
      lineDiv.className = 'poetry-line';
      this.poetryLinesEl.appendChild(lineDiv);

      const chars = Array.from(lineText);
      if (!chars.length) {
        t += 90;
        return;
      }
      chars.forEach((_, ci) => {
        schedule(() => {
          lineDiv.textContent = chars.slice(0, ci + 1).join('');
          lineDiv.appendChild(cursor);
        }, t);
        t += 38;
      });
      lastCharacterAt = t - 38;
      t += 120;
    });

    // 最后一个字出现后淡出 3 秒，再检查是否有内容可播放。
    schedule(() => {
      cursor.remove();
      this.introPoetry.classList.add('is-fading');
      this.introPoetry.classList.remove('is-visible');
      schedule(async () => {
        this._clearIntroPoetry();
        if (!this._hasCustomBlessing()) {
          const finaleRunId = this.poetryRunId;
          await this.storedPhotosReady;
          if (finaleRunId !== this.poetryRunId) return;
          if (this.experience.mode !== 'TREE' || !this.experience.photoWall.items.some((photo) => photo.dataUrl)) {
            this._setOpeningPlaying(false);
            return;
          }
        }
        this.finale.play(this.blessing, () => {
          if (this.experience.mode === 'TREE') this.experience.startPhotoFireworks();
          this._setOpeningPlaying(false);
        }, { defaultText: this._defaultFireworkText?.() || '圣诞快乐' });
      }, 3000);
    }, lastCharacterAt);
  }

  /** 未指定字号时，按当前画布尺寸计算。 */
  _defaultTitleSize(atmosphereId = this.atmosphereId) {
    const width = this.experience?.canvas?.clientWidth || window.innerWidth || 1440;
    const height = this.experience?.canvas?.clientHeight || window.innerHeight || 900;
    const atmosphere = getAtmosphere(atmosphereId || 'christmas');
    const factor = atmosphere.titleFactor || 1;
    if (width <= 860) {
      const short = height <= 720;
      let base;
      if (atmosphere.id === 'spring') {
        base = short ? clampNumber(width * 0.108, 36, 54) : clampNumber(width * 0.128, 42, 64);
      } else if (atmosphere.id === 'meteor') {
        base = short ? clampNumber(width * 0.094, 31, 46) : clampNumber(width * 0.106, 35, 52);
      } else {
        base = short ? clampNumber(width * 0.102, 34, 50) : clampNumber(width * 0.114, 38, 58);
      }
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
    const el = this.greetingEl;
    const preferred = Math.round(clampNumber(size, TITLE_SIZE_MIN, TITLE_SIZE_MAX));
    el.style.fontSize = preferred + 'px';
    if (this.editingGreeting || !el.offsetHeight) return;

    // Fit after font swaps and rotation, without changing the stored preference.
    const height = this.experience.canvas.clientHeight || window.innerHeight;
    const width = this.experience.canvas.clientWidth || window.innerWidth;
    const portrait = width <= 860 && height > 540 && !document.body.classList.contains('landscape-rotated');
    const budget = portrait ? Math.max(60, height * 0.095) : height * 0.34;
    const limit = portrait && this.savedGreeting.length <= 18 ? Math.min(budget, preferred * 1.33) : budget;
    const fits = () => el.offsetHeight <= limit && el.scrollWidth <= el.clientWidth + 1;
    if (fits()) return;
    let low = 14;
    let high = preferred;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      el.style.fontSize = mid + 'px';
      if (fits()) low = mid;
      else high = mid - 1;
    }
    el.style.fontSize = low + 'px';
  }

  _applySubtitle() {
    if (!this.heroSubtitle) return;
    const value = this.subtitle || '';
    if (this.heroSubtitle.textContent !== value) this.heroSubtitle.textContent = value;
    const visible = Boolean(this.showSubtitle) && Boolean(value);
    this.heroSubtitle.classList.toggle('is-empty', !visible);
    this.heroSubtitle.setAttribute('aria-hidden', String(!visible));
  }

  _syncDefaultTitle() {
    const scene = this._atmosphere();
    document.body.classList.toggle('hide-greeting', Boolean(scene.hideGreeting && this.savedGreeting === scene.greeting));
  }

  _applyHeroCopy() {
    this._syncDefaultTitle();
    if (this.greetingEl) this.greetingEl.textContent = this.savedGreeting;
    this._applySubtitle();
    this._applyTitleSize();
  }

  _initGreeting() {
    this._applyHeroCopy();
  }

  _initAtmosphereTabs() {
    if (!this.atmosphereGroup) return;
    this.atmosphereGroup.innerHTML = '';
    this.atmosphereGroup.addEventListener('keydown', event => {
      if (this.shared || event.altKey || event.metaKey || event.ctrlKey) return;
      const index = ATMOSPHERE_ORDER.indexOf(event.target.dataset.atmosphereId);
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      const columns = getComputedStyle(this.atmosphereGroup).gridTemplateColumns.split(' ').length;
      const target = sceneTabTarget(index, columns, event.key);
      if (!target) return;
      event.preventDefault();
      this.switchAtmosphere(target);
      this.atmosphereButtons.get(target).focus({ preventScroll: true });
    });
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
        `<span class="atmo-text"><strong>${atmosphere.name}</strong></span>`;
      btn.addEventListener('click', () => this.switchAtmosphere(id));
      this.atmosphereGroup.appendChild(btn);
      this.atmosphereButtons.set(id, btn);
    }
  }

  _initBrandTiles() {
    if (!this.brandGroup) return;
    this.brandGroup.innerHTML = '';
    const order = ['none', ...BRAND_ORDER];
    for (const id of order) {
      const brand = id === 'none' ? BRAND_NONE : getBrand(id);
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
    this.brandGroup.addEventListener(
      'wheel',
      (event) => {
        if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
        this.brandGroup.scrollLeft += event.deltaY;
        event.preventDefault();
      },
      { passive: false }
    );
    window.addEventListener('resize', () => {
      this._updateBrandArrows();
      this._revealActiveBrand(false);
    });
    requestAnimationFrame(() => {
      this._updateBrandArrows();
      this._revealActiveBrand(false);
    });
  }

  _initSettingsAccordion() {
    const groups = [...document.querySelectorAll('#settings-panel .settings-group.settings-accordion')];
    groups.forEach((section, index) => {
      const title = section.querySelector('.group-title');
      if (!title) return;
      title.setAttribute('role', 'button');
      title.setAttribute('tabindex', '0');
      title.setAttribute('aria-expanded', String(index === 0));
      section.classList.toggle('is-open', index === 0);
      const toggle = () => {
        const willOpen = !section.classList.contains('is-open');
        groups.forEach((other) => {
          other.classList.remove('is-open');
          const otherTitle = other.querySelector('.group-title');
          if (otherTitle) otherTitle.setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          section.classList.add('is-open');
          title.setAttribute('aria-expanded', 'true');
        }
      };
      title.addEventListener('click', toggle);
      title.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggle();
        }
      });
    });
  }

  _initThemeSwatches() {
    if (!this.themeGroup) return;
    this.themeGroup.innerHTML = '';
    const toRgb = (entry) => `rgb(${entry.map((v) => Math.max(0, Math.min(255, Math.round(v * 92)))).join(',')})`;
    for (const id of THEME_PICKER_ORDER) {
      const theme = THEMES[id];
      if (!theme) continue;
      const palette = theme.palette || [];
      const swatchA = palette[0] ? toRgb(palette[0]) : theme.accent;
      const swatchB = palette[1] ? toRgb(palette[1]) : theme.textColor || theme.accent;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-swatch';
      btn.dataset.themeId = id;
      btn.title = `切换为${theme.name || id}配色`;
      btn.setAttribute('aria-label', `切换为${theme.name || id}配色`);
      btn.setAttribute('aria-pressed', 'false');
      btn.innerHTML =
        `<span class="theme-dot" style="--swatch-a:${swatchA};--swatch-b:${swatchB}"></span>` +
        `<span class="theme-name">${theme.name || id}</span>`;
      btn.addEventListener('click', () => this.switchTheme(id));
      this.themeGroup.appendChild(btn);
      this.themeButtons.set(id, btn);
    }
  }

  _loadDeliveryLogoMode() {
    return 'mark';
  }

  _initBrandPicker() {
    if (!this.brandPickerList) return;
    this.brandPickerList.innerHTML = '';
    const makeButton = (id) => {
      const brand = id === 'none' ? BRAND_NONE : getBrand(id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'brand-picker-item';
      btn.dataset.brandId = id;
      btn.innerHTML = `${brandMarkSvg(brand, 'brand-mark')}<span>${id === 'none' ? '无车标' : brand.name}</span>`;
      btn.addEventListener('click', () => {
        this.switchBrand(id);
        this.closeBrandPicker();
      });
      this.brandPickerButtons.set(id, btn);
      return btn;
    };
    const addSection = (title, ids, extraClass = '') => {
      const section = document.createElement('section');
      section.className = `brand-picker-group ${extraClass}`.trim();
      if (title) {
        const heading = document.createElement('h3');
        heading.className = 'brand-picker-group-title';
        heading.textContent = title;
        section.appendChild(heading);
      }
      const grid = document.createElement('div');
      grid.className = 'brand-picker-grid';
      for (const id of ids) grid.appendChild(makeButton(id));
      section.appendChild(grid);
      this.brandPickerList.appendChild(section);
    };
    addSection('', ['none'], 'brand-picker-none');
    for (const group of BRAND_GROUPS) addSection(group.name, group.ids);
  }

  openBrandPicker() {
    this.setSettingsOpen(false);
    this._syncDeckHeight?.();
    this.brandPickerMenu?.classList.remove('hidden');
    this.brandPickerTrigger?.setAttribute('aria-expanded', 'true');
    this.brandPickerButtons.get(this.brandId)?.focus();
  }

  closeBrandPicker() {
    const restoreFocus = this.brandPickerMenu?.contains(document.activeElement);
    if (restoreFocus) this.brandPickerTrigger?.focus({ preventScroll: true });
    this.brandPickerMenu?.classList.add('hidden');
    this.brandPickerTrigger?.setAttribute('aria-expanded', 'false');
  }

  toggleBrandPicker() {
    if (!this.brandPickerMenu) return;
    if (this.brandPickerMenu.classList.contains('hidden')) this.openBrandPicker();
    else this.closeBrandPicker();
  }

  _initSolarTerms() {
    if (!this.solarBody) return;
    this.solarBody.innerHTML = '';
    const festivalSection = document.createElement('section');
    festivalSection.className = 'solar-season';
    const festivalGrid = document.createElement('div');
    festivalGrid.className = 'solar-grid';
    for (const festival of FESTIVALS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'solar-term-btn';
      btn.dataset.termId = festival.id;
      btn.title = `${festival.name} · ${festival.chip}`;
      btn.setAttribute('aria-label', `切换到${festival.name}场景`);
      btn.setAttribute('aria-pressed', 'false');
      btn.innerHTML = `<strong>${festival.name}</strong><small>${festival.greeting}</small>`;
      btn.addEventListener('click', () => {
        this.closeSolarModal();
        this.switchAtmosphere(festival.id);
      });
      festivalGrid.appendChild(btn);
      this.solarButtons.set(festival.id, btn);
    }
    festivalSection.appendChild(festivalGrid);
    this.solarBody.appendChild(festivalSection);
  }

  openSolarModal() {
    if (!this.solarModal || this.shared) return;
    this.setSettingsOpen(false);
    this.closeBrandPicker();
    this.solarModal.classList.remove('hidden');
    this.solarModal.setAttribute('aria-hidden', 'false');
    this.btnSolarTerms?.setAttribute('aria-expanded', 'true');
    this.syncSolarUI();
    (this.solarButtons.get(this.atmosphereId) || this.btnSolarClose)?.focus();
  }

  closeSolarModal() {
    if (this.solarModal?.contains(document.activeElement)) this.btnSolarTerms?.focus({ preventScroll: true });
    this.solarModal?.classList.add('hidden');
    this.solarModal?.setAttribute('aria-hidden', 'true');
    this.btnSolarTerms?.setAttribute('aria-expanded', 'false');
  }

  syncSolarUI() {
    const atmosphere = this._atmosphere();
    const solarActive = Boolean(atmosphere.solar || atmosphere.festival);
    this.btnSolarTerms?.classList.toggle('active', solarActive);
    for (const [id, btn] of this.solarButtons) {
      const active = id === this.atmosphereId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
  }

  _loadDeliveryCenterMode() {
    try {
      return localStorage.getItem(DELIVERY_CENTER_STORAGE_KEY) === 'logo' ? 'logo' : 'text';
    } catch {
      return 'text';
    }
  }

  _loadDeliveryCenterLines() {
    try {
      const raw = localStorage.getItem(DELIVERY_TEXT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return [0, 1].map((index) => String(parsed[index] ?? DELIVERY_TEXT_DEFAULTS[index]).slice(0, 8));
        }
      }
    } catch {
      // 忽略本地存储异常
    }
    return [...DELIVERY_TEXT_DEFAULTS];
  }

  _saveDeliveryCenterLines() {
    try {
      localStorage.setItem(DELIVERY_TEXT_STORAGE_KEY, JSON.stringify(this.deliveryCenterLines));
    } catch {
      // 忽略本地存储异常
    }
  }

  _initDeliveryCenter() {
    for (const btn of this.deliveryModeButtons) {
      btn.addEventListener('click', () => this.switchDeliveryCenterMode(btn.dataset.deliveryMode));
    }
    this.deliveryLineInputs.forEach((input, index) => {
      input.value = this.deliveryCenterLines[index] || '';
      input.addEventListener('input', () => {
        this.deliveryCenterLines[index] = input.value.slice(0, 8);
        this._saveDeliveryCenterLines();
        this._renderDeliveryText();
      });
    });
    this._renderDeliveryText();
  }

  _renderDeliveryText() {
    if (!this.deliveryBlessing) return;
    const lines = [0, 1].map((index) => String(this.deliveryCenterLines[index] ?? ''));
    lines.forEach((text, lineIndex) => {
      const el = this.deliveryBlessingLineEls[lineIndex];
      if (!el) return;
      el.innerHTML = '';
      el.classList.toggle('is-empty', !text);
      [...text].forEach((char, index) => {
        const span = document.createElement('span');
        span.className = 'delivery-char';
        const palette = DELIVERY_CHAR_PALETTES[(index + lineIndex * 2) % DELIVERY_CHAR_PALETTES.length];
        span.style.setProperty('--char-a', palette[0]);
        span.style.setProperty('--char-b', palette[1]);
        span.style.setProperty('--char-c', palette[2]);
        span.style.animationDelay = `${lineIndex * 130 + index * 65}ms`;
        span.textContent = char === ' ' ? '\u00a0' : char;
        el.appendChild(span);
      });
    });
    this._layoutDeliveryTextSize();
  }

  _renderFestivalArt(atmosphere) {
    if (!this.festivalArt) return;
    const palette = Array.isArray(atmosphere.fxColors) && atmosphere.fxColors.length
      ? atmosphere.fxColors
      : ['#fff3d6'];
    this.festivalArt.style.setProperty('--art-a', palette[0] || '#fff3d6');
    this.festivalArt.style.setProperty('--art-b', palette[1] || palette[0] || '#ffd37a');
    this.festivalArt.style.setProperty('--art-c', palette[2] || palette[0] || '#8fe8ff');
    this.festivalArt.style.setProperty('--art-d', palette[3] || palette[1] || '#ff9d6b');
    if (this.festivalArtIcon) this.festivalArtIcon.innerHTML = FESTIVAL_ART[atmosphere.id] || '';
    if (!this.festivalArtName) return;
    const name = atmosphere.festivalName || atmosphere.name || '';
    this.festivalArtName.innerHTML = '';
    [...name].forEach((char, index) => {
      const span = document.createElement('span');
      span.className = 'festival-art-char';
      span.style.setProperty('--char-a', palette[index % palette.length]);
      span.style.setProperty('--char-b', palette[(index + 1) % palette.length]);
      span.style.setProperty('--char-c', palette[(index + 2) % palette.length]);
      span.style.animationDelay = `${index * 85}ms`;
      span.textContent = char;
      this.festivalArtName.appendChild(span);
    });
  }

  _layoutDeliveryTextSize() {
    if (!this.deliveryBlessing) return;
    const lines = [0, 1].map((index) => String(this.deliveryCenterLines[index] ?? ''));
    const maxChars = Math.max(1, ...lines.map((line) => [...line].length));
    const width = window.innerWidth || 1440;
    const height = window.innerHeight || 900;
    const size = Math.max(40, Math.min(164, (width * 0.88) / (maxChars * 1.05), height * 0.26));
    this.deliveryBlessing.style.setProperty('--delivery-char-size', `${size}px`);
  }

  syncDeliveryCenterUI() {
    for (const btn of this.deliveryModeButtons) {
      const active = btn.dataset.deliveryMode === this.deliveryCenterMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    this.deliveryLineInputs.forEach((input, index) => {
      if (document.activeElement !== input) input.value = this.deliveryCenterLines[index] || '';
    });
    this._layoutDeliveryTextSize();
  }

  switchDeliveryCenterMode(mode) {
    if (this.shared) return;
    const next = mode === 'logo' ? 'logo' : 'text';
    if (next === this.deliveryCenterMode) return;
    this.deliveryCenterMode = next;
    try {
      localStorage.setItem(DELIVERY_CENTER_STORAGE_KEY, next);
    } catch {
      // 忽略本地存储异常
    }
    if (this.atmosphereId === 'delivery' && next === 'logo' && this.brandId === 'none') {
      this.switchBrand('zeekr');
    }
    this.syncDeliveryCenterUI();
    this.applyAtmosphereUI();
    this.sound?.playSfx?.('theme');
    this._showToast(next === 'text' ? '提车中心：祝福大字' : '提车中心：品牌车标', 2200);
  }

  _initDeliveryLogoButtons() {
    for (const btn of this.deliveryLogoGroup?.querySelectorAll('[data-logo-mode]') || []) {
      const mode = btn.dataset.logoMode === 'wordmark' ? 'wordmark' : 'mark';
      btn.addEventListener('click', () => this.switchDeliveryLogoMode(mode));
      this.deliveryLogoButtons.set(mode, btn);
    }
  }

  syncDeliveryLogoUI() {
    const visible = this.atmosphereId === 'delivery' && !this.shared;
    this.deliveryLogoGroup?.classList.toggle('hidden', !visible);
    for (const [mode, btn] of this.deliveryLogoButtons) {
      const active = mode === this.deliveryLogoMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
  }

  switchDeliveryLogoMode(mode) {
    if (this.shared) return;
    const next = mode === 'wordmark' ? 'wordmark' : 'mark';
    if (next === this.deliveryLogoMode) return;
    this.deliveryLogoMode = next;
    try {
      localStorage.setItem(DELIVERY_LOGO_STORAGE_KEY, next);
    } catch {
      // 忽略本地存储异常
    }
    this.experience.setDeliveryLogoMode?.(next);
    this.syncDeliveryLogoUI();
    this.sound?.playSfx?.('theme');
    this._showToast(next === 'wordmark' ? '提车中心：文字车标' : '提车中心：图形车标', 2200);
  }

  _themeKey(atmosphereId = this.atmosphereId) {
    return `${THEME_STORAGE_PREFIX}${atmosphereId}`;
  }

  _loadTheme(atmosphereId = this.atmosphereId) {
    try {
      const value = localStorage.getItem(this._themeKey(atmosphereId));
      return THEMES[value] ? value : null;
    } catch {
      return null;
    }
  }

  _saveTheme(themeId, atmosphereId = this.atmosphereId) {
    try {
      localStorage.setItem(this._themeKey(atmosphereId), themeId);
    } catch {
      // 忽略本地存储异常
    }
  }

  syncThemeUI() {
    const active = this.experience.themeId || this._atmosphere().themeId;
    for (const [id, btn] of this.themeButtons) {
      const selected = id === active;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-pressed', String(selected));
    }
  }

  switchTheme(themeId) {
    if (this.shared || !THEMES[themeId]) return;
    if (this.experience.themeId === themeId) return;
    this.experience.setTheme(themeId);
    this._saveTheme(themeId);
    this.applyAtmosphereUI();
    this.syncThemeUI();
    this.sound?.playSfx?.('theme');
    this._showToast(`已切换为「${THEMES[themeId].name || themeId}」配色`, 2200);
  }

  _loadTextHidden() {
    try {
      return localStorage.getItem(TEXT_HIDDEN_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  _applyTextHidden(hidden) {
    this.textHidden = Boolean(hidden);
    document.body.classList.toggle('text-hidden', this.textHidden);
    if (this.btnTextHide) {
      this.btnTextHide.classList.toggle('active', this.textHidden);
      this.btnTextHide.setAttribute('aria-pressed', String(this.textHidden));
      this.btnTextHide.title = this.textHidden ? '显示屏幕文字' : '隐藏屏幕文字';
      this.btnTextHide.setAttribute('aria-label', this.textHidden ? '显示屏幕文字' : '隐藏屏幕文字');
    }
    try {
      localStorage.setItem(TEXT_HIDDEN_STORAGE_KEY, this.textHidden ? '1' : '0');
    } catch {
      // 忽略本地存储异常
    }
  }

  _toggleTextHidden() {
    this._applyTextHidden(!this.textHidden);
    this.sound?.playSfx?.('theme');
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
    this.brandGroup.scrollTo({
      left: Math.max(0, target),
      behavior: smooth ? 'smooth' : 'auto',
    });
  }

  _initDockPanels() {
    // 面板提升到顶层，避免被 dock 的 transform/backdrop-filter 形成固定定位包含块。
    if (this.brandPickerMenu && this.brandPickerMenu.parentElement !== document.body) {
      document.body.appendChild(this.brandPickerMenu);
    }
  }

  _initDeckMetrics() {
    this.deckEl = this.deckEl || document.querySelector('.control-deck');
    if (!this.deckEl) return;
    this._syncDeckHeight = () => {
      if (!this.deckEl) return;
      const rect = this.deckEl.getBoundingClientRect();
      const height = this.deckEl.offsetHeight || rect.height || 0;
      if (height > 0) document.documentElement.style.setProperty('--deck-h', `${height}px`);
      if (rect.width > 0) {
        const utilityRect = this.utilityBar?.getBoundingClientRect();
        const panelTop = utilityRect && utilityRect.height > 0 ? Math.min(rect.top, utilityRect.top) : rect.top;
        document.documentElement.style.setProperty('--dock-w', `${rect.width}px`);
        document.documentElement.style.setProperty('--dock-left', `${rect.left}px`);
        document.documentElement.style.setProperty('--dock-popover-bottom', `${window.innerHeight - panelTop + 10}px`);
      }
    };
    this._syncDeckHeight();
    if (typeof ResizeObserver === 'function') {
      this._deckResizeObserver = new ResizeObserver(() => this._syncDeckHeight());
      this._deckResizeObserver.observe(this.deckEl);
      if (this.utilityBar) this._deckResizeObserver.observe(this.utilityBar);
    }
    window.addEventListener('resize', this._syncDeckHeight);
  }

  _initHintText() {
    this._hintTipTimer = 0;
    this._autoplayHintActive = false;
    this._updateHintText = () => {
      this.viewportW = this.experience.canvas.clientWidth || window.innerWidth;
      this.viewportH = this.experience.canvas.clientHeight || window.innerHeight;
      if (!this.hintEl || this.hintEl.classList.contains('is-toast')) return;
      const compact = this.experience.mobile || this.viewportW <= 820;
      if (this.experience.carDisplay) {
        this.hintEl.textContent = '单指旋转 · 双指缩放 · 点击撒星光 · 底部切换场景';
      } else if (compact) {
        this.hintEl.textContent = '单指旋转 · 双指缩放 · 点击撒星光';
      } else {
        this.hintEl.textContent =
          '拖动旋转　·　滚轮缩放　·　点击撒星光　·　空格暂停';
      }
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
    this.atmosphereChip.textContent = formatAtmosphereChip(this.atmosphereId || 'christmas');
  }

  _startChipTicker() {
    this._updateAtmosphereChip();
    window.clearInterval(this.chipTimer);
    this.chipTimer = window.setInterval(() => this._updateAtmosphereChip(), 1000);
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
    document.body.dataset.greetingFont = atmosphere.greetingFont || 'script';
    document.body.classList.toggle('solar-mode', Boolean(atmosphere.solar));
    const deliveryTextMode = atmosphere.id === 'delivery' && this.deliveryCenterMode === 'text';
    document.body.classList.toggle('delivery-text-mode', deliveryTextMode);
    this.experience.setDeliveryCenterMode?.(deliveryTextMode ? 'text' : 'logo');
    if (deliveryTextMode) this._renderDeliveryText();
    const festivalArtMode = Boolean(atmosphere.festival);
    document.body.classList.toggle('festival-art-mode', festivalArtMode);
    if (festivalArtMode) this._renderFestivalArt(atmosphere);
    this._syncDefaultTitle();
    if (atmosphere.solar) document.body.dataset.season = atmosphere.season;
    else delete document.body.dataset.season;
    if (this.solarWatermark) this.solarWatermark.textContent = atmosphere.solar ? (atmosphere.solarTerm || atmosphere.name) : '';
    if (this.atmosphereEyebrow) this.atmosphereEyebrow.textContent = atmosphere.eyebrow;
    this._updateAtmosphereChip();
    this.syncSolarUI();
    for (const [id, btn] of this.atmosphereButtons) {
      const active = id === this.atmosphereId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active || (atmosphere.festival && id === ATMOSPHERE_ORDER[0]) ? 0 : -1;
    }
    this._applyTitleSize();
  }

  syncBrandUI() {
    document.body.dataset.brand = this.brandId;
    for (const [id, btn] of this.brandButtons) {
      const active = id === this.brandId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    const activeBrand = getBrand(this.brandId);
    if (this.brandPickerMark) this.brandPickerMark.innerHTML = brandMarkSvg(activeBrand, 'brand-mark');
    this.brandPickerTrigger?.setAttribute('aria-label', '选择车标，当前为' + activeBrand.name);
    if (this.brandPickerName) this.brandPickerName.textContent = this.brandId === 'none' ? '选择车标' : activeBrand.name;
    for (const [id, btn] of this.brandPickerButtons) {
      const active = id === this.brandId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }
    this._revealActiveBrand();
    requestAnimationFrame(() => this._updateBrandArrows());
  }

  switchAtmosphere(atmosphereId) {
    if (this.shared || !ATMOSPHERES[atmosphereId] || atmosphereId === this.atmosphereId) return;
    this.closeSolarModal();
    if (this.editingGreeting) this._finishEditGreeting(true);
    if (this.editingSubtitle) this._finishEditSubtitle(true);
    this.cancelIntroPoetry();
    if (this.experience.photoFireworks?.playing) this.experience.photoFireworks.stop();
    this.atmosphereId = atmosphereId;
    try {
      localStorage.setItem(ATMOSPHERE_STORAGE_KEY, atmosphereId);
    } catch {
      // 忽略本地存储异常
    }
    // 提车默认显示车型 Logo，而不是通用汽车图形。
    if (atmosphereId === 'delivery' && this.brandId === 'none' && this.deliveryCenterMode === 'logo') {
      this.brandId = 'zeekr';
      try {
        localStorage.setItem(BRAND_STORAGE_KEY, 'zeekr');
      } catch {
        // 忽略本地存储异常
      }
      this.experience.setBrand('zeekr');
    }
    this.experience.setAtmosphere(atmosphereId);
    this.syncBrandUI();
    const savedTheme = this._loadTheme(atmosphereId);
    const defaultTheme = getAtmosphere(atmosphereId).themeId;
    if (savedTheme && savedTheme !== defaultTheme) this.experience.setTheme(savedTheme);
    this.sound?.setAtmosphere?.(atmosphereId);
    this.fx?.setAtmosphere?.(atmosphereId, getAtmosphere(atmosphereId).fxColors);
    this.savedGreeting = this._loadGreeting(atmosphereId);
    this.subtitle = this._loadSubtitle(atmosphereId);
    this.showSubtitle = this._loadShowSubtitle(atmosphereId);
    this.titleSize = this._loadTitleSize(atmosphereId);
    this._initGreeting();
    this.blessing = this._loadBlessing(atmosphereId);
    this.applyAtmosphereUI();
    this.syncThemeUI();
    this.syncDeliveryLogoUI();
    this.syncSoundUI();
    this._syncGreetingVisibility();
    this.sound?.playSfx?.('theme');
    const sceneToasts = {
      newyear: '新年烟花已点亮 · 抬头看夜空',
      meteor: '流星雨降临 · 记得闭眼许愿',
      birthday: '生日派对已点亮 · 记得许愿',
      delivery: '提车大吉 · 一路平安',
      anniversary: '纪念日快乐 · 岁岁年年',
      proposal: '以爱之名 · 共赴余生',
    };
    this._showToast(sceneToasts[atmosphereId] || `已切换至「${getAtmosphere(atmosphereId).fullName}」`, 3000);
  }

  switchBrand(brandId) {
    if (this.shared) return;
    const brand = getBrand(brandId);
    if (brand.id === this.brandId) return;
    this.brandId = brand.id;
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, brand.id);
    } catch {
      // 忽略本地存储异常
    }
    this.experience.setBrand(brand.id);
    this.syncBrandUI();
    const logoCenterpiece = this._atmosphere().centerpiece === 'logo';
    if (brand.id === 'none') {
      this._showToast(logoCenterpiece ? '已隐藏车标' : '已隐藏车标 · 恢复场景原始顶部', 2400);
      this.sound?.playSfx?.('gather');
    } else {
      if (!logoCenterpiece) {
        this.experience.brandLogo?.triggerPulse?.();
        this.experience.triggerSparkAtNDC?.(0, 0.78);
      }
      this.sound?.playSfx?.('theme');
      this._showToast(logoCenterpiece ? `已切换「${brand.name}」图形车标` : `已点亮「${brand.name}」车标`, 2600);
    }
    this.closeBrandPicker();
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
    const isFocus = this.experience.mode === 'FOCUS';
    const hideGreeting = isScatter || isFocus;
    this._syncGreetingVisibility();
    if (hideGreeting && this.openingPlaying) {
      this.cancelIntroPoetry();
    }
    if (this.modeLabel) this.modeLabel.textContent = isScatter ? '聚合成树' : '星云散开';
    this.btnMode?.classList.toggle('active', hideGreeting);
  }

  _syncGreetingVisibility() {
    if (!this.greetingEl) return;
    const hidden = this.experience.mode !== 'TREE' || this.experience.photoFireworks?.hasPhotos;
    if (hidden && this.editingGreeting) this._finishEditGreeting(true);
    if (hidden && this.editingSubtitle) this._finishEditSubtitle(true);
    this.greetingEl.inert = hidden;
    this.greetingEl.classList.toggle('greeting-hidden', hidden);
    this.heroCopy?.classList.toggle('copy-hidden', hidden);
  }

  updateStatus({ count, ms, mode, theme, fps }) {
    if (!this.statusEl) return;
    const modeText = mode === 'SCATTER' ? '星云态' : mode === 'FOCUS' ? '照片聚焦' : '星河树';
    const atmosphere = this._atmosphere();
    const brand = getBrand(this.brandId);
    const brandPart = brand.id === 'none' ? '' : ` · ${brand.name}`;
    const fpsPart = fps ? ` · ${fps} FPS` : '';
    const timePart = ms !== undefined ? ` · ${ms} ms` : '';
    this.statusEl.textContent = `${count.toLocaleString()} 粒子 · ${theme || atmosphere.name} · ${atmosphere.name}${brandPart} · ${modeText}${fpsPart}${timePart}`;
  }

  syncPhotoFireworksUI(playing, failed) {
    if (this.btnPhotoFireworks) {
      this.btnPhotoFireworks.classList.toggle('active', playing);
      this.btnPhotoFireworks.setAttribute('aria-pressed', String(playing));
    }
    if (this.btnPhotoFireworksLabel) {
      this.btnPhotoFireworksLabel.textContent = playing ? '停止烟花' : '烟花秀';
    }
    this._syncGreetingVisibility();
    if (!playing && this.plainFireworksActive) {
      this.plainFireworksActive = false;
      this.finale.cancel();
    }
    if (failed) {
      this.openPhotoModal();
      this._setPhotoModalStatus('这些照片暂时无法读取，烟花秀没有播放。');
    }
  }

  playFireworksWithoutPhotos(complete) {
    this.plainFireworksActive = true;
    this.finale.play(this.blessing, complete, {
      standalone: true,
      defaultText: this._defaultFireworkText?.() || '圣诞快乐',
    });
  }

  async _loadStoredPhotos() {
    if (!this.photoStore) return;
    await this.photoStore.init();
    const list = await this.photoStore.getAll();
    for (const item of list) {
      this.experience.photoWall.addPhoto(item);
    }
    this.refreshPhotoUI();
  }

  _setPhotoModalStatus(message) {
    if (!this.photoModalStatus) return;
    this.photoModalStatus.textContent = message || '';
    this.photoModalStatus.classList.toggle('hidden', !message);
  }

  refreshPhotoUI() {
    const items = this.experience.photoWall.items;
    const count = items.length;
    if (this.photoBadge) {
      this.photoBadge.textContent = String(count);
      this.photoBadge.classList.toggle('hidden', count === 0);
    }

    if (this.photoModalTitle) {
      this.photoModalTitle.textContent = this.shared
        ? '星河照片挂件'
        : `星河照片挂件（${count} / ${MAX_SHARE_PHOTOS}）`;
    }
    if (!this.shared) {
      if (this.btnPhotoUpload) {
        this.btnPhotoUpload.disabled = count >= MAX_SHARE_PHOTOS;
      }
      if (count >= MAX_SHARE_PHOTOS && !this.photoModalStatus?.textContent) {
        this._setPhotoModalStatus(
          `每位用户最多上传 ${MAX_SHARE_PHOTOS} 张照片，如需更换请先删除已有照片。`
        );
      } else if (
        count < MAX_SHARE_PHOTOS &&
        this.photoModalStatus?.textContent?.includes('如需更换请先删除')
      ) {
        this._setPhotoModalStatus('');
      }
    }

    this.photoGrid.innerHTML = '';
    if (!count) {
      const empty = document.createElement('div');
      empty.className = 'photo-empty';
      empty.textContent = '暂无挂件照片，点击「上传照片」即可添加到星河树。';
      this.photoGrid.appendChild(empty);
      return;
    }

    for (const item of items) {
      const card = document.createElement('div');
      card.className = 'photo-thumb-card';
      card.title = '点击在 3D 场景中聚焦观赏';

      const img = document.createElement('img');
      img.src = item.dataUrl;
      img.alt = '照片挂件';

      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'photo-thumb-del';
      del.textContent = '×';
      del.title = '删除照片';
      del.addEventListener('click', async (e) => {
        e.stopPropagation();
        await this.photoStore?.remove(item.id);
        this.experience.photoWall.removePhoto(item.id);
        if (this.experience.focusedPhotoId === item.id) {
          this.experience.exitFocus();
        }
        this.refreshPhotoUI();
      });

      card.addEventListener('click', () => {
        if (!this.experience.photoWall.visible) {
          this.experience.photoWall.setVisible(true);
        }
        this.closePhotoModal();
        this.experience.focusPhoto(item.id);
        this.syncModeUI();
      });

      card.appendChild(img);
      if (!this.shared) card.appendChild(del);
      this.photoGrid.appendChild(card);
    }
  }

  openPhotoModal() {
    this.setSettingsOpen(false);
    this._setPhotoModalStatus('');
    this.refreshPhotoUI();
    this.photoModal.classList.remove('hidden');
  }

  closePhotoModal() {
    this.photoModal.classList.add('hidden');
  }

  setCamCollapsed(collapsed) {
    this.camCollapsed = Boolean(collapsed);
    this.camHud?.classList.toggle('is-collapsed', this.camCollapsed);
    this.handController?.setPreviewVisible(!this.camCollapsed);
    if (this.btnCamCollapse) {
      this.btnCamCollapse.textContent = this.camCollapsed ? '展开' : '收起';
      this.btnCamCollapse.setAttribute('aria-label', this.camCollapsed ? '展开摄像头画面' : '收起摄像头画面');
    }
  }

  handleCamState({ active, loading, message, error, progress }) {
    const isActive = Boolean(active);
    this.btnCam?.classList.toggle('active', isActive);
    document.body.classList.toggle('gesture-active', isActive);
    this.experience.setGesturePerformanceMode(isActive);
    if (isActive) {
      this.handController?.setPreviewVisible(!this.camCollapsed);
    } else {
      this.updateReticle({ visible: false });
    }
    if (active || loading || error) {
      this.camHud?.classList.remove('hidden');
    } else {
      this.camHud?.classList.add('hidden');
    }
    if (this.camProgress && this.camProgressBar) {
      if (loading && typeof progress === 'number') {
        this.camProgress.classList.remove('hidden');
        this.camProgressBar.style.width = `${Math.max(4, Math.min(100, progress))}%`;
      } else {
        this.camProgress.classList.add('hidden');
        this.camProgressBar.style.width = '0%';
      }
    }
    if (this.camError) {
      if (error) {
        this.setCamCollapsed(false);
        this.camError.textContent = error;
        this.camError.classList.remove('hidden');
        if (this.gestureBadge) {
          this.gestureBadge.textContent = '手势不可用';
          this.gestureBadge.classList.remove('active');
        }
      } else {
        this.camError.classList.add('hidden');
        if (message && this.gestureBadge) {
          this.gestureBadge.textContent = message;
        }
      }
    }
  }

  handleGestureLabel(text, detected) {
    if (!this.gestureBadge) return;
    this.gestureBadge.textContent = text;
    this.gestureBadge.classList.toggle('active', Boolean(detected));
    if (!detected) {
      this.updateReticle({ visible: false });
    }
  }

  updateReticle({ visible, x = 0.5, y = 0.5, locked = false, pinching = false }) {
    if (!this.handReticle) return;
    const prev = this._lastReticle;
    if (!visible) {
      if (!prev.visible) return;
      prev.visible = false;
      prev.locked = false;
      prev.pinching = false;
      this.handReticle.classList.add('hidden');
      this.handReticle.classList.remove('is-locked', 'is-pinching');
      return;
    }

    if (!prev.visible) {
      this.handReticle.classList.remove('hidden');
    }
    const nextLocked = Boolean(locked);
    if (nextLocked !== prev.locked) {
      this.handReticle.classList.toggle('is-locked', nextLocked);
      prev.locked = nextLocked;
    }
    const nextPinching = Boolean(pinching);
    if (nextPinching !== prev.pinching) {
      this.handReticle.classList.toggle('is-pinching', nextPinching);
      prev.pinching = nextPinching;
    }
    const px = (x * this.viewportW).toFixed(1);
    const py = (y * this.viewportH).toFixed(1);
    if (!prev.visible || px !== prev.px || py !== prev.py) {
      this.handReticle.style.translate = `calc(${px}px - 50%) calc(${py}px - 50%)`;
      prev.px = px;
      prev.py = py;
    }
    prev.visible = true;
  }

  _beginEditGreeting() {
    if (this.shared || this.editingGreeting) return;
    this.editingGreeting = true;
    this.savedGreeting = this.greetingEl.textContent.trim() || this.savedGreeting || this._defaultGreeting();
    this.greetingEl.contentEditable = 'true';
    document.body.classList.add('editing-greeting');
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
    document.body.classList.remove('editing-greeting');

    if (save) {
      const next = this.greetingEl.textContent.replace(/\s+/g, ' ').trim().slice(0, 40).replace(/[\uD800-\uDBFF]$/, '');
      this.savedGreeting = next || this._defaultGreeting();
      this.greetingEl.textContent = this.savedGreeting;
      try {
        localStorage.setItem(this._greetingKey(), this.savedGreeting);
        if (this.atmosphereId === 'christmas') {
          localStorage.setItem(GREETING_STORAGE_KEY, this.savedGreeting);
        }
      } catch {
        // 忽略本地存储异常
      }
    } else {
      this.greetingEl.textContent = this.savedGreeting;
    }
    this._syncDefaultTitle();
    this._applyTitleSize();
  }

  _beginEditSubtitle() {
    if (this.shared || this.editingSubtitle || this.editingGreeting || !this.heroSubtitle) return;
    if (!this.showSubtitle) return;
    if (!this.subtitle) {
      this.openCopyModal();
      return;
    }
    this.editingSubtitle = true;
    this.heroSubtitle.contentEditable = 'true';
    this.heroSubtitle.focus();
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(this.heroSubtitle);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  _finishEditSubtitle(save) {
    if (!this.editingSubtitle) return;
    this.editingSubtitle = false;
    if (!this.heroSubtitle) return;
    this.heroSubtitle.contentEditable = 'false';
    if (save) {
      const next = this.heroSubtitle.textContent.replace(/\s+/g, ' ').trim().slice(0, 60);
      this.subtitle = next;
      try {
        localStorage.setItem(this._subtitleKey(), next);
      } catch {
        // 忽略本地存储异常
      }
    }
    this._applySubtitle();
  }

  setSettingsOpen(open) {
    const next = Boolean(open) && !document.body.classList.contains('is-fullscreen');
    const returnFocus = !next && this.settingsPanel?.contains(document.activeElement);
    if (next) {
      this.closeBrandPicker();
      this._syncDeckHeight?.();
    }
    this.settingsOpen = next;
    document.body.classList.toggle('settings-open', next);
    this.settingsBackdrop?.classList.toggle('hidden', !next);
    if (this.settingsPanel) {
      this.settingsPanel.inert = !next;
      this.settingsPanel.setAttribute('aria-hidden', String(!next));
    }
    if (next) {
      requestAnimationFrame(() => {
        if (this.settingsOpen) this.btnSettingsClose?.focus({ preventScroll: true });
      });
    } else if (returnFocus) this.btnSettings?.focus({ preventScroll: true });
    if (this.btnSettings) this.btnSettings.setAttribute('aria-expanded', String(next));
  }

  _revealFullscreenExit() {
    if (!document.body.classList.contains('is-fullscreen')) return;
    document.body.classList.add('fullscreen-ui-visible');
    window.clearTimeout(this._fullscreenUiTimer);
    this._fullscreenUiTimer = window.setTimeout(() => {
      document.body.classList.remove('fullscreen-ui-visible');
    }, 4200);
  }

  syncFullscreenUI() {
    const active = Boolean(getFullscreenElement());
    document.body.classList.toggle('is-fullscreen', active);
    window.clearTimeout(this._fullscreenUiTimer);
    document.body.classList.remove('fullscreen-ui-visible');
    if (active) {
      this.setSettingsOpen(false);
      this.closeBrandPicker();
    }
    if (this.btnFull) {
      this.btnFull.classList.toggle('active', active);
      this.btnFull.setAttribute('aria-label', active ? '退出全屏' : '进入全屏');
      this.btnFull.title = active ? '退出全屏 (Esc)' : '进入全屏 (F)';
    }
    if (this.btnFullscreenExit) {
      this.btnFullscreenExit.hidden = !active;
    }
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
      this.btnSound.setAttribute(
        'aria-label',
        playing ? '关闭音乐与音效' : pending ? '音乐已默认开启，点击开始播放' : '开启音乐与音效'
      );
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
    if (this.btnMusicNext) {
      this.btnMusicNext.title = `切换当前氛围歌单${trackName ? `：${trackName}` : ''} (N)`;
    }
  }

  async _switchTrack() {
    const track = await this.sound?.nextTrack();
    if (track?.name) this._showToast(`正在播放：${track.name}`);
  }

  _initAutoFullscreen() {
    if (this.shared || !isFullscreenSupported() || getFullscreenElement()) return;
    enterFullscreen().then((entered) => {
      if (entered) return;
      let armed = true;
      const cleanup = () => {
        armed = false;
        document.removeEventListener('click', onClick);
      };
      const onClick = (event) => {
        if (!armed || getFullscreenElement()) {
          cleanup();
          return;
        }
        const target = event.target;
        if (target?.closest?.('#btn-full, #btn-fullscreen-exit')) {
          cleanup();
          return;
        }
        // 首次点击若是在打开或操作弹层，先不抢这次手势，留给用户完成操作。
        if (target?.closest?.('#btn-brand-picker, #brand-picker-menu, #btn-settings, .settings-panel')) return;
        enterFullscreen().then((ok) => {
          if (ok) cleanup();
        });
      };
      document.addEventListener('click', onClick);
    });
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
    if (next) {
      this.setSettingsOpen(false);
      this.closeBrandPicker();
    }
    const active = document.activeElement;
    const targets = [...document.querySelectorAll('.topbar, .control-deck, .utility-bar')];
    const moveFocus = next
      ? targets.some((node) => node.contains(active))
      : active === this.btnToolbarShow;
    this.toolbarHidden = next;
    document.body.classList.toggle('toolbar-hidden', next);
    document.body.classList.toggle('text-hidden', next);
    this.textHidden = next;
    for (const node of targets) node.inert = next;
    this.btnToolbarShow?.classList.toggle('hidden', !next);
    if (moveFocus) (next ? this.btnToolbarShow : this.btnToolbarHide)?.focus?.({ preventScroll: true });
  }

  startFireworks() {
    if (this.experience.photoFireworks.playing || !this.experience.startPhotoFireworks()) return;
    this.cancelIntroPoetry();
  }

  _onKeydown(e) {
    if (e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey) return;
    if (
      this.editingGreeting ||
      this.editingSubtitle ||
      document.getElementById('tree-share-dialog')?.open
    ) return;
    if (e.key === 'Escape') {
      if (this.settingsOpen) {
        this.setSettingsOpen(false);
        return;
      }
      if (this.brandPickerMenu && !this.brandPickerMenu.classList.contains('hidden')) {
        this.closeBrandPicker();
        return;
      }
      if (this.solarModal && !this.solarModal.classList.contains('hidden')) {
        this.closeSolarModal();
        return;
      }
      if (this.copyModal && !this.copyModal.classList.contains('hidden')) {
        this.closeCopyModal();
        return;
      }
      if (this.blessingModal && !this.blessingModal.classList.contains('hidden')) {
        this.closeBlessingModal();
        return;
      }
      if (!this.photoModal.classList.contains('hidden')) {
        this.closePhotoModal();
        return;
      }
      if (this.experience.photoFireworks.playing) {
        this.experience.photoFireworks.stop();
        return;
      }
      if (this.openingPlaying) {
        this.cancelIntroPoetry();
        return;
      }
      if (this.experience.mode === 'FOCUS') {
        this.experience.exitFocus();
        this.syncModeUI();
      }
      return;
    }
    const dialog = this.settingsOpen ? this.settingsPanel :
      [this.solarModal, this.copyModal, this.blessingModal, this.photoModal].find(el => el && !el.classList.contains('hidden'));
    if (dialog) {
      if (e.key === 'Tab') {
        const stops = Array.from(dialog.querySelectorAll('button:enabled, input:enabled, textarea, select, a[href], [tabindex="0"]'))
          .filter(el => el.getClientRects().length);
        const first = stops[0], last = stops.at(-1);
        if (first && (e.shiftKey ? document.activeElement === first : document.activeElement === last)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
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
      this.setToolbarHidden(!this.toolbarHidden);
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

    this.btnPhotoFireworks?.addEventListener('click', () => {
      if (this.experience.photoFireworks.playing) {
        this.experience.photoFireworks.stop();
        return;
      }
      this.startFireworks();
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
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Enter' && e.target instanceof HTMLInputElement && e.target.type === 'text') {
        e.preventDefault();
        this._saveCopy();
      }
    });
    this.inputHeroSize?.addEventListener('input', () => {
      this.autoTitleSize = false;
      this._syncCopySizeLabel();
    });
    this.inputHeroSubtitleEnabled?.addEventListener('change', () => this._syncSubtitleToggle());
    this.btnCopySave?.addEventListener('click', () => this._saveCopy());
    this.btnCopyReset?.addEventListener('click', () => this._fillCopyDefaults());

    this.selectQuality?.addEventListener('change', (e) => {
      this.experience.setQuality(e.target.value);
    });

    this.btnCam?.addEventListener('click', () => {
      this.handController?.toggle();
      this.setSettingsOpen(false);
    });

    this.btnCamCollapse?.addEventListener('click', () => {
      this.setCamCollapsed(!this.camCollapsed);
    });

    this.btnCamClose?.addEventListener('click', () => {
      this.handController?.stop();
    });

    this.btnPhotos?.addEventListener('click', () => this.openPhotoModal());
    this.btnBlessing?.addEventListener('click', () => this.openBlessingModal());
    this.poetryLetter?.addEventListener('click', () => this.openBlessingModal());
    this.btnBlessingClose?.addEventListener('click', () => this.closeBlessingModal());
    this.btnBlessingCancel?.addEventListener('click', () => this.closeBlessingModal());
    this.blessingModal?.addEventListener('click', (e) => {
      if (e.target === this.blessingModal) this.closeBlessingModal();
    });
    this.btnBlessingReset?.addEventListener('click', () => {
      const defaults = this._defaultBlessing();
      this.inputBlessingTo.value = defaults.to;
      this.inputBlessingBody.value = defaults.lines.join('\n');
      this.inputBlessingSender.value = '';
      this.inputBlessingFirework.value = '';
    });
    this.btnBlessingSave?.addEventListener('click', () => {
      const to = this.inputBlessingTo.value.trim();
      const lines = this.inputBlessingBody.value
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const defaults = this._defaultBlessing();
      this.blessing = {
        ...(to || lines.length ? { to, lines } : { to: defaults.to, lines: [...defaults.lines] }),
        sender: this.inputBlessingSender.value.trim(),
        fireworkText: this.inputBlessingFirework.value.trim(),
      };
      try {
        localStorage.setItem(this._blessingKey(), JSON.stringify(this.blessing));
        if (this.atmosphereId === 'christmas') {
          localStorage.setItem(BLESSING_STORAGE_KEY, JSON.stringify(this.blessing));
        }
      } catch {
        // 忽略本地存储异常
      }
      this.closeBlessingModal();
      if (this.experience.photoFireworks.playing) this.experience.photoFireworks.stop();
      if (this.experience.mode !== 'TREE') this.experience.setMode('TREE');
      this.syncModeUI();
      this.playIntroPoetry();
    });
    this.btnPhotoClose?.addEventListener('click', () => this.closePhotoModal());
    this.photoModal?.addEventListener('click', (e) => {
      if (e.target === this.photoModal) this.closePhotoModal();
    });

    this.btnPhotoUpload?.addEventListener('click', () => this.photoInput.click());
    this.photoInput?.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      e.target.value = '';
      if (!files.length) return;
      const remaining = Math.max(0, MAX_SHARE_PHOTOS - this.experience.photoWall.items.length);
      if (remaining <= 0) {
        this._setPhotoModalStatus(
          `每位用户最多上传 ${MAX_SHARE_PHOTOS} 张照片，请先删除部分照片后再上传。`
        );
        this.refreshPhotoUI();
        return;
      }
      const accepted = files.slice(0, remaining);
      const skipped = files.length - accepted.length;
      let added = 0;
      for (const file of accepted) {
        if (this.experience.photoWall.items.length >= MAX_SHARE_PHOTOS) break;
        try {
          const normalized = await normalizeImageFile(file);
          const item = {
            id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            ...normalized,
          };
          await this.photoStore?.add(item);
          this.experience.photoWall.addPhoto(item);
          added++;
        } catch (err) {
          console.warn('Upload photo skipped:', err);
        }
      }
      if (skipped > 0) {
        this._setPhotoModalStatus(
          `每位用户最多上传 ${MAX_SHARE_PHOTOS} 张照片，已添加前 ${added} 张（超出 ${skipped} 张未导入）。`
        );
      } else {
        this._setPhotoModalStatus('');
      }
      if (!this.experience.photoWall.visible) {
        this.experience.photoWall.setVisible(true);
      }
      this.refreshPhotoUI();
    });

    this.btnPhotoClear?.addEventListener('click', async () => {
      await this.photoStore?.clear();
      this.experience.photoWall.clear();
      if (this.experience.mode === 'FOCUS') {
        this.experience.exitFocus();
      }
      this._setPhotoModalStatus('');
      this.refreshPhotoUI();
    });

    this.btnReset?.addEventListener('click', () => {
      const prevMode = this.experience.mode;
      this.experience.resetView();
      this.syncModeUI();
      if (prevMode !== 'TREE') this.sound?.playSfx('gather');
      this.setSettingsOpen(false);
    });

    this.brandPicker?.addEventListener('focusout', event => {
      if (!event.relatedTarget) return;
      if (!this.brandPicker.contains(event.relatedTarget) && !this.brandPickerMenu?.contains(event.relatedTarget)) this.closeBrandPicker();
    });
    this.brandPickerTrigger?.addEventListener('click', () => this.toggleBrandPicker());
    document.addEventListener('pointerdown', (event) => {
      const inBrandPicker = Boolean(
        (this.brandPicker && this.brandPicker.contains(event.target)) ||
        (this.brandPickerMenu && this.brandPickerMenu.contains(event.target))
      );
      if (!inBrandPicker) this.closeBrandPicker();
      if (this.settingsOpen && this.settingsPanel && !this.settingsPanel.contains(event.target) && !this.btnSettings?.contains(event.target)) {
        this.setSettingsOpen(false);
      }
    });
    this.btnSolarTerms?.addEventListener('click', () => this.openSolarModal());
    this.btnSolarClose?.addEventListener('click', () => this.closeSolarModal());
    this.solarModal?.addEventListener('click', (event) => {
      if (event.target === this.solarModal) this.closeSolarModal();
    });
    this.btnFull?.addEventListener('click', () => this._toggleFullscreen());
    this.btnFullscreenExit?.addEventListener('click', () => {
      exitFullscreen().then(() => this.syncFullscreenUI());
    });
    document.addEventListener('fullscreenchange', () => this.syncFullscreenUI());
    document.addEventListener('webkitfullscreenchange', () => this.syncFullscreenUI());
    this.btnToolbarHide?.addEventListener('click', () => this.setToolbarHidden(true));
    this.btnToolbarShow?.addEventListener('click', () => this.setToolbarHidden(false));
    this.btnTextHide?.addEventListener('click', () => this._toggleTextHidden());
    document.addEventListener(
      'pointerdown',
      (event) => {
        if (!document.body.classList.contains('is-fullscreen')) return;
        if (event.target?.closest?.('#btn-fullscreen-exit')) return;
        this._revealFullscreenExit();
      },
      { passive: true }
    );
    this.btnSound?.addEventListener('click', () => this.sound?.toggle());
    this.btnMusicNext?.addEventListener('click', () => this._switchTrack());

    this.greetingEl?.addEventListener('click', () => this._beginEditGreeting());
    this.greetingEl?.addEventListener('blur', () => this._finishEditGreeting(true));
    this.btnGreetingClose?.addEventListener('mousedown', (event) => event.preventDefault());
    this.btnGreetingClose?.addEventListener('click', () => {
      this._finishEditGreeting(true);
      this.greetingEl?.blur();
    });
    this.greetingEl?.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return;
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

    this.heroSubtitle?.addEventListener('click', () => this._beginEditSubtitle());
    this.heroSubtitle?.addEventListener('blur', () => this._finishEditSubtitle(true));
    this.heroSubtitle?.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        this._finishEditSubtitle(true);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        this._finishEditSubtitle(false);
      }
    });

    document.addEventListener('keydown', (e) => this._onKeydown(e));
  }
}
