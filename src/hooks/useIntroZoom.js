import { useEffect } from 'react';

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Giriş animasyonunun ilerlemesi: sarmalayıcı kaydırıldıkça 0'dan 1'e giden `--p` değişkenini yazar
 * (görünüm tamamen CSS'te, index.css > .intro). Hareket azaltma tercihinde animasyon kapalıdır;
 * test için adrese ?3d=1 eklenirse yine açılır. Bitiş noktası html[data-intro-end] olarak paylaşılır
 * (navbar ve 3D sahne mesafelerini oradan sayar); animasyon sürerken html[data-intro="active"] olur.
 */
export default function useIntroZoom(wrapRef) {
  useEffect(() => {
    const wrap = wrapRef.current;
    const sticky = wrap?.firstElementChild?.nextElementSibling;
    if (!wrap || !sticky) return undefined;

    const root = document.documentElement;
    if (new URLSearchParams(window.location.search).get('3d') === '1') root.classList.add('intro-force');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    let distance = 0;
    let frame = 0;

    const measure = () => {
      const enabled = root.classList.contains('intro-force') || !reduce.matches;
      distance = enabled ? Math.max(0, wrap.offsetHeight - sticky.offsetHeight) : 0;
      root.dataset.introEnd = String(distance);
    };

    const update = () => {
      frame = 0;
      const progress = distance ? clamp01(window.scrollY / distance) : 1;
      wrap.style.setProperty('--p', easeInOutCubic(progress).toFixed(4));
      root.dataset.intro = progress < 0.995 ? 'active' : 'done';
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      update();
    };

    measure();
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize);
    reduce.addEventListener('change', onResize);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      reduce.removeEventListener('change', onResize);
      cancelAnimationFrame(frame);
    };
  }, [wrapRef]);
}
