import '@fontsource/great-vibes/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import './style.css';
import { Experience } from './scene/Experience.js';
import { FestivalFX } from './scene/FestivalFX.js';
import { Controls } from './ui/Controls.js';
import { loadCjkFont } from './ui/fonts.js';
import { setupMobileLandscape } from './ui/MobileLandscape.js';
import { SoundEngine } from './audio/SoundEngine.js';
import { readTreeShare, treeShareUrl } from './storage/TreeShare.js';
import { CLOUD_SHARE_ENABLED } from './config/supabase.js';

const canvas = document.getElementById('scene');
const errorOverlay = document.getElementById('webgl-error');
const errorTitle = document.getElementById('webgl-error-title');
const errorText = document.getElementById('webgl-error-text');
const sharedId = new URL(location.href).searchParams.get('s');
let sharedTree;

function showFatalError(msg) {
  errorText.textContent = msg;
  errorOverlay.classList.remove('hidden');
  if (sharedId === null) return;

  const fallback = document.getElementById('share-fallback');
  fallback.classList.remove('hidden');
  const makeTree = document.createElement('a');
  makeTree.href = treeShareUrl();
  makeTree.className = 'tool-btn';
  makeTree.textContent = '制作我的星河树';
  errorTitle.textContent = sharedTree?.greeting || '无法打开星河分享';
  fallback.replaceChildren();
  if (sharedTree) {
    const blessing = document.createElement('p');
    blessing.textContent = [sharedTree.blessing?.to, ...(sharedTree.blessing?.lines || [])].filter(Boolean).join('\n');
    const grid = document.createElement('div');
    grid.className = 'photo-grid';
    for (const photo of sharedTree.photos) {
      const original = document.createElement('a');
      original.className = 'photo-thumb-card';
      original.href = photo.url;
      const img = document.createElement('img');
      img.src = photo.url;
      img.alt = '查看分享照片';
      img.loading = 'lazy';
      original.append(img);
      grid.append(original);
    }
    fallback.append(blessing, grid);
  }
  fallback.append(makeTree);
}

async function start() {
  const sound = new SoundEngine({ deferStart: true });
  const tryUnlockAudio = (e) => {
    if (e.target?.closest?.('#btn-sound, #btn-music-next')) return;
    sound.unlock({ fromGesture: true });
  };
  for (const evt of ['pointerdown', 'mousedown', 'touchstart', 'touchend', 'click', 'keydown']) {
    window.addEventListener(evt, tryUnlockAudio, { capture: true, passive: true });
  }
  const unlockInWeChat = () => sound.unlock({ fromGesture: true });
  if (typeof window.WeixinJSBridge?.invoke === 'function') {
    window.WeixinJSBridge.invoke('getNetworkType', {}, unlockInWeChat);
  } else {
    document.addEventListener('WeixinJSBridgeReady', unlockInWeChat, { once: true });
  }
  document.addEventListener('visibilitychange', () => sound.setPageHidden(document.hidden));

  // Chinese display font is needed for the Spring/delivery scenes and some settings text.
// Keep it out of the first-screen CSS bundle; load at idle or when the user opens those controls.
const initialScene = (() => {
  try { return localStorage.getItem('galaxy_tree_atmosphere') || ''; } catch { return ''; }
})();
if (initialScene === 'spring' || initialScene === 'delivery') {
  loadCjkFont();
} else {
  const idle = globalThis.requestIdleCallback || ((fn) => globalThis.setTimeout(fn, 1000));
  idle(() => loadCjkFont(), { timeout: 1500 });
}
document.addEventListener('pointerdown', (event) => {
  if (event.target?.closest?.('[data-atmosphere-id="spring"], [data-atmosphere-id="delivery"], #btn-settings, #btn-delivery-mode-text')) {
    loadCjkFont();
  }
}, { capture: true, passive: true });
const fx = new FestivalFX(document.getElementById('fx-layer'));
  fx.start();

  if (sharedId !== null) {
    if (!CLOUD_SHARE_ENABLED) {
      errorTitle.textContent = '云端分享尚未启用';
      errorText.textContent = '此站点尚未配置云端分享。可回到首页选择场景、车标并编辑文案。';
      const home = document.createElement('a');
      home.href = treeShareUrl();
      home.className = 'tool-btn';
      home.textContent = '返回首页';
      errorOverlay.append(home);
      errorOverlay.classList.remove('hidden');
      return;
    }
    errorTitle.textContent = '正在打开星河分享';
    errorText.textContent = '正在读取照片和祝福…';
    errorOverlay.classList.remove('hidden');
    sharedTree = await readTreeShare(sharedId);
    errorOverlay.classList.add('hidden');
  }
  let controls = null;
  let landscape;
  const syncPlayback = () => landscape?.setPlaying(
    !experience.introCompleted || Boolean(controls?.openingPlaying) || experience.photoFireworks.playing
  );

  // 照片墙与手势模块已取消：不再读取本地照片数据，也不初始化摄像头/MediaPipe。
  const photoStore = null;

  const experience = new Experience(canvas, {
    onStatus: (info) => controls?.updateStatus(info),
    onError: (msg) => showFatalError(msg),
    onSpark: () => sound.playSpark((experience._ndc?.x || 0) * 0.65),
    onFireworkSound: (type, detail) => sound.playFireworkEvent(type, detail),
    onFirstFrame: () => {
      sound.markSceneReady();
      setTimeout(() => {
        if (sound.isPendingUnlock) controls?.showAutoplayHint();
      }, 180);
    },
    onIntroStart: () => {
      document.body.classList.add('intro-pending');
      controls?.cancelIntroPoetry();
      syncPlayback();
    },
    onIntroReveal: () => document.body.classList.remove('intro-pending'),
    onIntroComplete: () => {
      // 开场不再显示祝福信件/提示段，直接进入场景。
      syncPlayback();
    },
    onFocusChange: (photoId) => {
      controls?.syncModeUI();
      if (photoId) sound.playSfx('flip');
    },
    onReticleUpdate: (st) => controls?.updateReticle(st),
    onCanvasTap: () => landscape?.toggleControls(),
    onPhotoFireworksChange: (playing, failed) => {
      controls?.syncPhotoFireworksUI(playing, failed);
      syncPlayback();
    },
    onSceneReveal: (atmosphereId) => {
      if (atmosphereId === 'delivery') fx.triggerBurst?.(4);
    },
    playFireworksWithoutPhotos: (complete) => controls.playFireworksWithoutPhotos(complete),
  });

  controls = new Controls({
    experience,
    handController: null,
    photoStore: null,
    sharedTree,
    sound,
    fx,
    onOpeningPlaybackChange: syncPlayback,
  });

  // 手机端播放态由 playback-controls-hidden 类统一隐藏界面控件；这里不再把工具栏永久锁定为隐藏。
  landscape = setupMobileLandscape(
    document.getElementById('btn-landscape'),
    document.getElementById('btn-toolbar-landscape'),
    experience.mobile,
    () => controls.setSettingsOpen(false)
  );
  syncPlayback();
  controls.updateStatus({
    count: experience.treeParticles.particleCount,
    mode: experience.mode,
    theme: experience.targetTheme.name,
  });
}

start().catch((err) => {
  console.error(err);
  showFatalError(err?.message || '初始化 WebGL 渲染环境失败，请检查浏览器硬件加速设置。');
});
