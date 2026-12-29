import './styles/tokens.css';
import './styles/base.css';
import './styles/glass.css';
import './styles/sections.css';

import { renderApp } from './components/renderApp';
import { typewriterRoles } from './content/portfolio';
import { initLiquidGlass } from './effects/liquidGlass';
import { initWebGLStage } from './effects/webglStage';
import { initDoubleExposure } from './effects/doubleExposure';
import { initScrambleDecode } from './effects/scrambleDecode';
import { initTypewriter } from './effects/typewriter';
import { initShapeMorph } from './effects/shapeMorph';
import { initScrollChoreography } from './effects/scrollChoreography';
import { initCarousel3D } from './effects/carousel3d';
import { initCornerMenu } from './effects/actionSpiral';
import { runThemeWaveTransition, type ThemeMode } from './effects/themeWave';

const appRoot = document.getElementById('app');
if (appRoot) {
  appRoot.innerHTML = renderApp();
}

const destroyGlass = initLiquidGlass();

const cosmosCanvas = document.getElementById('webgl-cosmos') as HTMLCanvasElement | null;
const webglStage = cosmosCanvas ? initWebGLStage(cosmosCanvas) : null;

const deCanvas = document.getElementById('double-exposure-canvas') as HTMLCanvasElement | null;
const doubleExposure = deCanvas ? initDoubleExposure(deCanvas) : null;

const scramble = initScrambleDecode();
const typewriter = initTypewriter(document.getElementById('typewriter-text'), typewriterRoles);
const shapeMorph = initShapeMorph();
const carousel = initCarousel3D();
const cornerMenu = initCornerMenu();

const scrollChoreography = initScrollChoreography({
  onProgress: (progress, velocity) => webglStage?.setScrollProgress(progress, velocity),
  onChapterMorph: (shape) => webglStage?.setMorphShape(shape),
});

// Dual Theme (Dark Obsidian / Light Alabaster) + Ocean Wave Particle Transition
const themeBtn = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const metaTheme = document.getElementById('meta-theme-color');
const waveCanvas = document.getElementById('wave-transition-canvas') as HTMLCanvasElement | null;

let currentTheme: ThemeMode =
  document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
let themeTransitioning = false;

const applyThemeState = (mode: ThemeMode) => {
  currentTheme = mode;
  document.documentElement.setAttribute('data-theme', mode);
  document.documentElement.style.colorScheme = mode;
  if (metaTheme) metaTheme.setAttribute('content', mode === 'light' ? '#f8f6f1' : '#070709');
  try {
    localStorage.setItem('nk-theme', mode);
  } catch {
    // ignore storage errors
  }

  webglStage?.setTheme(mode);
  doubleExposure?.setTheme(mode);

  if (themeBtn) {
    themeBtn.setAttribute(
      'aria-label',
      mode === 'light' ? 'Switch to dark theme' : 'Switch to light theme',
    );
  }
  if (themeIcon) {
    // Sun icon while in dark (click for light); Moon icon while in light (click for dark)
    themeIcon.innerHTML =
      mode === 'light'
        ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"></path>'
        : '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>';
  }
};

applyThemeState(currentTheme);

themeBtn?.addEventListener('click', async () => {
  if (themeTransitioning) return;
  themeTransitioning = true;
  const next: ThemeMode = currentTheme === 'dark' ? 'light' : 'dark';
  await runThemeWaveTransition(waveCanvas, next, applyThemeState);
  themeTransitioning = false;
});

// Logo Contact Dossier Dialog (opened by top-left NK logo pill or footer signature)
const dossier = document.getElementById('logo-contact-dialog') as HTMLDialogElement | null;
if (dossier && !('closedBy' in HTMLDialogElement.prototype)) {
  let pressedOutside = false;
  const outside = (e: PointerEvent) => {
    const r = dossier.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  dossier.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e);
  });
  dossier.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e)) dossier.close();
  });
}

document.querySelectorAll('#brand-contact-btn, [data-open-contact]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    if (dossier && !dossier.open) dossier.showModal();
  });
});

// Copy-to-clipboard toast
const toast = document.getElementById('toast');
let toastTimer = 0;
const showToast = (msg: string) => {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2200);
};

document.querySelectorAll<HTMLButtonElement>('[data-copy-value]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const value = btn.dataset.copyValue ?? '';
    const label = btn.dataset.copyLabel ?? 'Value';
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${label} copied`);
    } catch {
      showToast(value);
    }
  });
});

// Live Villupuram IST Clock in Footer
const clockEl = document.getElementById('local-clock');
const updateClock = () => {
  if (!clockEl) return;
  try {
    const str = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
    clockEl.textContent = `${str} IST`;
  } catch {
    clockEl.textContent = 'IST';
  }
};
updateClock();
const clockInterval = window.setInterval(updateClock, 30000);

// Global Motion Pause/Play toggle
const motionBtn = document.getElementById('motion-toggle');
const motionIcon = document.getElementById('motion-icon');
let isPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const syncMotionUi = () => {
  document.documentElement.classList.toggle('motion-paused', isPaused);
  if (motionBtn) {
    motionBtn.setAttribute('aria-label', isPaused ? 'Play motion' : 'Pause motion');
    motionBtn.setAttribute('title', isPaused ? 'Play motion' : 'Pause motion');
  }
  if (motionIcon) {
    motionIcon.innerHTML = isPaused
      ? '<path d="M4 2.5L11.5 7L4 11.5V2.5Z" fill="currentColor"></path>'
      : '<rect x="3" y="2" width="3" height="10" rx="1" fill="currentColor"></rect><rect x="8" y="2" width="3" height="10" rx="1" fill="currentColor"></rect>';
  }

  webglStage?.setPaused(isPaused);
  doubleExposure?.setPaused(isPaused);
  scramble.setPaused(isPaused);
  typewriter.setPaused(isPaused);
  shapeMorph.setPaused(isPaused);
  scrollChoreography.setPaused(isPaused);
  carousel.setPaused(isPaused);
};

syncMotionUi();

motionBtn?.addEventListener('click', () => {
  isPaused = !isPaused;
  syncMotionUi();
  showToast(isPaused ? 'Motion paused' : 'Motion active');
});

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.clearInterval(clockInterval);
    destroyGlass();
    webglStage?.destroy();
    doubleExposure?.destroy();
    scramble.destroy();
    typewriter.destroy();
    shapeMorph.destroy();
    scrollChoreography.destroy();
    carousel.destroy();
    cornerMenu.destroy();
  });
}
