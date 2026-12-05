import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NormalBlending,
  NoToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  PointsMaterial,
  Scene,
  Shape,
  ShapeGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';
import { company, references } from '../../data/site';

/**
 * Hero'nun 3D sahnesi: yaptığımız işler havada süzülen cihazlar olarak.
 * Gerçek referans sitelerimizin ekran görüntüleri tarayıcı pencerelerinde, yanında örnek bir yönetim
 * paneli ve Instagram profili açık bir telefon durur; "web sitesi, panel ve sosyal medya tek ekipten"
 * cümlesinin kendisi. Cihazlar pahlı metal çerçeveli, camları stüdyo ışığını yansıtır.
 *
 * Akıcılık için hafif tutuldu: son işlem (bloom, alan derinliği) ve ışık kıran cam yok, sahne tek
 * geçişte doğrudan çizilir. Kare süresi uzarsa çözünürlük kendiliğinden düşer.
 *
 * Yalnızca tarayıcıda, dinamik import ile yüklenir (Three.js ana pakete girmez).
 * mountHeroScene(canvas, host) sahneyi kurar ve temizleme fonksiyonu döner; WebGL yoksa hata fırlatır.
 */

const INTRO_SECONDS = 2.6;
const MIP_BIAS = -0.75; // ekran dokularında keskinlik (negatif = daha net, fazlası titreme yapar)
const CAMERA_Z = 11;
// Grubun yerleşim merkezine göre ekranda görünen sol kenarı ve sağa doğru sığması gereken toplam genişliği
// (perspektif dahil, ölçek 1'de). Arka pencerenin sağ yarısı ekran dışına taşabilir.
const GROUP_LEFT = 2.6;
const GROUP_SPAN = 5.2;
// Dar ekran yerleşimi için grubun merkezden üst ve alt uzantısı (perspektif dahil, ölçek 1'de).
const GROUP_TOP = 2.9;
const GROUP_BOTTOM = 2.0;

/** Tarayıcı penceresi dokusu: üst çubuk + 1200×750 ekran görüntüsü. */
const SHOT_W = 1200;
const SHOT_H = 750;
const BAR_H = 64;
const WINDOW_W = 3.2;
const WINDOW_H = (WINDOW_W * (SHOT_H + BAR_H)) / SHOT_W;

/** Telefon dokusu ve boyutu. */
const PHONE_TEX_W = 600;
const PHONE_TEX_H = 1240;
const PHONE_W = 1.05;
const PHONE_H = (PHONE_W * PHONE_TEX_H) / PHONE_TEX_W;

/** Pencerelerde gösterilecek referanslar (sırasıyla: öndeki, ortadaki, en arkadaki). */
const WINDOW_SITES = ['kirik-zeytin', 'alora-dreams-garden', 'atilgan-rent-a-car'];

/**
 * Cihazların grup içindeki yerleri (dünya birimi). `float` süzülme genliği, `phase` süzülme fazı,
 * `delay` açılıştaki gecikme, `dim` uzaktaki cihazı karartma oranıdır (derinlik hissi).
 */
const SLOTS = {
  panel: { pos: [-1.05, 1.0, -1.7], rot: [0, 0.06, 0], float: 0.06, phase: 0.4, delay: 0, dim: 0.82 },
  back: { pos: [2.1, 1.85, -3.6], rot: [0, 0.1, 0], float: 0.05, phase: 2.1, delay: 0.1, dim: 0.55 },
  mid: { pos: [1.0, 0.5, -0.65], rot: [0, -0.04, 0], float: 0.07, phase: 1.3, delay: 0.18, dim: 0.9 },
  front: { pos: [-0.25, -0.62, 0.45], rot: [0, 0, 0], float: 0.05, phase: 3.0, delay: 0.3, dim: 1 },
  phone: { pos: [1.95, -0.7, 1.35], rot: [0, -0.12, 0.02], float: 0.08, phase: 4.2, delay: 0.42, dim: 1 },
};

const easeOutCubic = (t) => 1 - (1 - t) ** 3;
const clamp01 = (t) => Math.min(1, Math.max(0, t));

function cssColor(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new Color(/^#[0-9a-f]{6}$/i.test(value) ? value : fallback);
}

function roundedRectShape(w, h, r) {
  const x = -w / 2;
  const y = -h / 2;
  const s = new Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Köşeleri yuvarlatılmış ekran yüzeyi; UV'ler dokuyu tam kaplayacak şekilde 0–1 aralığına çekilir. */
function screenGeometry(w, h, r) {
  const geometry = new ShapeGeometry(roundedRectShape(w, h, r), 8);
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  return geometry;
}

/** Ekranın arkasındaki pahlı metal gövde; ön yüzü ekranın hemen arkasında biter. */
function bodyGeometry(w, h, r, border) {
  const depth = 0.05;
  const bevel = 0.022;
  const geometry = new ExtrudeGeometry(roundedRectShape(w + border * 2, h + border * 2, r + border), {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 10,
  });
  geometry.translate(0, 0, -(depth + bevel) - 0.004);
  return geometry;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

const FONT = "Geist, 'Segoe UI', system-ui, sans-serif";

/** Pencerenin üst çubuğu: üç nokta ve ortada adres kutusu. */
function drawBrowserBar(ctx, label) {
  ctx.fillStyle = '#1c1c20';
  ctx.fillRect(0, 0, SHOT_W, BAR_H);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(36 + i * 28, BAR_H / 2, 8.5, 0, Math.PI * 2);
    ctx.fill();
  });
  roundRect(ctx, 190, 14, SHOT_W - 380, BAR_H - 28, 10);
  ctx.fillStyle = '#111114';
  ctx.fill();
  ctx.fillStyle = '#d4d4d8';
  ctx.font = `600 22px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, SHOT_W / 2, BAR_H / 2 + 1);
}

/** Referans sitesi penceresi: görüntü gelene kadar koyu zemin. */
function drawSiteWindow(ctx, domain, img) {
  drawBrowserBar(ctx, domain);
  if (img) ctx.drawImage(img, 0, BAR_H, SHOT_W, SHOT_H);
  else {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, BAR_H, SHOT_W, SHOT_H);
  }
}

/** Örnek yönetim paneli: kenar menü, gösterge kartları, alan grafiği, halka grafik, tablo. */
function drawDashboard(ctx, accent, accentLight) {
  drawBrowserBar(ctx, 'Yönetim Paneli');
  const top = BAR_H;
  ctx.fillStyle = '#121215';
  ctx.fillRect(0, top, SHOT_W, SHOT_H);

  const skel = (x, y, w, h, color = 'rgba(255,255,255,0.14)') => {
    roundRect(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const card = (x, y, w, h) => {
    roundRect(ctx, x, y, w, h, 14);
    ctx.fillStyle = '#1b1b1f';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  // Kenar menü
  ctx.fillStyle = '#161619';
  ctx.fillRect(0, top, 220, SHOT_H);
  const logo = ctx.createLinearGradient(28, top + 28, 64, top + 64);
  logo.addColorStop(0, '#6330cc');
  logo.addColorStop(1, '#a06cff');
  roundRect(ctx, 28, top + 28, 36, 36, 9);
  ctx.fillStyle = logo;
  ctx.fill();
  skel(76, top + 39, 100, 14, 'rgba(255,255,255,0.5)');
  for (let i = 0; i < 7; i++) {
    const y = top + 110 + i * 56;
    if (i === 0) {
      roundRect(ctx, 16, y - 14, 188, 46, 10);
      ctx.fillStyle = 'rgba(124,58,237,0.28)';
      ctx.fill();
    }
    roundRect(ctx, 32, y, 18, 18, 5);
    ctx.fillStyle = i === 0 ? accentLight : 'rgba(255,255,255,0.28)';
    ctx.fill();
    skel(64, y + 3, [92, 76, 104, 68, 88, 96, 72][i], 12, i === 0 ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.2)');
  }

  // Başlık
  skel(252, top + 30, 240, 20, 'rgba(255,255,255,0.8)');
  skel(252, top + 62, 170, 12);
  roundRect(ctx, 1040, top + 28, 130, 42, 10);
  ctx.fillStyle = accent;
  ctx.fill();
  skel(1066, top + 43, 78, 12, 'rgba(255,255,255,0.85)');

  // Gösterge kartları
  [
    ['1.284', '+12%'],
    ['%38', '+4%'],
    ['312', '+21%'],
    ['4,9', '+0,2'],
  ].forEach(([value, trend], i) => {
    const x = 252 + i * 232;
    const y = top + 100;
    card(x, y, 212, 118);
    skel(x + 20, y + 22, 90, 11);
    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 40px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x + 20, y + 88);
    roundRect(ctx, x + 136, y + 62, 58, 28, 8);
    ctx.fillStyle = 'rgba(40,200,120,0.16)';
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.font = `700 16px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(trend, x + 165, y + 82);
  });

  // Alan grafiği
  const gx = 252;
  const gy = top + 240;
  const gw = 600;
  const gh = 300;
  card(gx, gy, gw, gh);
  skel(gx + 22, gy + 22, 140, 13, 'rgba(255,255,255,0.55)');
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const y = gy + 80 + i * 52;
    ctx.beginPath();
    ctx.moveTo(gx + 22, y);
    ctx.lineTo(gx + gw - 22, y);
    ctx.stroke();
  }
  const values = [0.32, 0.45, 0.38, 0.58, 0.52, 0.7, 0.62, 0.8, 0.74, 0.92];
  const px = (i) => gx + 22 + (i / (values.length - 1)) * (gw - 44);
  const py = (v) => gy + gh - 30 - v * (gh - 130);
  const curve = () => {
    ctx.moveTo(px(0), py(values[0]));
    for (let i = 1; i < values.length; i++) {
      const cx = (px(i - 1) + px(i)) / 2;
      ctx.bezierCurveTo(cx, py(values[i - 1]), cx, py(values[i]), px(i), py(values[i]));
    }
  };
  const area = ctx.createLinearGradient(0, gy + 80, 0, gy + gh - 30);
  area.addColorStop(0, 'rgba(160,108,255,0.45)');
  area.addColorStop(1, 'rgba(160,108,255,0)');
  ctx.beginPath();
  curve();
  ctx.lineTo(px(values.length - 1), gy + gh - 30);
  ctx.lineTo(px(0), gy + gh - 30);
  ctx.closePath();
  ctx.fillStyle = area;
  ctx.fill();
  ctx.beginPath();
  curve();
  ctx.strokeStyle = accentLight;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(px(7), py(values[7]), 7, 0, Math.PI * 2);
  ctx.fill();

  // Halka grafik
  const dx = 872;
  card(dx, gy, 298, gh);
  skel(dx + 22, gy + 22, 110, 13, 'rgba(255,255,255,0.55)');
  const cx = dx + 149;
  const cy = gy + 165;
  let start = -Math.PI / 2;
  ctx.lineWidth = 26;
  [
    [0.46, accentLight],
    [0.27, accent],
    [0.17, '#c4b5fd'],
    [0.1, 'rgba(255,255,255,0.18)'],
  ].forEach(([share, color]) => {
    const end = start + share * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 84, start + 0.03, end - 0.03);
    ctx.strokeStyle = color;
    ctx.stroke();
    start = end;
  });
  ctx.fillStyle = '#f8fafc';
  ctx.font = `800 34px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('%46', cx, cy);

  // Tablo
  const ty = gy + gh + 20;
  card(252, ty, 918, SHOT_H - (ty - top) - 22);
  for (let i = 0; i < 3; i++) {
    const y = ty + 30 + i * 46;
    ctx.fillStyle = ['#a06cff', '#c4b5fd', '#7c3aed'][i];
    ctx.beginPath();
    ctx.arc(286, y + 7, 13, 0, Math.PI * 2);
    ctx.fill();
    skel(314, y + 1, [180, 140, 200][i], 12, 'rgba(255,255,255,0.45)');
    skel(600, y + 1, 120, 12);
    skel(820, y + 1, 90, 12);
    roundRect(ctx, 1040, y - 6, 104, 26, 8);
    ctx.fillStyle = i === 1 ? 'rgba(254,188,46,0.16)' : 'rgba(40,200,120,0.16)';
    ctx.fill();
  }
}

/** Telefon: Instagram benzeri profil; ızgara karelerinde referans sitelerinden kesitler. */
function drawPhone(ctx, images, accent, accentLight) {
  const W = PHONE_TEX_W;
  const H = PHONE_TEX_H;
  ctx.fillStyle = '#0b0b0d';
  ctx.fillRect(0, 0, W, H);

  // Durum çubuğu ve kamera adası
  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 24px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('9:41', 52, 44);
  roundRect(ctx, W / 2 - 74, 22, 148, 44, 22);
  ctx.fillStyle = '#000';
  ctx.fill();
  roundRect(ctx, W - 96, 34, 44, 20, 5);
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  roundRect(ctx, W - 92, 38, 30, 12, 3);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();

  // Kullanıcı adı
  ctx.font = `800 30px ${FONT}`;
  ctx.fillText(company.instagram.handle.replace(/^@/, ''), 36, 118);

  // Profil fotoğrafı (hikâye halkası)
  const ring = ctx.createLinearGradient(40, 160, 180, 300);
  ring.addColorStop(0, '#c4b5fd');
  ring.addColorStop(0.5, accentLight);
  ring.addColorStop(1, accent);
  ctx.beginPath();
  ctx.arc(108, 232, 70, 0, Math.PI * 2);
  ctx.fillStyle = ring;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(108, 232, 63, 0, Math.PI * 2);
  ctx.fillStyle = '#0b0b0d';
  ctx.fill();
  const avatar = ctx.createLinearGradient(50, 175, 165, 290);
  avatar.addColorStop(0, '#2a1160');
  avatar.addColorStop(1, '#8f5cf7');
  ctx.beginPath();
  ctx.arc(108, 232, 58, 0, Math.PI * 2);
  ctx.fillStyle = avatar;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 50px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('C', 108, 234);

  // Sayılar
  [
    ['148', 280],
    ['2,4B', 400],
    ['96', 515],
  ].forEach(([value, x]) => {
    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 32px ${FONT}`;
    ctx.fillText(value, x, 214);
    roundRect(ctx, x - 40, 244, 80, 12, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fill();
  });

  // Biyografi ve düğmeler
  [
    [330, 230, 'rgba(255,255,255,0.7)'],
    [358, 380, 'rgba(255,255,255,0.25)'],
    [382, 300, 'rgba(255,255,255,0.25)'],
  ].forEach(([y, w, color]) => {
    roundRect(ctx, 36, y, w, 13, 6.5);
    ctx.fillStyle = color;
    ctx.fill();
  });
  roundRect(ctx, 36, 418, 256, 50, 12);
  ctx.fillStyle = accent;
  ctx.fill();
  roundRect(ctx, 306, 418, 256, 50, 12);
  ctx.fillStyle = '#222226';
  ctx.fill();

  // Gönderi ızgarası
  const gap = 4;
  const size = (W - gap * 2) / 3;
  const top = 500;
  for (let k = 0; k < 12; k++) {
    const x = (k % 3) * (size + gap);
    const y = top + Math.floor(k / 3) * (size + gap);
    if (y > H) break;
    const img = images.length ? images[k % images.length] : null;
    if (img) {
      const side = SHOT_H * 0.62;
      const sx = (((k * 211) % 100) / 100) * (SHOT_W - side);
      const sy = (((k * 37) % 100) / 100) * (SHOT_H - side);
      ctx.drawImage(img, sx, sy, side, side, x, y, size, size);
    } else {
      const g = ctx.createLinearGradient(x, y, x + size, y + size);
      g.addColorStop(0, '#222226');
      g.addColorStop(1, '#2a1160');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, size, size);
    }
  }
}

/** Yansımalar için stüdyo: koyu oda, üstte büyük beyaz softbox, solda mor, sağda beyaz ışık paneli. */
function makeStudio() {
  const studio = new Scene();
  const geometries = [];
  const materials = [];
  const add = (geometry, material, setup) => {
    geometries.push(geometry);
    materials.push(material);
    const mesh = new Mesh(geometry, material);
    setup?.(mesh);
    studio.add(mesh);
  };

  add(new BoxGeometry(24, 24, 24), new MeshBasicMaterial({ color: new Color('#0b0b0d'), side: BackSide }));
  const panel = (w, h, color, intensity, x, y, z) =>
    add(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity), side: DoubleSide }),
      (mesh) => {
        mesh.position.set(x, y, z);
        mesh.lookAt(0, 0, 0);
      },
    );
  panel(14, 3.2, '#ffffff', 3, 0, 9, 2); // üst softbox
  panel(4, 6, '#ffffff', 1.6, -7, 3, 9); // ön-sol ana ışık (camlarda çapraz parlama)
  panel(2.6, 12, '#a06cff', 3, -9, 0, 3); // sol mor şerit
  panel(2.6, 10, '#ffffff', 1.4, 9, -1, -3); // sağ-arka kenar ışığı
  panel(12, 2, '#7c3aed', 2, 0, -8, 5); // alttan mor yansıma

  return {
    studio,
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

/** Arka ışıma: ortası hafif açık grafit (çok az mor), kenarlara doğru sayfanın siyah zeminine iner. */
function makeGlowTexture(ink) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, '#1d1a26');
  g.addColorStop(0.22, '#151419');
  g.addColorStop(0.48, '#0e0e10');
  g.addColorStop(0.72, ink);
  g.addColorStop(1, ink);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Yumuşak kenarlı daire (odak dışı ışık lekeleri ve ekran ışığı için). */
function makeDiscTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.5)');
  g.addColorStop(0.8, 'rgba(255,255,255,0.1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

export function mountHeroScene(canvas, host) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  // Ekran görüntüleri kendi renkleriyle görünsün: ton eşleme yok.
  renderer.toneMapping = NoToneMapping;

  const inkHex = getComputedStyle(document.documentElement).getPropertyValue('--color-ink').trim() || '#0a0a0b';
  const ink = cssColor('--color-ink', '#0a0a0b');
  const accent = cssColor('--color-accent', '#7c3aed');
  const accentLight = new Color('#a78bfa');
  const white = new Color('#ffffff');
  renderer.setClearColor(ink, 1);

  const scene = new Scene();
  const camera = new PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA_Z);

  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };
  let disposed = false;

  // --- Stüdyo yansımaları (bir kez hesaplanır)
  const pmrem = new PMREMGenerator(renderer);
  const { studio, dispose: disposeStudio } = makeStudio();
  scene.environment = track(pmrem.fromScene(studio, 0.03).texture);
  disposeStudio();
  pmrem.dispose();

  // Yerleşim `rig` ile, fare eğimi ve kaydırma `stack` ile yapılır.
  const rig = new Group();
  scene.add(rig);

  const backdrop = new Mesh(
    track(new PlaneGeometry(46, 46)),
    track(new MeshBasicMaterial({ map: track(makeGlowTexture(inkHex)), depthWrite: false })),
  );
  backdrop.position.z = -9;
  rig.add(backdrop);

  const stack = new Group();
  rig.add(stack);

  // --- Ortak geometri ve malzemeler
  const anisotropy = renderer.capabilities.getMaxAnisotropy(); // eğik duran ekranlar da net olsun
  const windowScreen = track(screenGeometry(WINDOW_W, WINDOW_H, 0.07));
  const windowBody = track(bodyGeometry(WINDOW_W, WINDOW_H, 0.07, 0.035));
  const phoneScreen = track(screenGeometry(PHONE_W, PHONE_H, 0.13));
  const phoneBody = track(bodyGeometry(PHONE_W, PHONE_H, 0.13, 0.05));
  const bodyMaterial = track(
    new MeshStandardMaterial({ color: new Color('#6b6b74'), metalness: 1, roughness: 0.28, envMapIntensity: 1.3 }),
  );
  const glowTexture = track(makeDiscTexture());
  const spillMaterial = track(
    new SpriteMaterial({
      map: glowTexture,
      color: accent,
      transparent: true,
      opacity: 0.22,
      blending: NormalBlending,
      depthWrite: false,
    }),
  );

  /** Ekran: görüntü kendi ışığıyla (emissive) görünür, üstündeki parlak cam stüdyoyu yansıtır. */
  function makeScreenMaterial(texture, dim) {
    const material = new MeshStandardMaterial({
      color: new Color('#000000'),
      emissive: white.clone().multiplyScalar(dim),
      emissiveMap: texture,
      metalness: 0.15,
      roughness: 0.12,
      envMapIntensity: 0.5,
    });
    // Pencereler ekranda dokudan küçük görünür; GPU bu durumda dokunun bulanık, küçültülmüş kopyasını
    // (mipmap) seçer. Negatif sapma bir kademe daha keskin kopyayı seçtirir: yazılar net kalır.
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `totalEmissiveRadiance *= texture2D( emissiveMap, vEmissiveMapUv, ${MIP_BIAS.toFixed(2)} ).rgb;`,
      );
    };
    return track(material);
  }

  function makeTexture(width, heightPx) {
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = heightPx;
    const texture = track(new CanvasTexture(surface));
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = anisotropy;
    return { ctx: surface.getContext('2d'), texture };
  }

  const devices = [];
  function addDevice(slotName, screenGeom, bodyGeom, texture, spillScale) {
    const slot = SLOTS[slotName];
    const device = new Group();
    device.add(new Mesh(bodyGeom, bodyMaterial));
    device.add(new Mesh(screenGeom, makeScreenMaterial(texture, slot.dim)));
    const spill = new Sprite(spillMaterial);
    spill.scale.set(spillScale[0], spillScale[1], 1);
    spill.position.z = -0.4;
    device.add(spill);
    stack.add(device);
    devices.push({ device, slot });
  }

  const accentCss = `#${accent.getHexString()}`;
  const accentLightCss = `#${accentLight.getHexString()}`;

  // Yönetim paneli
  const panelTex = makeTexture(SHOT_W, SHOT_H + BAR_H);
  const paintPanel = () => {
    drawDashboard(panelTex.ctx, accentCss, accentLightCss);
    panelTex.texture.needsUpdate = true;
  };
  paintPanel();
  addDevice('panel', windowScreen, windowBody, panelTex.texture, [6, 4.2]);

  // Referans pencereleri
  const siteList = WINDOW_SITES.map((id) => references.find((r) => r.id === id)).filter((r) => r?.image);
  const windows = siteList.map((site, i) => {
    const tex = makeTexture(SHOT_W, SHOT_H + BAR_H);
    drawSiteWindow(tex.ctx, site.domain, null);
    tex.texture.needsUpdate = true;
    addDevice(['front', 'mid', 'back'][i], windowScreen, windowBody, tex.texture, [6, 4.2]);
    return { site, tex };
  });

  // Telefon
  const phoneTex = makeTexture(PHONE_TEX_W, PHONE_TEX_H);
  const paintPhone = (images) => {
    drawPhone(phoneTex.ctx, images, accentCss, accentLightCss);
    phoneTex.texture.needsUpdate = true;
  };
  paintPhone([]);
  addDevice('phone', phoneScreen, phoneBody, phoneTex.texture, [2.6, 4]);

  // Görseller ve yazı tipi gelince dokular yeniden çizilir.
  const allImages = references.filter((r) => r.image);
  Promise.all([document.fonts?.ready, ...allImages.map((r) => loadImage(r.image))]).then(([, ...imgs]) => {
    if (disposed) return;
    const byId = new Map(allImages.map((r, i) => [r.id, imgs[i]]));
    windows.forEach(({ site, tex }) => {
      drawSiteWindow(tex.ctx, site.domain, byId.get(site.id));
      tex.texture.needsUpdate = true;
    });
    paintPanel();
    paintPhone(imgs.filter(Boolean));
    if (frameId === null) render();
  });

  // --- Odak dışı ışık lekeleri (derinlik hissi)
  const bokehMaterials = [accentLight, accent, new Color('#ddd6fe'), new Color('#c4b5fd')].map((color, i) =>
    track(
      new SpriteMaterial({
        map: glowTexture,
        color,
        transparent: true,
        opacity: [0.09, 0.07, 0.14, 0.12][i],
        blending: NormalBlending,
        depthWrite: false,
      }),
    ),
  );
  const bokeh = [];
  for (let i = 0; i < 22; i++) {
    const sprite = new Sprite(bokehMaterials[i % bokehMaterials.length]);
    const near = i % 3 === 0;
    sprite.scale.setScalar(near ? 0.5 + Math.random() * 0.8 : 0.1 + Math.random() * 0.3);
    const base = {
      x: (Math.random() - 0.5) * (near ? 9 : 13),
      y: (Math.random() - 0.5) * (near ? 6 : 8),
      z: near ? 3 + Math.random() * 2.5 : -6 + Math.random() * 4,
      speed: 0.08 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
    };
    sprite.position.set(base.x, base.y, base.z);
    rig.add(sprite);
    bokeh.push({ sprite, base });
  }

  // --- Toz
  const dustPositions = new Float32Array(300 * 3);
  for (let i = 0; i < 300; i++) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 20;
    dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 13;
    dustPositions[i * 3 + 2] = -4 + Math.random() * 7;
  }
  const dustGeometry = track(new BufferGeometry());
  dustGeometry.setAttribute('position', new BufferAttribute(dustPositions, 3));
  const dust = new Points(
    dustGeometry,
    track(new PointsMaterial({ size: 0.02, color: accent, transparent: true, opacity: 0.3, depthWrite: false })),
  );
  scene.add(dust);

  // --- Boyutlandırma ve yerleşim
  let width = 0;
  let height = 0;
  // Ekranın kendi piksel yoğunluğunda çizilir (en fazla 2). Yavaşlıkta düşülebilecek en alt sınır 1:
  // daha aşağısı yazıları bulanıklaştırır.
  const nativeDpr = () => Math.min(window.devicePixelRatio || 1, 2);
  let minDpr = 1;
  let dpr = nativeDpr();
  let dprCeiling = dpr;
  const layout = { x: 0, y: 0, scale: 1, look: 0.3 };

  // Giriş animasyonunda sahne küçültülmüş monitör ekranında durur: o kadar küçük görünen bir tuvali
  // tam çözünürlükte çizmek boşa iştir. Çözünürlük ekrandaki boyuta göre (beşte birlik adımlarla) düşer.
  const introWrap = host.closest('.intro');
  let introStep = 1;
  function introResolution() {
    if (!introWrap || !width) return 1;
    return Math.min(1, Math.max(0.4, Math.ceil((host.getBoundingClientRect().width / width) * 5) / 5));
  }

  function applySize() {
    renderer.setPixelRatio(dpr * introStep);
    renderer.setSize(width, height, false);
  }

  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    const narrow = width < 768;
    // Yavaşlık nedeniyle düşürülmüş çözünürlük korunur; ekran değişirse yeni sınırlara oturtulur.
    const ceiling = narrow ? Math.min(nativeDpr(), 1.5) : nativeDpr();
    minDpr = Math.min(1, ceiling);
    dpr = Math.min(Math.max(dpr, minDpr), ceiling);
    if (ceiling !== dprCeiling) {
      dpr = ceiling;
      dprCeiling = ceiling;
    }
    applySize();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    const halfHeight = Math.tan((camera.fov * Math.PI) / 360) * CAMERA_Z;
    const halfWidth = halfHeight * camera.aspect;
    // Giriş animasyonunda sahne küçültülmüş monitör ekranındadır: ekrandaki ölçüler CSS ölçeğine bölünür.
    const hostRect = host.getBoundingClientRect();
    const cssScale = hostRect.width / width || 1;
    // Geniş ekranda cihazlar başlığın sağında. Başlığın neredeyse tüm genişliği kapladığı orta ve dar
    // ekranlarda paragraf ve düğmelerin altındaki boş alana iner.
    if (narrow) {
      // Dar ekranda cihazlar düğmelerin altındaki ayrılmış boşluğa yerleşir (Hero'nun alt dolgusu), yazıyla çakışmaz.
      const content = host.nextElementSibling;
      const contentBottom = content ? (content.getBoundingClientRect().bottom - hostRect.top) / cssScale : height * 0.6;
      const pxToWorld = (2 * halfHeight) / height;
      const topWorld = halfHeight - (contentBottom + 28) * pxToWorld;
      const available = Math.max(0.5, topWorld + halfHeight - 16 * pxToWorld);
      const scale = Math.min(halfWidth / 4, available / (GROUP_TOP + GROUP_BOTTOM));
      Object.assign(layout, { x: halfWidth * 0.16, y: topWorld - GROUP_TOP * scale, scale, look: 0 });
    } else if (width < 1200) {
      Object.assign(layout, { x: halfWidth * 0.6, y: -halfHeight * 0.6, scale: halfHeight / 6.4, look: 0 });
    } else {
      // Beyaz zeminde koyu cihazlar yazının arkasına girerse başlık okunmaz: grubun sol kenarı metin
      // sütununun sağında kalır. Yer darsa grup küçülür (arka pencerenin sağdan taşmasına izin verilir).
      const text = host.parentElement?.querySelector('h1');
      const textRight = text ? (text.getBoundingClientRect().right - hostRect.left) / cssScale : width * 0.5;
      const leftWorld = ((textRight + 32) / width) * 2 * halfWidth - halfWidth;
      const scale = Math.min(0.88, halfHeight / 4.4, (halfWidth - leftWorld) / GROUP_SPAN);
      const x = Math.max(halfWidth * 0.74, leftWorld + GROUP_LEFT * scale);
      Object.assign(layout, { x, y: -0.15, scale, look: 0.3 });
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
    // Giriş animasyonu varsa kaydırma, animasyonun bittiği yerden sayılır.
    const introEnd = Number(document.documentElement.dataset.introEnd) || 0;
    const target01 = clamp01((window.scrollY - introEnd) / Math.max(1, height));
    scroll += (target01 - scroll) * 0.08;

    rig.position.set(layout.x, layout.y + scroll * 0.8, 0);
    rig.scale.setScalar(layout.scale);
    camera.position.z = CAMERA_Z - scroll * 2;
    camera.lookAt(rig.position.x * layout.look, rig.position.y * layout.look, 0);

    tilt.x += (pointer.y * 0.12 - tilt.x) * 0.045;
    tilt.y += (pointer.x * 0.22 - tilt.y) * 0.045;
    // Grup bütün olarak sola (başlığa) döner, üst kenarı hafifçe geriye yatar.
    stack.rotation.set(
      0.1 + Math.sin(seconds * 0.21) * 0.035 + tilt.x + scroll * 0.25,
      -0.36 + Math.sin(seconds * 0.27) * 0.07 + tilt.y,
      0.02,
    );

    // Cihazlar sırayla, arkadan öne süzülerek gelir; sonra her biri kendi ritmiyle hafifçe yüzer.
    for (const { device, slot } of devices) {
      const t = easeOutCubic(clamp01((seconds - slot.delay) / (INTRO_SECONDS - 0.5)));
      const bob = Math.sin(seconds * 0.55 + slot.phase);
      device.position.set(slot.pos[0], slot.pos[1] + bob * slot.float - (1 - t) * 1.2, slot.pos[2] - (1 - t) * 5);
      device.rotation.set(
        slot.rot[0] + Math.sin(seconds * 0.4 + slot.phase) * 0.025 + (1 - t) * 0.5,
        slot.rot[1] + Math.cos(seconds * 0.33 + slot.phase) * 0.03,
        slot.rot[2],
      );
      device.scale.setScalar(0.001 + t * 0.999);
    }

    // Yansımalar yavaşça kayar: camların ve çerçevelerin üzerinde ışık gezinir.
    scene.environmentRotation.y = Math.sin(seconds * 0.12) * 0.6;

    for (const { sprite, base } of bokeh) {
      sprite.position.x = base.x + Math.sin(seconds * base.speed + base.phase) * 0.35;
      sprite.position.y = base.y + Math.cos(seconds * base.speed * 0.8 + base.phase) * 0.25;
    }
    dust.rotation.y = seconds * 0.008;
  }

  const render = () => renderer.render(scene, camera);

  // --- Döngü: yalnızca bölüm görünürken ve sekme açıkken çalışır.
  // Kare süresi uzun süre 24 ms'yi aşarsa çözünürlük kademeli düşer (en az 1).
  let frameId = null;
  let last = 0;
  let elapsed = 0;
  let onScreen = true;
  let slowFrames = 0;
  let sampled = 0;

  function adapt(delta) {
    if (elapsed < INTRO_SECONDS + 0.5) return; // açılışta yükleme kaynaklı takılmaları sayma
    sampled++;
    if (delta > 0.024) slowFrames++;
    if (sampled < 90) return;
    if (slowFrames > 45 && dpr > minDpr) {
      dpr = Math.max(minDpr, dpr - 0.25);
      applySize();
    }
    sampled = 0;
    slowFrames = 0;
  }

  function frame(now) {
    // Açılışta monitör dumanın arkasında görünmezken sahne çizilmez (açılış hareketi de patlamayı bekler)
    if (introWrap && !introWrap.dataset.burst) {
      last = now;
      frameId = requestAnimationFrame(frame);
      return;
    }
    const step = introResolution();
    if (step !== introStep) {
      introStep = step;
      applySize();
    }
    const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    elapsed += delta;
    if (delta) adapt(delta);
    update(elapsed);
    render();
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
      render();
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
  render(); // ilk kare hemen çizilir
  resizeObserver.observe(host);
  visibilityObserver.observe(host);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  start();

  return () => {
    disposed = true;
    stop();
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pointermove', onPointerMove);
    disposables.forEach((item) => item.dispose());
    renderer.dispose();
  };
}
