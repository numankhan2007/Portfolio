/**
 * Clean Optical Smoked Crystal — generates Snell's-law convex bevel normal maps
 * as PNG data URIs and wires them into SINGLE-CHANNEL SVG <feDisplacementMap>
 * filters so backdrop-filter genuinely bends background typography & edges sharply
 * with zero muddy rainbow RGB separation.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

interface FilterSpec {
  id: string;
  width: number;
  height: number;
  radius: number;
  bezel: number;
  scale: number;
  lensBoost?: number;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function buildRefractionDataUrl(spec: FilterSpec): string {
  const { width, height, radius, bezel, lensBoost = 0 } = spec;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(width, height);
  const data = img.data;
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const innerW = Math.max(1, halfW - radius);
  const innerH = Math.max(1, halfH - radius);

  for (let y = 0; y < height; y++) {
    const py = y - halfH + 0.5;
    for (let x = 0; x < width; x++) {
      const px = x - halfW + 0.5;

      const qx = Math.abs(px) - innerW;
      const qy = Math.abs(py) - innerH;
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const distOut = Math.hypot(ox, oy);
      const distIn = Math.min(Math.max(qx, qy), 0);
      const sdf = distOut + distIn - radius;

      let nx = 0;
      let ny = 0;

      if (sdf < 0) {
        const depth = -sdf;
        let gx = 0;
        let gy = 0;
        if (distOut > 0.0001) {
          gx = (ox / distOut) * Math.sign(px);
          gy = (oy / distOut) * Math.sign(py);
        } else if (qx > qy) {
          gx = Math.sign(px);
        } else {
          gy = Math.sign(py);
        }

        // Taper smoothly over outer 4px to prevent harsh border clipping seams
        const edgeFade = clamp(depth / 4, 0, 1);

        if (depth < bezel) {
          const t = 1 - depth / bezel;
          const bend = Math.sin(t * Math.PI * 0.5) * t * edgeFade;
          nx = -gx * bend;
          ny = -gy * bend;
        }

        if (lensBoost > 0) {
          const rx = px / halfW;
          const ry = py / halfH;
          const r2 = rx * rx + ry * ry;
          if (r2 < 1) {
            const bulge = Math.sqrt(Math.max(0, 1 - r2)) * lensBoost * edgeFade;
            nx -= rx * bulge;
            ny -= ry * bulge;
          }
        }
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.round(clamp(128 + nx * 127, 0, 255));
      data[idx + 1] = Math.round(clamp(128 + ny * 127, 0, 255));
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

function createCleanRefractionFilter(defs: SVGDefsElement, spec: FilterSpec): void {
  const existing = document.getElementById(spec.id);
  if (existing) existing.remove();

  const href = buildRefractionDataUrl(spec);
  if (!href) return;

  const filter = document.createElementNS(SVG_NS, 'filter');
  filter.setAttribute('id', spec.id);
  filter.setAttribute('x', '0%');
  filter.setAttribute('y', '0%');
  filter.setAttribute('width', '100%');
  filter.setAttribute('height', '100%');
  filter.setAttribute('color-interpolation-filters', 'sRGB');

  const feImg = document.createElementNS(SVG_NS, 'feImage');
  feImg.setAttribute('href', href);
  feImg.setAttribute('x', '0');
  feImg.setAttribute('y', '0');
  feImg.setAttribute('width', '100%');
  feImg.setAttribute('height', '100%');
  feImg.setAttribute('preserveAspectRatio', 'none');
  feImg.setAttribute('result', 'dispMap');

  // Single clean displacement pass — zero rainbow RGB wash-out
  const disp = document.createElementNS(SVG_NS, 'feDisplacementMap');
  disp.setAttribute('in', 'SourceGraphic');
  disp.setAttribute('in2', 'dispMap');
  disp.setAttribute('scale', String(spec.scale));
  disp.setAttribute('xChannelSelector', 'R');
  disp.setAttribute('yChannelSelector', 'G');

  filter.append(feImg, disp);
  defs.appendChild(filter);
}

function supportsSvgBackdropFilter(): boolean {
  const ua = navigator.userAgent;
  const isChromium = /Chrome|Chromium|Edg\//.test(ua) && !/OPR\//.test(ua);
  return isChromium && CSS.supports('backdrop-filter', 'blur(2px)');
}

export function initLiquidGlass(): () => void {
  const defs = document.querySelector('#optical-defs defs') as SVGDefsElement | null;
  if (defs && supportsSvgBackdropFilter()) {
    const specs: FilterSpec[] = [
      { id: 'optical-loupe', width: 160, height: 160, radius: 80, bezel: 46, scale: 34, lensBoost: 0.45 },
      { id: 'optical-bevel-nav', width: 280, height: 52, radius: 26, bezel: 18, scale: 18 },
      { id: 'optical-bevel-panel', width: 220, height: 140, radius: 22, bezel: 24, scale: 15 },
      { id: 'optical-bevel-pill', width: 140, height: 46, radius: 23, bezel: 16, scale: 14 },
    ];
    specs.forEach((s) => createCleanRefractionFilter(defs, s));
    document.documentElement.classList.add('svg-refract');
  }

  // Subtle overhead gallery key-light reflection tracking on smoked crystal panels
  const handleGlobalMove = (e: PointerEvent) => {
    const panels = document.querySelectorAll<HTMLElement>('.liquid-glass');
    panels.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -40 || r.top > window.innerHeight + 40) return;
      const lx = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
      const ly = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
      el.style.setProperty('--lx', `${clamp(lx, -20, 120).toFixed(1)}%`);
      el.style.setProperty('--ly', `${clamp(ly, -20, 120).toFixed(1)}%`);
    });
  };
  window.addEventListener('pointermove', handleGlobalMove, { passive: true });

  // Leica-style Optical Glass Loupe — glides out ONLY when hovering artwork frames
  const lens = document.getElementById('liquid-lens');
  const artworkTargets = Array.from(
    document.querySelectorAll<HTMLElement>('#exposure-frame, [data-liquid-media]'),
  );
  let loupeVisible = false;
  let loupeX = -400;
  let loupeY = -400;
  let targetX = -400;
  let targetY = -400;
  let rafId = 0;
  const cleanups: Array<() => void> = [];

  if (lens && window.matchMedia('(hover: hover)').matches) {
    artworkTargets.forEach((el) => {
      const onEnter = (e: PointerEvent) => {
        loupeVisible = true;
        targetX = e.clientX - lens.offsetWidth * 0.5;
        targetY = e.clientY - lens.offsetHeight * 0.5;
        loupeX = targetX;
        loupeY = targetY;
        lens.classList.add('is-visible');
      };
      const onMove = (e: PointerEvent) => {
        targetX = e.clientX - lens.offsetWidth * 0.5;
        targetY = e.clientY - lens.offsetHeight * 0.5;
      };
      const onLeave = () => {
        loupeVisible = false;
        lens.classList.remove('is-visible');
      };
      el.addEventListener('pointerenter', onEnter);
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        el.removeEventListener('pointerenter', onEnter);
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      });
    });

    const tick = () => {
      loupeX += (targetX - loupeX) * 0.24;
      loupeY += (targetY - loupeY) * 0.24;
      const scale = loupeVisible ? 1 : 0.78;
      lens.style.transform = `translate3d(${loupeX.toFixed(1)}px, ${loupeY.toFixed(1)}px, 0) scale(${scale})`;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  // Interactive SVG feTurbulence liquid ripple on project artwork hover only
  const projectMedia = Array.from(document.querySelectorAll<HTMLElement>('[data-liquid-media]'));
  projectMedia.forEach((box) => {
    const idx = box.dataset.liquidMedia ?? '0';
    const filter = document.getElementById(`project-liquid-${idx}`);
    const disp = filter?.querySelector('feDisplacementMap');
    const turb = filter?.querySelector('feTurbulence');
    const imgs = Array.from(box.querySelectorAll('img'));
    if (!disp || !turb || imgs.length === 0) return;

    const setImgFilter = (val: string) => imgs.forEach((im) => { im.style.filter = val; });

    let currentScale = 0;
    let targetScale = 0;
    let anim = 0;
    let phase = Number(idx) * 2.1;

    const step = () => {
      currentScale += (targetScale - currentScale) * 0.14;
      phase += 0.022;
      disp.setAttribute('scale', currentScale.toFixed(2));
      const bfX = 0.012 + Math.sin(phase) * 0.003;
      const bfY = 0.018 + Math.cos(phase * 0.8) * 0.003;
      turb.setAttribute('baseFrequency', `${bfX.toFixed(4)} ${bfY.toFixed(4)}`);

      if (Math.abs(targetScale - currentScale) > 0.15 || targetScale > 0.2) {
        if (!imgs[0].style.filter) setImgFilter(`url(#project-liquid-${idx})`);
        anim = requestAnimationFrame(step);
      } else {
        disp.setAttribute('scale', '0');
        setImgFilter('');
        anim = 0;
      }
    };

    const kick = () => {
      if (!anim) anim = requestAnimationFrame(step);
    };

    const onEnter = () => {
      targetScale = 16;
      setImgFilter(`url(#project-liquid-${idx})`);
      kick();
    };
    const onMove = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      box.style.transform = `perspective(900px) rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 4.5).toFixed(2)}deg)`;
      targetScale = 12 + Math.hypot(nx, ny) * 20;
      kick();
    };
    const onLeave = () => {
      box.style.transform = '';
      targetScale = 0;
      kick();
    };

    box.addEventListener('pointerenter', onEnter);
    box.addEventListener('pointermove', onMove);
    box.addEventListener('pointerleave', onLeave);

    cleanups.push(() => {
      box.removeEventListener('pointerenter', onEnter);
      box.removeEventListener('pointermove', onMove);
      box.removeEventListener('pointerleave', onLeave);
      if (anim) cancelAnimationFrame(anim);
    });
  });

  return () => {
    window.removeEventListener('pointermove', handleGlobalMove);
    if (rafId) cancelAnimationFrame(rafId);
    cleanups.forEach((fn) => fn());
  };
}
