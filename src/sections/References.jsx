import { useEffect, useRef } from 'react';
import Section from '../components/ui/Section';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Icon from '../components/ui/Icon';
import { references, sections } from '../data/site';
import useTilt from '../hooks/useTilt';

/** Parallaks payı (px): önizleme çerçevesinin altına bu kadar taşar, sayfa kaydıkça bu aralıkta kayar. */
const PARALLAX = 24;

/**
 * Önizlemelerin hafif parallaksı: kart ekranın altındayken görsel yukarıda, üste çıktıkça aşağı iner.
 * Tek bir kaydırma dinleyicisi tüm kartları kare başına bir kez günceller; hareket azaltma tercihinde kapalıdır.
 */
function useParallax() {
  const layers = useRef([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const layer of layers.current) {
        if (!layer) continue;
        const rect = layer.parentElement.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > vh) continue;
        const position = Math.min(1, Math.max(0, (rect.top + rect.height / 2) / vh));
        layer.style.transform = `translate3d(0, ${(-PARALLAX * position).toFixed(1)}px, 0)`;
      }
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
  }, []);

  return (index) => (node) => {
    layers.current[index] = node;
  };
}

/**
 * Referans galerisi: her kartın üstünde sitenin tam sayfa ekran görüntüsü durur.
 * Fareyle üzerine gelince (ya da klavyeyle odaklanınca) sayfa yavaşça baştan sona kayar, çıkınca hızla başa döner.
 * Sayfa kaydıkça önizlemeler hafif parallaksla hareket eder; kart ayrıca hafifçe 3D eğilir.
 */
export default function References() {
  const { tag, title, description } = sections.references;
  const tilt = useTilt();
  const layerRef = useParallax();

  return (
    <Section id="referanslar">
      <Reveal>
        <SectionHeader index="02" tag={tag} title={title} description={description} />
      </Reveal>

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {references.map((item, index) => (
          <Reveal as="li" key={item.id} delay={(index % 3) * 80} className="[perspective:1000px]">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              {...tilt}
              className="spotlight group flex h-full transform-[rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] flex-col overflow-hidden rounded-lg border border-line bg-ink-soft transition-[transform,border-color] duration-300 ease-out will-change-transform hover:border-line-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {(item.preview || item.image) && (
                <div className="relative aspect-[8/5] overflow-hidden border-b border-line bg-surface">
                  {/* Parallaks katmanı çerçeveden PARALLAX kadar uzundur; böylece hiçbir konumda boşluk görünmez */}
                  <div
                    ref={layerRef(index)}
                    className="absolute inset-x-0 top-0 will-change-transform"
                    style={{ height: `calc(100% + ${PARALLAX}px)` }}
                  >
                    <img
                      src={item.preview ?? item.image}
                      alt={`${item.name} web sitesinin ${item.preview ? 'tam sayfa görünümü' : 'ana sayfası'}`}
                      width={item.preview ? 800 : 1200}
                      height={item.preview ? 2625 : 750}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-x-0 top-0 h-auto w-full translate-y-0 transition-[top,translate] duration-700 ease-in-out group-hover:top-full group-hover:-translate-y-full group-hover:duration-[7000ms] group-focus-visible:top-full group-focus-visible:-translate-y-full group-focus-visible:duration-[7000ms] motion-reduce:transition-none"
                    />
                  </div>
                  {/* Kaydırılabilir olduğunu belli eden küçük ipucu; fareyle üzerine gelince kaybolur */}
                  {item.preview && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full border border-line bg-ink/90 shadow-sm px-2.5 py-1 text-[11px] font-semibold text-muted backdrop-blur transition-opacity duration-300 group-hover:opacity-0 group-focus-visible:opacity-0"
                    >
                      <Icon name="arrow-down" className="size-3" strokeWidth={2.5} />
                      Tüm sayfa
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-1 flex-col px-6 py-6">
                <h3 className="text-lg font-bold text-heading">{item.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {item.category}
                  {item.location && ` · ${item.location}`}
                </p>

                <p className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-accent-light">
                  {/* Punycode adres okunur hâliyle yazılır; uzun adres dar kartta alt satıra taşabilsin */}
                  <span className="min-w-0 break-words">{item.domain}</span>
                  <Icon
                    name="arrow-up-right"
                    className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={2}
                  />
                </p>
              </div>
            </a>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
