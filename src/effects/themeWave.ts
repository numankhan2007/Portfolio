export type ThemeMode = 'dark' | 'light';

interface SprayParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  tint: string;
}

/**
 * Ocean Wave + Dust Particle theme sweep transition.
 * Washes a multi-layered sinusoidal ocean tide across the entire viewport
 * (left → right for light, right → left for dark) with ~950 shimmering dust/mist
 * particles erupting along the moving wave crest, flipping the theme seamlessly
 * behind the opaque crest at peak coverage.
 */
export function runThemeWaveTransition(
  canvas: HTMLCanvasElement | null,
  targetTheme: ThemeMode,
  onSwapTheme: (mode: ThemeMode) => void,
): Promise<void> {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canvas || reducedMotion) {
    onSwapTheme(targetTheme);
    return Promise.resolve();
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    onSwapTheme(targetTheme);
    return Promise.resolve();
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  canvas.classList.add('is-running');

  const dir = targetTheme === 'light' ? 1 : -1;
  const baseFill = targetTheme === 'light' ? '#f4f0e8' : '#070709';
  const crestDeep = targetTheme === 'light' ? 'rgba(229, 221, 206, 0.92)' : 'rgba(20, 20, 25, 0.94)';
  const crestFoam = targetTheme === 'light' ? 'rgba(138, 94, 52, 0.48)' : 'rgba(214, 184, 137, 0.65)';
  const particlePalette =
    targetTheme === 'light'
      ? ['#ffffff', '#e6d3b5', '#c8a271', '#8a5e34', '#f8f3e8']
      : ['#f4f0e8', '#ebd7b3', '#d6b889', '#cfd4dc', '#9c7c4c'];

  const duration = 1150;
  const start = performance.now();
  let swapped = false;
  const particles: SprayParticle[] = [];

  const waveXAt = (y: number, center: number, time: number, amp: number, freq: number, phase: number) =>
    center +
    Math.sin(y * freq + time * 4.5 + phase) * amp +
    Math.cos(y * freq * 1.9 - time * 3.1 + phase * 0.7) * (amp * 0.42);

  const spawnCrestDust = (crestCenter: number, time: number, count: number) => {
    for (let i = 0; i < count; i++) {
      if (particles.length > 980) break;
      const y = Math.random() * h;
      const wx = waveXAt(y, crestCenter, time, 64, 0.0085, 0);
      const jitter = (Math.random() - 0.35) * 48 * dir;
      particles.push({
        x: wx + jitter,
        y,
        vx: dir * (70 + Math.random() * 210),
        vy: (Math.random() - 0.5) * 110,
        size: 1.2 + Math.random() * 3.8,
        alpha: 0.4 + Math.random() * 0.6,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.65,
        tint: particlePalette[Math.floor(Math.random() * particlePalette.length)],
      });
    }
  };

  const drawWaveFill = (
    center: number,
    time: number,
    amp: number,
    freq: number,
    phase: number,
    fillStyle: string | CanvasGradient,
    strokeStyle?: string,
    lineWidth = 2,
    leadEdgeSide: 'front' | 'full' = 'front',
  ) => {
    ctx.beginPath();
    const steps = 64;
    if (leadEdgeSide === 'front') {
      const originX = dir === 1 ? -40 : w + 40;
      ctx.moveTo(originX, -10);
      for (let i = 0; i <= steps; i++) {
        const y = (i / steps) * (h + 20) - 10;
        const x = waveXAt(y, center, time, amp, freq, phase);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(originX, h + 10);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();

      if (strokeStyle) {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const y = (i / steps) * (h + 20) - 10;
          const x = waveXAt(y, center, time, amp, freq, phase);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
    } else {
      // Trailing wave sweeps the opposite side offscreen after theme swap
      const endX = dir === 1 ? w + 40 : -40;
      ctx.moveTo(endX, -10);
      for (let i = 0; i <= steps; i++) {
        const y = (i / steps) * (h + 20) - 10;
        const x = waveXAt(y, center, time, amp, freq, phase);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(endX, h + 10);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();

      if (strokeStyle) {
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const y = (i / steps) * (h + 20) - 10;
          const x = waveXAt(y, center, time, amp, freq, phase);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
    }
  };

  return new Promise((resolve) => {
    let prev = start;

    const frame = (now: number) => {
      const elapsed = now - start;
      const dt = Math.min(0.04, (now - prev) / 1000);
      prev = now;
      const p = Math.min(1, elapsed / duration);
      // Smooth cubic ocean surge easing
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const t = elapsed / 1000;

      ctx.clearRect(0, 0, w, h);

      if (p < 0.5) {
        // Incoming ocean wave covering screen from one edge to the other
        const local = ease * 2;
        const frontCenter =
          dir === 1 ? -140 + local * (w + 320) : w + 140 - local * (w + 320);

        drawWaveFill(frontCenter + dir * 42, t, 76, 0.0072, 1.3, crestDeep, crestFoam, 2.5, 'front');
        drawWaveFill(frontCenter, t, 64, 0.0085, 0, baseFill, crestFoam, 3.2, 'front');
        spawnCrestDust(frontCenter, t, 34);
      } else {
        // Flip actual theme cleanly while viewport is covered by the tide
        if (!swapped) {
          swapped = true;
          onSwapTheme(targetTheme);
        }

        // Receding wave reveals the newly painted theme smoothly toward the opposite edge
        const local = (p - 0.5) / 0.5;
        const easeOut = 1 - Math.pow(1 - local, 2.4);
        const tailCenter =
          dir === 1 ? -140 + easeOut * (w + 320) : w + 140 - easeOut * (w + 320);

        drawWaveFill(tailCenter - dir * 32, t, 68, 0.0076, 2.1, crestDeep, crestFoam, 2.4, 'full');
        drawWaveFill(tailCenter, t, 56, 0.009, 0.4, baseFill, crestFoam, 3.0, 'full');
        spawnCrestDust(tailCenter, t, 22);
      }

      // Render swirling sea-spray / dust particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt + Math.sin(t * 7 + i) * 18 * dt;
        pt.vx *= 0.96;
        pt.vy *= 0.95;

        const fade = 1 - pt.life / pt.maxLife;
        ctx.globalAlpha = pt.alpha * fade;
        ctx.fillStyle = pt.tint;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * (0.45 + 0.55 * fade), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (p < 1 || particles.length > 0) {
        if (p < 1) {
          requestAnimationFrame(frame);
        } else {
          // Briefly fade remaining dust
          if (particles.length > 0 && elapsed < duration + 450) {
            requestAnimationFrame(frame);
          } else {
            ctx.clearRect(0, 0, w, h);
            canvas.classList.remove('is-running');
            resolve();
          }
        }
      } else {
        ctx.clearRect(0, 0, w, h);
        canvas.classList.remove('is-running');
        resolve();
      }
    };

    requestAnimationFrame(frame);
  });
}
