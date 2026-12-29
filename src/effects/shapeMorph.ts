export interface ShapeMorphController {
  setPaused: (paused: boolean) => void;
  destroy: () => void;
}

/** Generate a closed smooth Catmull-Rom cubic-bezier path around harmonic radial lobes. */
function buildHarmonicBlobPath(
  cx: number,
  cy: number,
  baseR: number,
  points: number,
  phase: number,
  lobeA: number,
  lobeB: number,
  freqA: number,
  freqB: number,
): string {
  const verts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const r =
      baseR +
      Math.sin(a * freqA + phase) * lobeA +
      Math.cos(a * freqB - phase * 1.35) * lobeB +
      Math.sin(a * 2 + phase * 0.7) * 9;
    verts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }

  let d = `M ${verts[0].x.toFixed(1)} ${verts[0].y.toFixed(1)}`;
  for (let i = 0; i < points; i++) {
    const p0 = verts[(i - 1 + points) % points];
    const p1 = verts[i];
    const p2 = verts[(i + 1) % points];
    const p3 = verts[(i + 2) % points];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return `${d} Z`;
}

export function initShapeMorph(): ShapeMorphController {
  const outer = document.getElementById('shape-morph-outer');
  const inner = document.getElementById('shape-morph-inner');
  if (!outer || !inner) {
    return { setPaused: () => {}, destroy: () => {} };
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = reducedMotion;
  let phase = 0;
  let rafId = 0;
  let lastTs = performance.now();

  const renderPaths = () => {
    const morphWave = Math.sin(phase * 0.45) * 0.5 + 0.5;
    const lobeA = 14 + morphWave * 24;
    const lobeB = 10 + (1 - morphWave) * 18;
    outer.setAttribute('d', buildHarmonicBlobPath(200, 200, 146, 16, phase, lobeA, lobeB, 3, 5));
    inner.setAttribute('d', buildHarmonicBlobPath(200, 200, 118, 14, -phase * 1.15, 16, 12, 4, 6));
  };

  renderPaths();

  const loop = (ts: number) => {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (!paused) {
      phase += dt * 0.85;
      renderPaths();
    }
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  return {
    setPaused: (p: boolean) => {
      paused = p;
    },
    destroy: () => cancelAnimationFrame(rafId),
  };
}
