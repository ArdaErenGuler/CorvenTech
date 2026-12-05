/**
 * Tarayıcının WebGL'i ekran kartı yerine işlemciyle (yazılımla) çizip çizmediği. Donanım hızlandırması
 * kapalı ya da sürücüsü engelli bilgisayarlarda böyledir; orada 3D sahne ve duman takılır, açılmaz.
 * Sonuç bir kez hesaplanır.
 */
let cached = null;

export function hasSoftwareGL() {
  if (cached !== null) return cached;
  cached = false;
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    if (!gl) return cached;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    cached = /swiftshader|basic render|llvmpipe|software|softpipe/i.test(renderer);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}

/** ?3d=1: test için cihaz tercihleri ve yazılım çizimi yok sayılır. */
export const forced3d = () => new URLSearchParams(window.location.search).get('3d') === '1';
