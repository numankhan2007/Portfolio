import { navChapters } from '../content/portfolio';
import type { MorphShapeName } from './webglStage';

export interface ScrollChoreographyOptions {
  onProgress: (progress: number, velocity: number) => void;
  onChapterMorph: (shape: MorphShapeName) => void;
}

export interface ScrollChoreographyController {
  setPaused: (paused: boolean) => void;
  destroy: () => void;
}

const CHAPTER_SHAPES: MorphShapeName[] = [
  'torus',
  'sphere',
  'sphere',
  'helix',
  'lattice',
  'lattice',
  'sphere',
  'vortex',
];

export function initScrollChoreography(opts: ScrollChoreographyOptions): ScrollChoreographyController {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = reducedMotion;

  // Arc Scroll setup
  const progressPath = document.getElementById('arc-progress-path') as SVGPathElement | null;
  const dotsHost = document.getElementById('arc-dots');
  const chapterLabel = document.getElementById('arc-chapter-label');
  const percentLabel = document.getElementById('arc-percent');
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]'));
  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));

  let arcLength = 0;
  const dotEls: SVGCircleElement[] = [];

  if (progressPath && dotsHost) {
    arcLength = progressPath.getTotalLength();
    progressPath.style.strokeDasharray = `${arcLength}`;
    progressPath.style.strokeDashoffset = `${arcLength}`;

    dotsHost.innerHTML = '';
    navChapters.forEach((ch, idx) => {
      const ratio = idx / Math.max(1, navChapters.length - 1);
      const pt = progressPath.getPointAtLength(ratio * arcLength);
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('cx', pt.x.toFixed(1));
      dot.setAttribute('cy', pt.y.toFixed(1));
      dot.setAttribute('r', idx === 0 ? '4.5' : '3');
      dot.setAttribute('class', idx === 0 ? 'arc-dot is-active' : 'arc-dot');
      dot.setAttribute('aria-label', `Jump to ${ch.label}`);
      dot.style.cursor = 'pointer';

      const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
      title.textContent = `${ch.code} · ${ch.label}`;
      dot.appendChild(title);

      dot.addEventListener('click', () => {
        document.getElementById(ch.id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      });

      dotsHost.appendChild(dot);
      dotEls.push(dot);
    });
  }

  // Architectural Story Stage elements (replaces 3D spinning ring spiral)
  const storyStage = document.getElementById('walkthrough');
  const storyFrame = document.getElementById('story-frame');
  const storyActs = Array.from(document.querySelectorAll<HTMLElement>('[data-story-act]'));
  const storyBgNums = storyActs.map((a) => a.querySelector<HTMLElement>('.story-bg-num'));
  const storySteps = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-story-jump]'));
  const storyFill = document.getElementById('story-progress-fill');
  const storyCounter = document.getElementById('story-counter');

  // Clickable chapter jump tabs inside Story Stage
  storySteps.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!storyStage) return;
      const idx = Number(btn.dataset.storyJump ?? '0');
      const rect = storyStage.getBoundingClientRect();
      const stageTop = rect.top + window.scrollY;
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const targetRatio = (idx + 0.5) / Math.max(1, storyActs.length);
      window.scrollTo({
        top: stageTop + targetRatio * scrollable,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    });
  });

  // Kinetic Rows
  const kineticBand = document.getElementById('kinetic-band');
  const row1 = document.getElementById('kinetic-row-1');
  const row2 = document.getElementById('kinetic-row-2');
  let kOffset1 = 0;
  let kOffset2 = 0;
  let hoverSlow = 1;

  if (kineticBand) {
    kineticBand.addEventListener('pointerenter', () => {
      hoverSlow = 0.25;
    });
    kineticBand.addEventListener('pointerleave', () => {
      hoverSlow = 1;
    });
  }

  let smoothScroll = window.scrollY;
  let prevScroll = window.scrollY;
  let velocity = 0;
  let lastChapter = 0;
  let userPinnedMorph = false;
  let lastStoryAct = -1;

  document.querySelectorAll<HTMLButtonElement>('[data-morph-shape]').forEach((btn) => {
    btn.addEventListener('click', () => {
      userPinnedMorph = true;
      window.setTimeout(() => {
        userPinnedMorph = false;
      }, 9000);
    });
  });

  const updateStoryStage = (scrollY: number) => {
    if (!storyStage || reducedMotion) {
      storyActs.forEach((a) => {
        a.style.position = 'relative';
        a.style.opacity = '1';
        a.style.clipPath = 'none';
        a.style.transform = 'none';
        a.style.visibility = 'visible';
      });
      return;
    }

    const rect = storyStage.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const raw = (scrollY - (rect.top + window.scrollY)) / scrollable;
    const progress = Math.max(0, Math.min(1, raw));

    if (storyFill) {
      storyFill.style.width = `${(progress * 100).toFixed(2)}%`;
    }
    if (storyFrame) {
      // Subtle viewfinder bracket opening across the 3 acts
      const breathe = Math.sin(progress * Math.PI);
      storyFrame.style.setProperty('--aperture', breathe.toFixed(3));
    }

    const count = Math.max(1, storyActs.length);
    const actFloat = progress * count;
    const activeAct = Math.min(count - 1, Math.floor(actFloat));

    if (activeAct !== lastStoryAct) {
      lastStoryAct = activeAct;
      if (storyCounter) {
        storyCounter.textContent = `${String(activeAct + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
      }
      storySteps.forEach((btn, i) => {
        const isCurrent = i === activeAct;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });
      storyActs.forEach((a, i) => a.classList.toggle('is-active', i === activeAct));
    }

    // Crisp horizontal-parallax + curtain clip-path reveal per act (zero ghost overlap!)
    storyActs.forEach((act, idx) => {
      const start = idx / count;
      const end = (idx + 1) / count;
      const span = end - start;
      const local = (progress - start) / span; // 0 → 1 inside this act

      // Clamp active bands so only one act renders cleanly at focus
      let opacity = 0;
      let yShift = 0;
      let clipTop = 0;
      let clipBottom = 0;

      if (local >= -0.02 && local <= 1.02) {
        if (idx === 0 && progress <= start + 0.16) {
          opacity = 1;
          yShift = 0;
        } else if (idx === count - 1 && progress >= end - 0.16) {
          opacity = 1;
          yShift = 0;
        } else if (local < 0.22) {
          const t = Math.max(0, Math.min(1, local / 0.22));
          const ease = 1 - Math.pow(1 - t, 3);
          opacity = ease;
          yShift = (1 - ease) * 34;
          clipTop = (1 - ease) * 28;
        } else if (local > 0.78) {
          const t = Math.max(0, Math.min(1, (1 - local) / 0.22));
          const ease = 1 - Math.pow(1 - t, 3);
          opacity = ease;
          yShift = -(1 - ease) * 30;
          clipBottom = (1 - ease) * 24;
        } else {
          opacity = 1;
          yShift = (0.5 - local) * 14;
        }
      }

      act.style.opacity = opacity.toFixed(3);
      act.style.visibility = opacity < 0.01 ? 'hidden' : 'visible';
      act.style.transform = `translate3d(0, ${yShift.toFixed(1)}px, 0)`;
      act.style.clipPath = `inset(${clipTop.toFixed(1)}% 0 ${clipBottom.toFixed(1)}% 0)`;

      const bgNum = storyBgNums[idx];
      if (bgNum) {
        const driftX = (0.5 - Math.max(0, Math.min(1, local))) * 56;
        bgNum.style.transform = `translate3d(${driftX.toFixed(1)}px, -50%, 0)`;
      }
    });
  };

  let rafId = 0;
  let lastTs = performance.now();

  const tick = (ts: number) => {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    const targetScroll = window.scrollY;
    smoothScroll += (targetScroll - smoothScroll) * 0.14;
    const rawVel = (targetScroll - prevScroll) / Math.max(0.008, dt) / 1200;
    prevScroll = targetScroll;
    velocity += (rawVel - velocity) * 0.12;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, smoothScroll / maxScroll));

    // Update Arc Scroll indicator
    if (progressPath && arcLength > 0) {
      progressPath.style.strokeDashoffset = `${(arcLength * (1 - ratio)).toFixed(2)}`;
    }
    if (percentLabel) {
      percentLabel.textContent = `${String(Math.round(ratio * 100)).padStart(2, '0')}%`;
    }

    // Active section tracking (always sync nav links cleanly so returning to Hero clears highlights)
    const midY = window.innerHeight * 0.42;
    let activeIdx = 0;
    sections.forEach((sec, idx) => {
      const r = sec.getBoundingClientRect();
      if (r.top <= midY) activeIdx = idx;
    });

    if (activeIdx !== lastChapter) {
      lastChapter = activeIdx;
      const ch = navChapters[activeIdx];
      if (ch && chapterLabel) chapterLabel.textContent = ch.label;
      dotEls.forEach((d, i) => {
        d.classList.toggle('is-active', i === activeIdx);
        d.setAttribute('r', i === activeIdx ? '4.8' : '3');
      });
      if (!userPinnedMorph) {
        opts.onChapterMorph(CHAPTER_SHAPES[activeIdx] ?? 'torus');
      }
    }
    const activeId = navChapters[activeIdx]?.id;
    navLinks.forEach((a) => {
      a.classList.toggle('is-active', a.dataset.navLink === activeId);
    });

    // Architectural Story Stage curtain & parallax
    updateStoryStage(smoothScroll);

    // Kinetic Rows bidirectional velocity marquee
    if (row1 && row2 && !paused) {
      const half1 = row1.scrollWidth * 0.5 || 1;
      const half2 = row2.scrollWidth * 0.5 || 1;
      const scrollBoost = Math.max(-3.5, Math.min(3.5, velocity * 3.8));
      const baseSpeed = 48 * hoverSlow;
      kOffset1 = (kOffset1 + (baseSpeed + scrollBoost * 95) * dt) % half1;
      kOffset2 = (kOffset2 - (baseSpeed * 0.85 + scrollBoost * 80) * dt) % half2;

      if (kOffset1 < 0) kOffset1 += half1;
      if (kOffset2 < 0) kOffset2 += half2;

      row1.style.transform = `translate3d(${-kOffset1.toFixed(1)}px, 0, 0)`;
      row2.style.transform = `translate3d(${-kOffset2.toFixed(1)}px, 0, 0)`;

      if (kineticBand) {
        const skew = Math.max(-9, Math.min(9, -velocity * 8.5));
        kineticBand.style.setProperty('--kinetic-skew', `${skew.toFixed(2)}deg`);
      }
    }

    opts.onProgress(ratio, velocity);
    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);

  return {
    setPaused: (p: boolean) => {
      paused = p;
      if (paused && kineticBand) kineticBand.style.setProperty('--kinetic-skew', '0deg');
    },
    destroy: () => cancelAnimationFrame(rafId),
  };
}
