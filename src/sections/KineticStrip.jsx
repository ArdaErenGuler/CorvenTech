import { useEffect, useRef } from 'react';

/** Şeritteki sözcükler: üst sıra sola, alt sıra sağa akar. */
const ROWS = [
  ['Web Sitesi', 'Yönetim Paneli', 'E-ticaret', 'Sosyal Medya'],
  ['Otomasyon', 'Mobil Uygulama', 'Arayüz Tasarımı', 'Raporlama'],
];

/** Bir sıranın tek kopyası: beyaz ve soluk sözcükler sırayla, aralarında mor yıldız. Üzerine gelinen sözcük mora döner. */
function Phrase({ words, offset }) {
  return words.map((word, i) => (
    <span key={word} className="flex shrink-0 items-center">
      <span
        className={`px-[0.35em] transition-colors duration-300 hover:text-accent-light ${
          (i + offset) % 2 ? 'text-white/15' : 'text-heading'
        }`}
      >
        {word}
      </span>
      <span className="text-[0.45em] text-accent">✦</span>
    </span>
  ));
}

/**
 * Bölümler arasında ekran boyu, sonsuz kayan dev yazı şeridi. Kendi hızıyla akar; sayfa kaydırıldıkça
 * hızlanır ve kaydırma yönüne göre yön değiştirir. Ekrandan çıkınca durur; hareket azaltma tercihinde sabit kalır.
 */
export default function KineticStrip() {
  const rootRef = useRef(null);
  const trackRefs = useRef([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tracks = trackRefs.current.filter(Boolean);
    let widths = [];
    const measure = () => {
      widths = tracks.map((el) => el.scrollWidth / 2);
    };
    measure();
    document.fonts?.ready.then(measure);

    // Alt sıra yarım tur önde başlar; iki sıra aynı noktada hizalanmasın.
    const offsets = tracks.map((_, i) => (i % 2 ? -widths[i] / 2 : 0));
    let speed = 1;
    let direction = 1;
    let lastY = window.scrollY;
    let last = 0;
    let frame = 0;
    let visible = false;

    const tick = (now) => {
      const dt = last ? Math.min(64, now - last) / 16.67 : 1;
      last = now;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (dy) direction = dy > 0 ? 1 : -1;
      // Kaydırma hızı şeridi hızlandırır, bırakınca yavaşça kendi hızına döner.
      const target = 1 + Math.min(Math.abs(dy), 90) * 0.32;
      speed += (target - speed) * 0.08;

      tracks.forEach((el, i) => {
        const width = widths[i];
        if (!width) return;
        const sign = i % 2 ? 1 : -1;
        let x = offsets[i] + sign * direction * speed * dt * 0.9;
        if (x <= -width) x += width;
        if (x > 0) x -= width;
        offsets[i] = x;
        el.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      });
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !frame) {
          last = 0;
          lastY = window.scrollY;
          frame = requestAnimationFrame(tick);
        }
      },
      { rootMargin: '120px 0px' },
    );
    observer.observe(rootRef.current);
    window.addEventListener('resize', measure);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={rootRef}
      aria-label="Yaptığımız işler"
      className="relative overflow-hidden border-t border-line py-14 select-none md:py-20"
    >
      <p className="sr-only">{ROWS.flat().join(', ')}</p>
      <div
        aria-hidden="true"
        className="flex flex-col gap-2 text-[clamp(3rem,9vw,8.5rem)] leading-[1.05] font-extrabold tracking-[-0.04em] [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)] motion-reduce:overflow-x-auto"
      >
        {ROWS.map((words, row) => (
          <div
            key={row}
            ref={(node) => {
              trackRefs.current[row] = node;
            }}
            className="flex w-max will-change-transform"
          >
            <Phrase words={words} offset={row} />
            <Phrase words={words} offset={row} />
          </div>
        ))}
      </div>
    </section>
  );
}
