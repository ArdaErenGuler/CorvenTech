import { useEffect, useState } from 'react';

/**
 * Sayfa `offset` pikselden fazla kaydırıldığında `true` döner. Giriş animasyonu varsa mesafe,
 * animasyonun bittiği yerden (html[data-intro-end]) sayılır.
 */
export default function useScrolled(offset = 0) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const introEnd = Number(document.documentElement.dataset.introEnd) || 0;
      setScrolled(window.scrollY - introEnd > offset);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [offset]);

  return scrolled;
}
