export interface TypewriterController {
  setPaused: (paused: boolean) => void;
  destroy: () => void;
}

export function initTypewriter(el: HTMLElement | null, phrases: string[]): TypewriterController {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!el || phrases.length === 0) {
    return { setPaused: () => {}, destroy: () => {} };
  }

  let paused = reducedMotion;
  let phraseIdx = 0;
  let charIdx = phrases[0].length;
  let deleting = true;
  let timer = 0;

  const schedule = (ms: number) => {
    clearTimeout(timer);
    timer = window.setTimeout(step, ms);
  };

  const step = () => {
    if (paused) {
      el.textContent = phrases[phraseIdx];
      return;
    }

    const current = phrases[phraseIdx];
    if (!deleting) {
      charIdx += 1;
      el.textContent = current.slice(0, charIdx);
      if (charIdx >= current.length) {
        deleting = true;
        schedule(1850);
      } else {
        schedule(46 + Math.random() * 44);
      }
    } else {
      charIdx -= 1;
      el.textContent = current.slice(0, charIdx);
      if (charIdx <= 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        schedule(340);
      } else {
        schedule(26 + Math.random() * 18);
      }
    }
  };

  el.textContent = phrases[0];
  if (!paused) schedule(2200);

  return {
    setPaused: (p: boolean) => {
      paused = p;
      clearTimeout(timer);
      if (!paused) schedule(600);
      else el.textContent = phrases[phraseIdx];
    },
    destroy: () => {
      clearTimeout(timer);
    },
  };
}
