import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  WebGLRenderer,
} from 'three';

/**
 * Hero'nun 3D sahnesi: ortada CorvenTech çekirdeği, çevresinde her biri bir ürünü temsil eden
 * eğik yörüngeler ve üzerlerinde iz bırakarak dolaşan düğümler. 2D HeroCanvas'ın üç boyutlu hâli.
 *
 * Bu dosya yalnızca tarayıcıda, dinamik import ile yüklenir (Three.js ana pakete girmez).
 * mountHeroScene(canvas, host) sahneyi kurar ve temizleme fonksiyonu döner.
 * WebGL yoksa hata fırlatır; çağıran taraf 2D sürümde kalır.
 */

const TAU = Math.PI * 2;

/** a/b = yarı eksenler (dünya birimi), tilt/incline = derece, period = saniye. */
const ORBITS = [
  { a: 1.5, b: 1.25, tilt: -24, incline: 62, period: 18, phase: 0.12, dir: 1, accent: true },
  { a: 2.1, b: 1.8, tilt: 27, incline: 70, period: 24, phase: 0.58, dir: -1, accent: false },
  { a: 2.7, b: 2.3, tilt: -62, incline: 58, period: 30, phase: 0.33, dir: 1, accent: true },
  { a: 3.3, b: 2.9, tilt: 9, incline: 74, period: 36, phase: 0.84, dir: 1, accent: false },
];

const TRAIL_LENGTH = 22; // düğümün arkasındaki iz noktası sayısı
const TRAIL_STEP = 0.022; // iz noktaları arası açı (radyan)
const DUST_COUNT = 260;

function cssColor(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new Color(/^#[0-9a-f]{6}$/i.test(value) ? value : fallback);
}

/** Yumuşak, ortası parlak dairesel ışık dokusu (çekirdek ve düğüm halesi için). */
function makeGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

export function mountHeroScene(canvas, host) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setClearColor(0x000000, 0);

  const accent = cssColor('--color-accent', '#7c3aed');
  const accentLight = cssColor('--color-accent-light', '#a06cff');
  const white = new Color('#ffffff');

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  // Bütün sistem bu grupta: fareyle bu grup eğilir.
  const system = new Group();
  scene.add(system);

  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };
  const glowTexture = track(makeGlowTexture());

  // --- Çekirdek: tel kafes ikosahedron + parlak iç küre + hale
  const core = new Group();
  const shell = new Mesh(
    track(new IcosahedronGeometry(0.62, 1)),
    track(new MeshBasicMaterial({ color: accentLight, wireframe: true, transparent: true, opacity: 0.4 })),
  );
  const inner = new Mesh(
    track(new SphereGeometry(0.26, 24, 24)),
    track(new MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.95 })),
  );
  const coreGlow = new Sprite(
    track(
      new SpriteMaterial({
        map: glowTexture,
        color: accent,
        transparent: true,
        opacity: 0.85,
        blending: AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );
  coreGlow.scale.setScalar(2.6);
  core.add(coreGlow, inner, shell);
  system.add(core);

  // --- Yörüngeler, düğümler ve izler
  const nodeGeometry = track(new SphereGeometry(0.06, 16, 16));
  const nodeMaterial = track(new MeshBasicMaterial({ color: white }));
  const nodeGlowMaterial = track(
    new SpriteMaterial({
      map: glowTexture,
      color: accentLight,
      transparent: true,
      opacity: 0.6,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
  const trailMaterial = track(
    new PointsMaterial({
      size: 0.07,
      vertexColors: true,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );

  const orbits = ORBITS.map((orbit) => {
    const plane = new Group();
    plane.rotation.set((orbit.incline * Math.PI) / 180, 0, (orbit.tilt * Math.PI) / 180);
    system.add(plane);

    const segments = 160;
    const ring = new Float32Array(segments * 3);
    for (let i = 0; i < segments; i++) {
      const t = (i / segments) * TAU;
      ring[i * 3] = orbit.a * Math.cos(t);
      ring[i * 3 + 1] = orbit.b * Math.sin(t);
    }
    const ringGeometry = track(new BufferGeometry());
    ringGeometry.setAttribute('position', new BufferAttribute(ring, 3));
    const line = new LineLoop(
      ringGeometry,
      track(
        new LineBasicMaterial({
          color: orbit.accent ? accentLight : white,
          transparent: true,
          opacity: orbit.accent ? 0.32 : 0.16,
          depthWrite: false,
        }),
      ),
    );
    plane.add(line);

    const node = new Mesh(nodeGeometry, nodeMaterial);
    const glow = new Sprite(nodeGlowMaterial);
    glow.scale.setScalar(0.42);
    node.add(glow);
    plane.add(node);

    // İz: renk koyulaştıkça (eklemeli karışımda) saydamlaşır.
    const trailPositions = new Float32Array(TRAIL_LENGTH * 3);
    const trailColors = new Float32Array(TRAIL_LENGTH * 3);
    for (let i = 0; i < TRAIL_LENGTH; i++) {
      const fade = (1 - i / TRAIL_LENGTH) ** 1.6 * 0.85;
      trailColors[i * 3] = accentLight.r * fade;
      trailColors[i * 3 + 1] = accentLight.g * fade;
      trailColors[i * 3 + 2] = accentLight.b * fade;
    }
    const trailGeometry = track(new BufferGeometry());
    trailGeometry.setAttribute('position', new BufferAttribute(trailPositions, 3));
    trailGeometry.setAttribute('color', new BufferAttribute(trailColors, 3));
    plane.add(new Points(trailGeometry, trailMaterial));

    return { orbit, node, trailPositions, trailGeometry };
  });

  // --- Arka plandaki ince toz
  const dust = new Float32Array(DUST_COUNT * 3);
  for (let i = 0; i < DUST_COUNT; i++) {
    const r = 3.5 + Math.random() * 5;
    const theta = Math.random() * TAU;
    const phi = Math.acos(2 * Math.random() - 1);
    dust[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    dust[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    dust[i * 3 + 2] = r * Math.cos(phi);
  }
  const dustGeometry = track(new BufferGeometry());
  dustGeometry.setAttribute('position', new BufferAttribute(dust, 3));
  const dustPoints = new Points(
    dustGeometry,
    track(
      new PointsMaterial({
        size: 0.03,
        color: white,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        sizeAttenuation: true,
      }),
    ),
  );
  system.add(dustPoints);

  // --- Boyutlandırma: masaüstünde sistem yazının sağında, dar ekranda ortada ve küçük durur.
  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    const narrow = width < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    const halfHeight = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const halfWidth = halfHeight * camera.aspect;
    // Masaüstünde çekirdek ekranın sağ üçte birinde durur; parlaması başlığın arkasına düşmez.
    // Dar ekranda yazı tüm genişliği kaplar: sistem sağ alt köşeye, kısmen ekran dışına çekilir.
    // Orta genişlikte (tablet, küçük dizüstü) başlık daha geniş yer kaplar: çekirdek daha sağa itilir.
    system.position.x = halfWidth * (narrow ? 0.62 : width < 1200 ? 0.66 : 0.45);
    system.position.y = narrow ? -halfHeight * 0.72 : 0;
    // Yükseklik ölçü alınır; dış yörüngeler sağ kenardan biraz taşabilir (2D sürümdeki gibi).
    const fit = narrow ? halfWidth / 3.2 : halfHeight / 3.1;
    system.scale.setScalar(Math.min(1.25, fit));
  }

  // --- Fare ile eğilme (yumuşatılmış)
  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  function onPointerMove(event) {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  }

  // --- Döngü: yalnızca bölüm görünürken ve sekme açıkken çalışır.
  let frameId = null;
  let last = 0;
  let elapsed = 0;
  let onScreen = true;

  function update(seconds) {
    core.rotation.y = seconds * 0.25;
    core.rotation.x = seconds * 0.12;
    shell.scale.setScalar(1 + Math.sin(seconds * 1.6) * 0.03);
    dustPoints.rotation.y = seconds * 0.01;

    for (const { orbit, node, trailPositions, trailGeometry } of orbits) {
      const phi = (orbit.phase + (orbit.dir * seconds) / orbit.period) * TAU;
      node.position.set(orbit.a * Math.cos(phi), orbit.b * Math.sin(phi), 0);
      for (let i = 0; i < TRAIL_LENGTH; i++) {
        const p = phi - orbit.dir * (i + 1) * TRAIL_STEP;
        trailPositions[i * 3] = orbit.a * Math.cos(p);
        trailPositions[i * 3 + 1] = orbit.b * Math.sin(p);
      }
      trailGeometry.attributes.position.needsUpdate = true;
    }

    tilt.x += (pointer.y * 0.22 - tilt.x) * 0.04;
    tilt.y += (pointer.x * 0.35 - tilt.y) * 0.04;
    system.rotation.x = 0.18 + tilt.x;
    system.rotation.y = seconds * 0.04 + tilt.y;
  }

  function frame(now) {
    const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    elapsed += delta;
    update(elapsed);
    renderer.render(scene, camera);
    frameId = requestAnimationFrame(frame);
  }

  function start() {
    if (frameId !== null || !onScreen || document.hidden) return;
    last = 0;
    frameId = requestAnimationFrame(frame);
  }

  function stop() {
    if (frameId === null) return;
    cancelAnimationFrame(frameId);
    frameId = null;
  }

  const resizeObserver = new ResizeObserver(() => {
    resize();
    if (frameId === null) renderer.render(scene, camera);
  });
  const visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) start();
      else stop();
    },
    { threshold: 0.02 },
  );
  const onVisibility = () => (document.hidden ? stop() : start());

  resize();
  update(0);
  renderer.render(scene, camera); // ilk kare hemen çizilir
  resizeObserver.observe(host);
  visibilityObserver.observe(host);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  start();

  return () => {
    stop();
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pointermove', onPointerMove);
    disposables.forEach((item) => item.dispose());
    renderer.dispose();
  };
}
