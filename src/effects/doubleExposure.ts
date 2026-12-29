import * as THREE from 'three';

const DE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const DE_FRAGMENT = /* glsl */ `
  uniform sampler2D uSilhouette;
  uniform sampler2D uMask;
  uniform sampler2D uWorld;
  uniform sampler2D uWorldLight;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uVelocity;
  uniform float uReady;
  uniform float uLightMode;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 uv = vUv;

    // Gentle fluid ripple centered on pointer
    vec2 delta = uv - uPointer;
    float dist = length(delta);
    float rippleEnv = exp(-dist * 5.2);
    float wave = sin(dist * 26.0 - uTime * 3.6) * rippleEnv;
    vec2 liquidOffset = normalize(delta + 0.0001) * wave * (0.011 + uVelocity * 0.026);

    float n1 = noise(uv * 3.4 + vec2(uTime * 0.13, -uTime * 0.08)) - 0.5;
    float n2 = noise(uv * 4.8 - vec2(uTime * 0.1, uTime * 0.11)) - 0.5;
    vec2 worldDrift = vec2(n1, n2) * 0.036 + (uPointer - 0.5) * 0.032 + liquidOffset * 1.35;

    float ca = uVelocity * 0.002;
    vec2 suv = uv + liquidOffset * 0.36;

    float mask = texture2D(uMask, suv).r;
    vec3 rimCol = texture2D(uSilhouette, suv).rgb;
    float rimLum = dot(rimCol, vec3(0.299, 0.587, 0.114));

    vec2 wuv = clamp(uv + worldDrift, 0.0, 1.0);
    vec3 world = texture2D(uWorld, wuv).rgb;
    if (ca > 0.0001) {
      float wr = texture2D(uWorld, clamp(wuv + vec2(ca, 0.0), 0.0, 1.0)).r;
      float wb = texture2D(uWorld, clamp(wuv - vec2(ca, 0.0), 0.0, 1.0)).b;
      world = vec3(mix(world.r, wr, 0.45), world.g, mix(world.b, wb, 0.45));
    }

    vec3 innerWorld = pow(max(world, vec3(0.0)), vec3(1.12)) * 1.06;

    // Dark Monograph: obsidian velvet + brushed champagne & liquid platinum
    vec3 darkOuter = world * (0.17 + 0.04 * sin(uTime * 0.55)) * (1.0 - mask);
    vec3 darkInside = 1.0 - (1.0 - rimCol * 0.56) * (1.0 - innerWorld * 0.78);
    vec3 darkCol = mix(darkOuter, darkInside, mask);
    darkCol += (vec3(0.84, 0.72, 0.54) * rimLum * 0.62 + vec3(0.95, 0.94, 0.92) * smoothstep(0.24, 0.95, rimLum) * 0.5) * 0.34;
    float vig = smoothstep(0.96, 0.28, length((uv - 0.5) * vec2(1.05, 0.85)));
    darkCol *= (0.46 + 0.54 * vig);

    // Light Monograph: seamless sunlit porcelain ivory + crisp architectural bronze/crystal sculpture inside silhouette
    vec3 porcelain = vec3(0.9725, 0.9647, 0.9451); // Exact match #f8f6f1
    vec3 lightWorld = texture2D(uWorldLight, wuv).rgb;
    // Slight editorial contrast punch inside the silhouette so brass & clear crystal pop sharply
    vec3 lightSculpt = pow(max(lightWorld, vec3(0.0)), vec3(1.18)) * 0.96;
    // Subtle dark charcoal contour tracing along the original rim highlights
    float crispRim = smoothstep(0.18, 0.88, rimLum);
    vec3 lightInside = mix(lightSculpt * vec3(0.97, 0.95, 0.92), vec3(0.18, 0.14, 0.10), crispRim * 0.42);
    // Faint sunlit outer echo bleeding gracefully onto porcelain (no muddy grey box!)
    vec3 lightOuter = mix(porcelain, lightWorld, 0.09 * (1.0 - mask));
    vec3 lightCol = mix(lightOuter, lightInside, smoothstep(0.08, 0.92, mask));

    vec3 color = mix(darkCol, lightCol, uLightMode) * uReady;
    color += (hash(uv * 820.0 + fract(uTime)) - 0.5) * mix(0.016, 0.006, uLightMode);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export interface DoubleExposureController {
  setPaused: (paused: boolean) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  destroy: () => void;
}

export function initDoubleExposure(canvas: HTMLCanvasElement): DoubleExposureController {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  } catch {
    return { setPaused: () => {}, setTheme: () => {}, destroy: () => {} };
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const loader = new THREE.TextureLoader();
  let loadedCount = 0;

  const uniforms = {
    uSilhouette: { value: null as THREE.Texture | null },
    uMask: { value: null as THREE.Texture | null },
    uWorld: { value: null as THREE.Texture | null },
    uWorldLight: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0.55, 0.52) },
    uVelocity: { value: 0 },
    uReady: { value: 0 },
    uLightMode: { value: document.documentElement.getAttribute('data-theme') === 'light' ? 1 : 0 },
  };

  const onTexLoad = () => {
    loadedCount += 1;
  };

  const loadTex = (url: string) => {
    const t = loader.load(url, onTexLoad);
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    return t;
  };

  const texSil = loadTex('./assets/hero-silhouette.jpg');
  const texMask = loadTex('./assets/hero-silhouette-mask.png');
  const texWorld = loadTex('./assets/hero-world.jpg');
  const texWorldLight = loadTex('./assets/hero-world-light.jpg');
  uniforms.uSilhouette.value = texSil;
  uniforms.uMask.value = texMask;
  uniforms.uWorld.value = texWorld;
  uniforms.uWorldLight.value = texWorldLight;

  const geo = new THREE.PlaneGeometry(2, 2);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: DE_VERTEX,
    fragmentShader: DE_FRAGMENT,
  });
  scene.add(new THREE.Mesh(geo, mat));

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    renderer.setSize(Math.round(r.width), Math.round(r.height), false);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const targetPtr = new THREE.Vector2(0.55, 0.52);
  const lastPtr = new THREE.Vector2(0.55, 0.52);
  let velocity = 0;
  let paused = reducedMotion;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(1, r.width);
    const ny = 1 - (e.clientY - r.top) / Math.max(1, r.height);
    const dv = Math.hypot(nx - lastPtr.x, ny - lastPtr.y);
    velocity = Math.min(1.0, velocity + dv * 4.2);
    lastPtr.set(nx, ny);
    targetPtr.set(nx, ny);
  };
  const onLeave = () => {
    targetPtr.set(0.55, 0.52);
  };

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  let rafId = 0;
  let lastTs = performance.now();

  const loop = (ts: number) => {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (loadedCount >= 4 && uniforms.uReady.value < 1) {
      uniforms.uReady.value = Math.min(1, uniforms.uReady.value + dt * 2.2);
    }

    if (!paused) {
      uniforms.uTime.value += dt;
    }

    uniforms.uPointer.value.lerp(targetPtr, 0.12);
    velocity *= 0.92;
    uniforms.uVelocity.value = velocity;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);

  return {
    setPaused: (p: boolean) => {
      paused = p;
    },
    setTheme: (theme: 'dark' | 'light') => {
      uniforms.uLightMode.value = theme === 'light' ? 1 : 0;
    },
    destroy: () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      texSil.dispose();
      texMask.dispose();
      texWorld.dispose();
      texWorldLight.dispose();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    },
  };
}
