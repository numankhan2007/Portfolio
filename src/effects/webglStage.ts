import * as THREE from 'three';

export type MorphShapeName = 'torus' | 'sphere' | 'helix' | 'lattice' | 'vortex';

export interface WebGLStageController {
  setMorphShape: (shape: MorphShapeName) => void;
  setScrollProgress: (progress: number, velocity: number) => void;
  setPaused: (paused: boolean) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  destroy: () => void;
}

const PARTICLE_COUNT = 5200;
const DUST_COUNT = 1100;

function seeded(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function buildShapeBuffer(shape: MorphShapeName, count: number): Float32Array {
  const arr = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const t = i / count;
    const r1 = seeded(i * 1.13 + 0.1);
    const r2 = seeded(i * 2.71 + 0.3);
    const r3 = seeded(i * 3.97 + 0.7);
    let x = 0;
    let y = 0;
    let z = 0;

    if (shape === 'torus') {
      // Sculptural torus knot wrapping the hero composition
      const u = t * Math.PI * 2 * 3;
      const p = 2;
      const q = 3;
      const ring = 2.0 + Math.cos(q * u * 0.5) * 0.72;
      const tube = 0.28 + r1 * 0.26;
      const a = r2 * Math.PI * 2;
      x = ring * Math.cos(p * u * 0.5) + Math.cos(a) * tube;
      y = ring * Math.sin(p * u * 0.5) + Math.sin(a) * tube;
      z = Math.sin(q * u * 0.5) * 1.05 + (r3 - 0.5) * 0.35;
    } else if (shape === 'sphere') {
      // Fibonacci constellation sphere
      const phi = Math.acos(1 - 2 * ((i + 0.5) / count));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const rad = 2.45 + (r1 - 0.5) * 0.38;
      x = rad * Math.sin(phi) * Math.cos(theta);
      y = rad * Math.sin(phi) * Math.sin(theta);
      z = rad * Math.cos(phi);
    } else if (shape === 'helix') {
      // Twin encrypted optical DNA helix
      const strand = i % 2 === 0 ? 0 : Math.PI;
      const u = (t - 0.5) * 6.4;
      const angle = u * 2.1 + strand;
      const rad = 1.48 + (r1 - 0.5) * 0.3;
      x = Math.cos(angle) * rad;
      y = u * 0.92;
      z = Math.sin(angle) * rad;
    } else if (shape === 'lattice') {
      // Geodesic architectural cube lattice
      const side = Math.cbrt(count);
      const gx = (i % 17) / 16 - 0.5;
      const gy = (Math.floor(i / 17) % 17) / 16 - 0.5;
      const gz = (Math.floor(i / 289) / Math.max(1, side)) - 0.5;
      x = gx * 4.2 + (r1 - 0.5) * 0.08;
      y = gy * 4.2 + (r2 - 0.5) * 0.08;
      z = gz * 3.8 + (r3 - 0.5) * 0.08;
    } else {
      // Logarithmic convergence vortex
      const arm = i % 3;
      const rad = 0.25 + Math.pow(r1, 0.72) * 3.85;
      const theta = rad * 1.9 + (arm * Math.PI * 2) / 3 + (r2 - 0.5) * 0.35;
      x = Math.cos(theta) * rad;
      y = (r3 - 0.5) * (0.9 / (0.4 + rad * 0.45));
      z = Math.sin(theta) * rad;
    }

    arr[i * 3] = x;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z;
  }

  return arr;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uPixelRatio;
  uniform vec2 uPointer;
  uniform float uScrollVelocity;

  attribute vec3 aTarget;
  attribute float aSeed;
  attribute float aSize;

  varying float vMix;
  varying float vAlpha;

  void main() {
    float ease = uMorph * uMorph * (3.0 - 2.0 * uMorph);
    vec3 pos = mix(position, aTarget, ease);

    // Subtle organic curl-like wave drift during and after morph
    float swirl = sin(uTime * 0.7 + aSeed * 18.0 + pos.y * 0.9) * 0.085;
    float wave = cos(uTime * 0.55 + aSeed * 11.0 + pos.x * 0.8) * 0.085;
    pos.x += swirl;
    pos.y += wave + uScrollVelocity * (aSeed - 0.5) * 0.4;
    pos.z += sin(uTime * 0.4 + pos.x * 0.6) * 0.08;

    // Gentle magnetic pointer ripple
    vec3 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vec2 screenP = mvPos.xy / max(1.0, -mvPos.z);
    vec2 d = screenP - uPointer * 0.65;
    float dist = length(d);
    float push = smoothstep(0.42, 0.0, dist) * 0.55;
    mvPos.xy += normalize(d + 0.0001) * push;

    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = (aSize * uPixelRatio * 24.0) / max(1.8, -mvPos.z);

    vMix = fract(aSeed * 2.7 + pos.z * 0.14 + uMorph * 0.2);
    vAlpha = 0.26 + 0.52 * smoothstep(7.8, 2.2, -mvPos.z);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uAmethyst;
  uniform vec3 uCyan;
  uniform vec3 uCore;

  varying float vMix;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float r = length(uv);
    if (r > 0.5) discard;

    float disc = smoothstep(0.5, 0.04, r);
    float core = smoothstep(0.18, 0.0, r);
    vec3 tint = mix(uAmethyst, uCyan, smoothstep(0.15, 0.88, vMix));
    vec3 col = mix(tint, uCore, core * 0.55);

    gl_FragColor = vec4(col, disc * vAlpha);
  }
`;

const DUST_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPixelRatio;
  uniform vec2 uPointer;

  attribute float aSeed;
  varying float vFade;

  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * (0.04 + aSeed * 0.08) + uScroll * 2.4 + 6.0, 12.0) - 6.0;
    p.x += sin(uTime * 0.22 + aSeed * 22.0) * 0.25 + uPointer.x * (0.18 + aSeed * 0.25);
    p.z += cos(uTime * 0.18 + aSeed * 15.0) * 0.2;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.1 + aSeed * 2.1) * uPixelRatio;
    vFade = 0.12 + aSeed * 0.28;
  }
`;

const DUST_FRAGMENT = /* glsl */ `
  uniform vec3 uDustColor;
  uniform float uDustGain;
  varying float vFade;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float a = smoothstep(0.5, 0.0, r) * vFade * uDustGain;
    gl_FragColor = vec4(uDustColor, a);
  }
`;

export function initWebGLStage(canvas: HTMLCanvasElement): WebGLStageController {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    // Graceful no-op if WebGL is disabled
    return {
      setMorphShape: () => {},
      setScrollProgress: () => {},
      setPaused: () => {},
      setTheme: () => {},
      destroy: () => {},
    };
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 40);
  camera.position.z = 7.4;

  // Precompute all 5 morph targets
  const shapes: Record<MorphShapeName, Float32Array> = {
    torus: buildShapeBuffer('torus', PARTICLE_COUNT),
    sphere: buildShapeBuffer('sphere', PARTICLE_COUNT),
    helix: buildShapeBuffer('helix', PARTICLE_COUNT),
    lattice: buildShapeBuffer('lattice', PARTICLE_COUNT),
    vortex: buildShapeBuffer('vortex', PARTICLE_COUNT),
  };

  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(new Float32Array(shapes.torus), 3);
  const targetAttr = new THREE.BufferAttribute(new Float32Array(shapes.torus), 3);
  const seeds = new Float32Array(PARTICLE_COUNT);
  const sizes = new Float32Array(PARTICLE_COUNT);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    seeds[i] = seeded(i * 4.13);
    sizes[i] = 0.72 + seeded(i * 7.19) * 1.45;
  }
  geo.setAttribute('position', posAttr);
  geo.setAttribute('aTarget', targetAttr);
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const uniforms = {
    uTime: { value: 0 },
    uMorph: { value: 1 },
    uPixelRatio: { value: dpr },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uScrollVelocity: { value: 0 },
    uAmethyst: { value: new THREE.Color('#d6b889') },
    uCyan: { value: new THREE.Color('#cfd4dc') },
    uCore: { value: new THREE.Color('#faf6ef') },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const particleSystem = new THREE.Points(geo, mat);
  particleSystem.position.x = window.innerWidth > 960 ? 0.55 : 0;
  scene.add(particleSystem);

  // Ambient cosmic Dust Particles
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(DUST_COUNT * 3);
  const dustSeeds = new Float32Array(DUST_COUNT);
  for (let i = 0; i < DUST_COUNT; i++) {
    dustPos[i * 3] = (seeded(i * 3.1) - 0.5) * 16;
    dustPos[i * 3 + 1] = (seeded(i * 5.7) - 0.5) * 12;
    dustPos[i * 3 + 2] = (seeded(i * 9.3) - 0.5) * 8 - 1;
    dustSeeds[i] = seeded(i * 6.4);
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dustSeeds, 1));

  const dustUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uPixelRatio: { value: dpr },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uDustColor: { value: new THREE.Color('#d8d2c6') },
    uDustGain: { value: 0.9 },
  };

  const dustMat = new THREE.ShaderMaterial({
    uniforms: dustUniforms,
    vertexShader: DUST_VERTEX,
    fragmentShader: DUST_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const dustSystem = new THREE.Points(dustGeo, dustMat);
  scene.add(dustSystem);

  const applyTheme = (theme: 'dark' | 'light') => {
    if (theme === 'light') {
      uniforms.uAmethyst.value.set('#8a5e34');
      uniforms.uCyan.value.set('#39404a');
      uniforms.uCore.value.set('#1f1d1a');
      mat.blending = THREE.NormalBlending;
      dustUniforms.uDustColor.value.set('#6e553b');
      dustUniforms.uDustGain.value = 0.65;
      dustMat.blending = THREE.NormalBlending;
    } else {
      uniforms.uAmethyst.value.set('#d6b889');
      uniforms.uCyan.value.set('#cfd4dc');
      uniforms.uCore.value.set('#faf6ef');
      mat.blending = THREE.AdditiveBlending;
      dustUniforms.uDustColor.value.set('#d8d2c6');
      dustUniforms.uDustGain.value = 0.9;
      dustMat.blending = THREE.AdditiveBlending;
    }
    mat.needsUpdate = true;
    dustMat.needsUpdate = true;
  };

  let currentShape: MorphShapeName = 'torus';
  let morphProgress = 1;
  let paused = reducedMotion;
  let scrollProgress = 0;
  let scrollVelocity = 0;
  const targetPointer = new THREE.Vector2(0, 0);
  let rafId = 0;
  let lastTs = performance.now();

  const setMorphShape = (next: MorphShapeName) => {
    if (next === currentShape) return;
    const pos = posAttr.array as Float32Array;
    const tgt = targetAttr.array as Float32Array;
    const ease = morphProgress * morphProgress * (3 - 2 * morphProgress);
    for (let i = 0; i < pos.length; i++) {
      pos[i] = pos[i] + (tgt[i] - pos[i]) * ease;
    }
    tgt.set(shapes[next]);
    posAttr.needsUpdate = true;
    targetAttr.needsUpdate = true;
    morphProgress = 0;
    currentShape = next;
  };

  const onPointerMove = (e: PointerEvent) => {
    targetPointer.set(
      (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1,
      -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1),
    );
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uPixelRatio.value = ratio;
    dustUniforms.uPixelRatio.value = ratio;
    particleSystem.position.x = w > 960 ? 0.55 : 0;
  };
  window.addEventListener('resize', onResize);

  const renderFrame = (ts: number) => {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (!paused) {
      uniforms.uTime.value += dt;
      dustUniforms.uTime.value += dt;
      particleSystem.rotation.y += dt * 0.14;
      particleSystem.rotation.x = Math.sin(uniforms.uTime.value * 0.18) * 0.18 + scrollProgress * 0.9;
    }

    if (morphProgress < 1) {
      morphProgress = Math.min(1, morphProgress + dt * (paused ? 2.5 : 0.9));
      uniforms.uMorph.value = morphProgress;
    }

    uniforms.uPointer.value.lerp(targetPointer, 0.06);
    dustUniforms.uPointer.value.lerp(targetPointer, 0.04);
    uniforms.uScrollVelocity.value += (scrollVelocity - uniforms.uScrollVelocity.value) * 0.1;
    dustUniforms.uScroll.value = scrollProgress;
    scrollVelocity *= 0.9;

    camera.position.z = 7.4 - Math.sin(scrollProgress * Math.PI) * 1.35;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(renderFrame);
  };

  rafId = requestAnimationFrame(renderFrame);

  return {
    setMorphShape,
    setScrollProgress: (p: number, v: number) => {
      scrollProgress = p;
      scrollVelocity = Math.max(-2.5, Math.min(2.5, v));
    },
    setPaused: (p: boolean) => {
      paused = p;
    },
    setTheme: applyTheme,
    destroy: () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
    },
  };
}
