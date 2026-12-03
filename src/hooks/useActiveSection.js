import { useEffect, useState } from 'react';

/**
 * Ekranın ortasındaki bölümün id'sini döner (navbar'da aktif bağlantıyı işaretlemek için).
 * Bölümler her karede id ile yeniden bulunur: referanslar bölümü açılıştan sonra ızgaradan
 * vitrine geçip yeni bir eleman olduğunda da takip kopmaz. `ids` dizisi bileşen dışında sabit tanımlanmalıdır.
 */
export default function useActiveSection(ids) {
  const [active, setActive] = useState(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const middle = window.innerHeight / 2;
      let current = null;
      for (const id of ids) {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        if (rect && rect.top <= middle && rect.bottom > middle) current = id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [ids]);

  return active;
}
