import { useEffect, useRef, useState } from 'react';
import HeroCanvas from './HeroCanvas';
import { forced3d, hasSoftwareGL } from './gpu';

const FADE_MS = 900;

/** 3D sahnenin denenip denenmeyeceği: hareket azaltma, veri tasarrufu ve çok zayıf cihazlarda 2D kalır. */
function canTry3d() {
  // Test için: adrese ?3d=1 eklenirse cihaz tercihleri yok sayılır (ör. Windows'ta animasyonlar kapalıyken).
  if (forced3d()) return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.connection?.saveData) return false;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return false;
  // Ekran kartı kullanılamıyorsa (yazılımla çizim) 3D takılır: 2D kalınır
  if (hasSoftwareGL()) return false;
  return true;
}

/**
 * Hero arka planı. Sayfa önce hafif 2D yörünge animasyonuyla açılır (önrender çıktısında da o var);
 * tarayıcı boşa çıkınca Three.js ayrı bir parça olarak yüklenir ve 3D sahne üstüne yumuşakça geçer.
 * WebGL yoksa ya da yükleme başarısız olursa 2D sürüm kalır.
 */
export default function HeroBackdrop() {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [showFlat, setShowFlat] = useState(true);

  useEffect(() => {
    if (!canTry3d()) return;

    let cancelled = false;
    let dispose = null;
    let fadeTimer = null;

    const load = async () => {
      try {
        const { mountHeroScene } = await import('./heroScene');
        if (cancelled || !canvasRef.current || !hostRef.current) return;
        dispose = mountHeroScene(canvasRef.current, hostRef.current);
        setReady(true);
        fadeTimer = setTimeout(() => setShowFlat(false), FADE_MS);
      } catch {
        // WebGL desteklenmiyor ya da parça yüklenemedi: 2D sürümde kalınır.
      }
    };

    // Akıcılık koruması (useIntroZoom) en son kademede 3D'yi bırakıp hafif 2D sürüme döner
    const onFx = (event) => {
      if (event.detail < 3 || !dispose) return;
      dispose();
      dispose = null;
      clearTimeout(fadeTimer);
      setShowFlat(true);
      setReady(false);
    };
    window.addEventListener('intro:fx', onFx);

    // İlk boyama ve etkileşim önceliklidir; 3D, tarayıcı boşa çıkınca yüklenir.
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(load, { timeout: 2000 })
      : window.setTimeout(load, 600);

    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      clearTimeout(fadeTimer);
      window.removeEventListener('intro:fx', onFx);
      dispose?.();
    };
  }, []);

  return (
    <div ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {showFlat && (
        <div
          className="absolute inset-0 transition-opacity ease-out"
          style={{ opacity: ready ? 0 : 1, transitionDuration: `${FADE_MS}ms` }}
        >
          <HeroCanvas />
        </div>
      )}
      <canvas
        ref={canvasRef}
        // Tuval opaktır; alt kenarı maskeyle sayfa zeminine karışır.
        className="absolute inset-0 size-full transition-opacity ease-out [mask-image:linear-gradient(to_bottom,#000_85%,transparent)]"
        style={{ transitionDuration: `${FADE_MS}ms`, ...(ready ? null : { opacity: 0 }) }}
      />
    </div>
  );
}
