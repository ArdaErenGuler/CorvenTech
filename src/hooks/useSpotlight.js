import { useEffect } from 'react';

/**
 * Fareyi izleyen ışık: sayfadaki tüm `.spotlight` kartları için tek bir dinleyici.
 * İmlecin bulunduğu kartın üzerine konumu `--mx` / `--my` olarak yazar; ışığın kendisi index.css'te.
 * Dokunmatik cihazlarda kurulmaz.
 */
export default function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let frame = 0;
    let last = null;
    const onMove = (event) => {
      last = event;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const card = last.target instanceof Element ? last.target.closest('.spotlight') : null;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${last.clientX - rect.left}px`);
        card.style.setProperty('--my', `${last.clientY - rect.top}px`);
      });
    };

    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
}
