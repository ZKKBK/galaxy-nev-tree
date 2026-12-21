import '@fontsource/long-cang/index.css';
import '@fontsource/great-vibes/latin-400.css';
import '@fontsource/cinzel/latin-600.css';
import '@fontsource/cormorant-garamond/latin-600-italic.css';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/creepster/latin-400.css';
import '@fontsource/playfair-display/latin-600-italic.css';
import './style.css';
import { Experience } from './scene/Experience.js';
import { FestivalFX } from './scene/FestivalFX.js';
import { Controls } from './ui/Controls.js';
import { setupMobileLandscape } from './ui/MobileLandscape.js';
import { SoundEngine } from './audio/SoundEngine.js';

const canvas = document.getElementById('scene');
const errorOverlay = document.getElementById('webgl-error');
const errorTitle = document.getElementById('webgl-error-title');
const errorText = document.getElementById('webgl-error-text');

function showFatalError(msg) {
  errorTitle.textContent = '无法启动 3D 星河场景';
  errorText.textContent = msg;
  errorOverlay.classList.remove('hidden');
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

  const fx = new FestivalFX(document.getElementById('fx-layer'));
  fx.start();

  let controls = null;
  let landscape;
  const syncPlayback = () => landscape?.setPlaying(!experience.introCompleted);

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
      syncPlayback();
    },
    onIntroReveal: () => document.body.classList.remove('intro-pending'),
    onIntroComplete: () => {
      syncPlayback();
    },
    onNewYearStageChange: (stage) => controls?.setNewYearCenterStage?.(stage),
    onCanvasTap: () => {
      landscape?.toggleControls();
      controls?.flashFullscreenExit();
    },
  });

  controls = new Controls({ experience, sound, fx });
  if (new URLSearchParams(location.search).has('debug')) {
    window.__galaxyDebug = { experience, controls, fx, sound };
  }

  // 开场播放时手机端自动收起界面；取消照片/手势后不再有大号横屏提示。
  landscape = setupMobileLandscape(
    document.getElementById('btn-landscape'),
    document.getElementById('btn-toolbar-landscape'),
    experience.mobile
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
