const GLYPHS = '░▒▓▚▞◇◈⟁⟠01#@/\\*+';

export interface ScrambleController {
  setPaused: (paused: boolean) => void;
  destroy: () => void;
}

export function initScrambleDecode(): ScrambleController {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = reducedMotion;

  const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-scramble]'));
  const activeTimers = new Map<HTMLElement, number>();

  const runScramble = (el: HTMLElement) => {
    const finalText = el.dataset.scramble ?? el.textContent ?? '';
    if (paused) {
      el.textContent = finalText;
      return;
    }

    const prev = activeTimers.get(el);
    if (prev) cancelAnimationFrame(prev);

    const len = finalText.length;
    let frame = 0;
    const totalFrames = Math.max(20, Math.min(38, len * 2));

    const tick = () => {
      frame += 1;
      const revealCount = (frame / totalFrames) * len;
      let out = '';
      for (let i = 0; i < len; i++) {
        const ch = finalText[i];
        if (ch === ' ' || ch === '·' || ch === ',' || ch === '&' || ch === '-') {
          out += ch;
        } else if (i < revealCount) {
          out += ch;
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      el.textContent = out;

      if (frame < totalFrames) {
        activeTimers.set(el, requestAnimationFrame(tick));
      } else {
        el.textContent = finalText;
        activeTimers.delete(el);
      }
    };

    activeTimers.set(el, requestAnimationFrame(tick));
  };

  // Preserve accessible label before mutating visible text during decode
  nodes.forEach((el) => {
    const text = el.dataset.scramble ?? el.textContent ?? '';
    el.setAttribute('aria-label', text);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          runScramble(el);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.25 },
  );

  nodes.forEach((el) => observer.observe(el));

  const hoverHandlers = nodes.map((el) => {
    const onEnter = () => runScramble(el);
    el.addEventListener('pointerenter', onEnter);
    return () => el.removeEventListener('pointerenter', onEnter);
  });

  return {
    setPaused: (p: boolean) => {
      paused = p;
      if (paused) {
        activeTimers.forEach((raf, el) => {
          cancelAnimationFrame(raf);
          el.textContent = el.dataset.scramble ?? '';
        });
        activeTimers.clear();
      }
    },
    destroy: () => {
      observer.disconnect();
      hoverHandlers.forEach((fn) => fn());
      activeTimers.forEach((raf) => cancelAnimationFrame(raf));
      activeTimers.clear();
    },
  };
}
