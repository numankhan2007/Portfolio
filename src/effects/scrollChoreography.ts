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

  // Walkthrough Zoom Z-corridor elements
  const walkthrough = document.getElementById('walkthrough');
  const wtPlanes = Array.from(document.querySelectorAll<HTMLElement>('[data-wt-plane]'));
  const wtRings = Array.from(document.querySelectorAll<HTMLElement>('[data-wt-ring]'));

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

  // Smooth lerped scroll state (keeps invisible native scroll silky)
  let smoothScroll = window.scrollY;
  let prevScroll = window.scrollY;
  let velocity = 0;
  let lastChapter = 0;
  let userPinnedMorph = false;

  // If user manually clicks a morph chip, respect it temporarily until they scroll far
  document.querySelectorAll<HTMLButtonElement>('[data-morph-shape]').forEach((btn) => {
    btn.addEventListener('click', () => {
      userPinnedMorph = true;
      window.setTimeout(() => {
        userPinnedMorph = false;
      }, 9000);
    });
  });

  const updateWalkthrough = (scrollY: number) => {
    if (!walkthrough || reducedMotion) {
      wtPlanes.forEach((p) => {
        p.style.position = 'relative';
        p.style.opacity = '1';
        p.style.transform = 'none';
      });
      return;
    }

    const rect = walkthrough.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const raw = (scrollY - (rect.top + window.scrollY)) / scrollable;
    const progress = Math.max(0, Math.min(1, raw));

    wtRings.forEach((ring, i) => {
      const z = ((progress * 1800 + i * 520) % 1560) - 960;
      const alpha = z > 320 ? Math.max(0, 1 - (z - 320) / 260) : Math.max(0.08, (z + 960) / 1100);
      ring.style.transform = `translate3d(0, 0, ${z.toFixed(1)}px) rotate(${(progress * 90 + i * 40).toFixed(1)}deg)`;
      ring.style.opacity = `${Math.min(0.62, alpha * 0.6).toFixed(2)}`;
    });

    wtPlanes.forEach((plane, idx) => {
      const center = (idx + 0.5) / wtPlanes.length;
      const dist = progress - center;
      // Zoom smoothly from deep background through crisp 100%-opacity focus plateau past camera
      const z = dist * 2400;
      const absD = Math.abs(dist);
      const opacity = Math.max(0, Math.min(1, 1 - Math.max(0, absD - 0.045) * 8.2));
      const scale = Math.max(0.6, 1 + dist * 0.58);

      plane.style.transform = `translate3d(0, ${(dist * -36).toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`;
      plane.style.opacity = opacity.toFixed(3);
      plane.style.visibility = opacity < 0.02 ? 'hidden' : 'visible';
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

    // Walkthrough Zoom Z-corridor
    updateWalkthrough(smoothScroll);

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
