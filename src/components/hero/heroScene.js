import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  HalfFloatType,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineLoop,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  NoToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Hero'nun sinematik 3D sahnesi: ışığı kıran gökkuşağı yansımalı cam bir küre, içinde parlayan
 * CorvenTech çekirdeği, çevresinde her biri bir ürünü temsil eden yörüngeler ve iz bırakan düğümler.
 * Parlak noktalar bloom ile ışıldar; sahne açılışta kameraya yaklaşarak belirir, sayfa kaydıkça
 * kamera çekirdeğe doğru ilerler.
 *
 * Yalnızca tarayıcıda, dinamik import ile yüklenir (Three.js ana pakete girmez).
 * mountHeroScene(canvas, host) sahneyi kurar ve temizleme fonksiyonu döner; WebGL yoksa hata fırlatır.
 *
 * Tuval opak çizilir (bloom şeffaf zeminde güvenilir değil); zemin rengi sayfanın `ink` rengidir,
 * alt kenar HeroBackdrop'taki maske ile sayfaya karışır.
 */

const TAU = Math.PI * 2;

/** a/b = yarı eksenler (dünya birimi), tilt/incline = derece, period = saniye. */
const ORBITS = [
  { a: 1.75, b: 1.5, tilt: -24, incline: 64, period: 18, phase: 0.12, dir: 1, accent: true },
  { a: 2.3, b: 2.0, tilt: 27, incline: 72, period: 24, phase: 0.58, dir: -1, accent: false },
  { a: 2.85, b: 2.45, tilt: -62, incline: 58, period: 30, phase: 0.33, dir: 1, accent: true },
  { a: 3.4, b: 3.0, tilt: 9, incline: 76, period: 36, phase: 0.84, dir: 1, accent: false },
];

const TRAIL_LENGTH = 34; // düğümün arkasındaki iz noktası sayısı
const TRAIL_STEP = 0.018; // iz noktaları arası açı (radyan)
const INTRO_SECONDS = 2.4;
const CAMERA_Z = 11;

const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const clamp01 = (t) => Math.min(1, Math.max(0, t));

function cssColor(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new Color(/^#[0-9a-f]{6}$/i.test(value) ? value : fallback);
}

/** Küresel kabukta rastgele noktalar (toz bulutu). */
function shellPoints(count, minR, maxR) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = minR + Math.random() * (maxR - minR);
    const theta = Math.random() * TAU;
    const phi = Math.acos(2 * Math.random() - 1);
    out[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    out[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    out[i * 3 + 2] = r * Math.cos(phi);
  }
  return out;
}

export function mountHeroScene(canvas, host) {
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  // Renkler sayfadaki CSS renkleriyle birebir kalsın: ton eşleme yok, parlama bloom'dan gelir.
  renderer.toneMapping = NoToneMapping;

  const ink = cssColor('--color-ink', '#0d0b17');
  const accent = cssColor('--color-accent', '#7c3aed');
  const accentLight = cssColor('--color-accent-light', '#a06cff');
  const white = new Color('#ffffff');
  // Temizleme rengi bu hatta (RenderPass → OutputPass) iki kez sRGB'ye çevrilir; bir kez daha
  // doğrusala indirilerek sayfanın zemin rengiyle birebir eşleşmesi sağlanır.
  renderer.setClearColor(ink.clone().convertSRGBToLinear(), 1);

  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA_Z);

  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  // Cam kürenin yansımaları için yumuşak stüdyo ortamı (yalnızca yansıma; arka plan görünmez).
  const pmrem = new PMREMGenerator(renderer);
  const envTexture = track(pmrem.fromScene(new RoomEnvironment(), 0.04).texture);
  pmrem.dispose();
  scene.environment = envTexture;

  // Kamera hareketinden ayrı: sistem fareyle eğilir, sahne yerleşimi `rig` ile yapılır.
  const rig = new Group();
  const system = new Group();
  rig.add(system);
  scene.add(rig);

  // --- Çekirdek: parlayan iç küre + ışığı kıran cam kabuk + dönen tel kafes
  const core = new Group();

  const innerMaterial = track(new MeshBasicMaterial({ color: accentLight.clone().multiplyScalar(2.2) }));
  const inner = new Mesh(track(new SphereGeometry(0.34, 32, 32)), innerMaterial);

  const glass = new Mesh(
    track(new IcosahedronGeometry(1.0, 12)),
    track(
      new MeshPhysicalMaterial({
        color: white,
        metalness: 0,
        roughness: 0.06,
        transmission: 1,
        thickness: 1.4,
        ior: 1.42,
        iridescence: 1,
        iridescenceIOR: 1.3,
        iridescenceThicknessMinimum: 120,
        iridescenceThicknessMaximum: 720,
        attenuationColor: accentLight,
        attenuationDistance: 2.2,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.35,
      }),
    ),
  );

  const lattice = new Mesh(
    track(new IcosahedronGeometry(1.32, 1)),
    track(
      new MeshBasicMaterial({
        color: accentLight,
        wireframe: true,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    ),
  );

  core.add(inner, glass, lattice);
  system.add(core);

  // --- Yörüngeler, düğümler ve izler
  const nodeGeometry = track(new SphereGeometry(0.055, 16, 16));
  // 1'in üstündeki renk değerleri bloom eşiğini aşar: düğümler ışıldar.
  const nodeMaterial = track(new MeshBasicMaterial({ color: white.clone().multiplyScalar(3) }));
  const trailMaterial = track(
    new PointsMaterial({
      size: 0.06,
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

    const segments = 200;
    const ring = new Float32Array(segments * 3);
    for (let i = 0; i < segments; i++) {
      const t = (i / segments) * TAU;
      ring[i * 3] = orbit.a * Math.cos(t);
      ring[i * 3 + 1] = orbit.b * Math.sin(t);
    }
    const ringGeometry = track(new BufferGeometry());
    ringGeometry.setAttribute('position', new BufferAttribute(ring, 3));
    plane.add(
      new LineLoop(
        ringGeometry,
        track(
          new LineBasicMaterial({
            color: orbit.accent ? accentLight : white,
            transparent: true,
            opacity: orbit.accent ? 0.38 : 0.18,
            depthWrite: false,
          }),
        ),
      ),
    );

    const node = new Mesh(nodeGeometry, nodeMaterial);
    plane.add(node);

    // İz: eklemeli karışımda renk koyulaştıkça saydamlaşır; baş tarafı bloom'a girecek kadar parlak.
    const trailPositions = new Float32Array(TRAIL_LENGTH * 3);
    const trailColors = new Float32Array(TRAIL_LENGTH * 3);
    for (let i = 0; i < TRAIL_LENGTH; i++) {
      const fade = (1 - i / TRAIL_LENGTH) ** 1.8 * 1.6;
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

  // --- Toz: ince beyaz katman + seyrek, iri mor katman (derinlik hissi)
  const dust = new Group();
  const fineGeometry = track(new BufferGeometry());
  fineGeometry.setAttribute('position', new BufferAttribute(shellPoints(700, 3.8, 11), 3));
  dust.add(
    new Points(
      fineGeometry,
      track(
        new PointsMaterial({ size: 0.028, color: white, transparent: true, opacity: 0.45, depthWrite: false }),
      ),
    ),
  );
  const glowGeometry = track(new BufferGeometry());
  glowGeometry.setAttribute('position', new BufferAttribute(shellPoints(90, 4.5, 9), 3));
  dust.add(
    new Points(
      glowGeometry,
      track(
        new PointsMaterial({
          size: 0.07,
          color: accent.clone().multiplyScalar(1.6),
          transparent: true,
          opacity: 0.8,
          blending: AdditiveBlending,
          depthWrite: false,
        }),
      ),
    ),
  );
  system.add(dust);

  // --- Son işlem: MSAA'lı HDR hedef → sahne → bloom → çıktı (sRGB)
  const target = track(new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 }));
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.85, 0.55, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // --- Boyutlandırma ve yerleşim
  let width = 0;
  let height = 0;
  let narrow = false;
  const layout = { x: 0, y: 0, scale: 1, look: 0.35 };

  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    narrow = width < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, narrow ? 1.25 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(dpr);
    composer.setSize(width, height);
    // Bloom yarı çözünürlükte: görüntü farkı yok, maliyet dörtte bir.
    bloom.resolution.set(Math.round(width / 2), Math.round(height / 2));
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    const halfHeight = Math.tan((camera.fov * Math.PI) / 360) * CAMERA_Z;
    const halfWidth = halfHeight * camera.aspect;
    // Geniş ekranda çekirdek başlığın sağında. Başlığın neredeyse tüm genişliği kapladığı orta ve dar
    // ekranlarda sistem, paragraf ve düğmelerin sağ altındaki boş alana iner.
    // (Geniş ekranda kamera sisteme hafifçe döner; görünen kayma buradaki değerin yaklaşık üçte ikisidir.)
    if (narrow) {
      Object.assign(layout, { x: halfWidth * 0.72, y: -halfHeight * 0.8, scale: halfWidth / 4.2, look: 0 });
    } else if (width < 1200) {
      Object.assign(layout, { x: halfWidth * 0.66, y: -halfHeight * 0.45, scale: halfHeight / 4.8, look: 0 });
    } else {
      Object.assign(layout, { x: halfWidth * 0.74, y: 0, scale: Math.min(1.1, halfHeight / 3.5), look: 0.35 });
    }
  }

  // --- Fare ile eğilme (yumuşatılmış)
  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  function onPointerMove(event) {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  }

  // --- Kare güncellemesi
  let scroll = 0;

  function update(seconds) {
    const intro = easeOutCubic(clamp01(seconds / INTRO_SECONDS));

    // Kaydırma: hero ekrandan çıkarken kamera çekirdeğe yaklaşır, sistem hafifçe yukarı döner.
    const target01 = clamp01(window.scrollY / Math.max(1, height));
    scroll += (target01 - scroll) * 0.08;

    rig.position.set(layout.x, layout.y + scroll * 0.6, 0);
    rig.scale.setScalar(layout.scale * (0.72 + 0.28 * intro));
    camera.position.z = CAMERA_Z + (1 - intro) * 4 - scroll * 3.2;
    camera.lookAt(rig.position.x * layout.look, rig.position.y * layout.look, 0);

    inner.scale.setScalar(1 + Math.sin(seconds * 1.7) * 0.06);
    innerMaterial.color.copy(accentLight).multiplyScalar(2.2 + (1 - intro) * 3);
    glass.rotation.y = seconds * 0.12;
    glass.rotation.x = seconds * 0.07;
    lattice.rotation.y = -seconds * 0.18;
    lattice.rotation.z = seconds * 0.06;
    dust.rotation.y = seconds * 0.012;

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

    tilt.x += (pointer.y * 0.2 - tilt.x) * 0.04;
    tilt.y += (pointer.x * 0.32 - tilt.y) * 0.04;
    system.rotation.x = 0.2 + tilt.x + scroll * 0.5;
    system.rotation.y = seconds * 0.035 + tilt.y;
  }

  // --- Döngü: yalnızca bölüm görünürken ve sekme açıkken çalışır.
  let frameId = null;
  let last = 0;
  let elapsed = 0;
  let onScreen = true;

  function frame(now) {
    const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    elapsed += delta;
    update(elapsed);
    composer.render();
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
    if (frameId === null) {
      update(elapsed);
      composer.render();
    }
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
  composer.render(); // ilk kare hemen çizilir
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
    bloom.dispose();
    composer.dispose();
    renderer.dispose();
  };
}
