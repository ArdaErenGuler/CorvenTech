import { useEffect, useRef, useState } from 'react';
import Container from '../components/ui/Container';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Icon from '../components/ui/Icon';
import { references, sections } from '../data/site';
import useTilt from '../hooks/useTilt';

/** Yatay vitrin yalnızca geniş ve yeterince yüksek ekranda, hareket azaltma tercihi yokken açılır. */
const PIN_QUERY = '(min-width: 768px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)';
/** Izgara görünümünde parallaks payı (px): önizleme çerçevesinin altına bu kadar taşar. */
const PARALLAX = 24;

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const previewAlt = (item) => `${item.name} web sitesinin ${item.preview ? 'tam sayfa görünümü' : 'ana sayfası'}`;

function usePinned() {
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(PIN_QUERY);
    const update = () => setPinned(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return pinned;
}

/**
 * Yatay vitrin: bölüm ekrana sabitlenir, aşağı kaydırdıkça kartlar sola akar. Her kartın içindeki
 * tam sayfa görüntü de kart ekranı geçerken baştan sona kayar; alttaki çizgi ilerlemeyi gösterir.
 * Bölümün yüksekliği, şeridin taşan genişliği kadar uzatılır.
 */
function Showcase({ header }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const barRef = useRef(null);
  const shots = useRef([]);
  const [height, setHeight] = useState(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    let overflow = 0;
    let frame = 0;

    const measure = () => {
      overflow = Math.max(0, track.scrollWidth - window.innerWidth);
      setHeight(window.innerHeight + overflow);
    };

    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const progress = clamp01(-rect.top / Math.max(1, rect.height - window.innerHeight));
      track.style.transform = `translate3d(${(-progress * overflow).toFixed(1)}px, 0, 0)`;
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;

      // Kart sağdan gelirken sayfanın başını gösterir; şeridin başlangıç noktasını geçip sola çıkarken
      // içindeki sayfa baştan sona kayar.
      const start = track.firstElementChild?.offsetLeft ?? 0;
      for (const shot of shots.current) {
        if (!shot) continue;
        const frameBox = shot.parentElement.getBoundingClientRect();
        const local = clamp01((start - frameBox.left) / frameBox.width);
        const travel = Math.max(0, shot.offsetHeight - frameBox.height);
        shot.style.transform = `translate3d(0, ${(-local * travel).toFixed(1)}px, 0)`;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      schedule();
    };

    measure();
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize);
    // Görseller yüklenince kayma mesafesi değişir
    track.querySelectorAll('img').forEach((img) => img.addEventListener('load', schedule, { once: true }));
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      id="referanslar"
      ref={sectionRef}
      className="relative border-t border-line"
      style={height ? { height: `${height}px` } : undefined}
    >
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden pt-24 pb-8">
        <Container>{header}</Container>

        <div className="mt-8 min-h-0 flex-1">
          <ul
            ref={trackRef}
            className="flex h-full w-max gap-6 pr-[12vw] pl-6 lg:pl-[max(2rem,calc((100vw-72rem)/2+2rem))] will-change-transform"
          >
            {references.map((item, index) => (
              <li key={item.id} className="h-full w-[min(72vw,60rem)] shrink-0">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="spotlight group flex h-full flex-col rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-line bg-surface transition-colors duration-300 group-hover:border-line-accent">
                    <img
                      ref={(node) => {
                        shots.current[index] = node;
                      }}
                      src={item.preview ?? item.image}
                      alt={previewAlt(item)}
                      width={item.preview ? 800 : 1200}
                      height={item.preview ? 2625 : 750}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-x-0 top-0 h-auto w-full will-change-transform"
                    />
                  </div>
                  <div className="flex items-end justify-between gap-6 pt-5">
                    <div className="min-w-0">
                      <p className="text-xs font-bold tracking-widest text-dim tabular-nums">
                        {String(index + 1).padStart(2, '0')} / {String(references.length).padStart(2, '0')}
                      </p>
                      <h3 className="mt-1.5 truncate text-2xl font-extrabold text-heading lg:text-3xl">{item.name}</h3>
                      <p className="mt-1 text-sm text-muted">
                        {item.category}
                        {item.location && ` · ${item.location}`}
                      </p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent-light">
                      {item.domain}
                      <Icon
                        name="arrow-up-right"
                        className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        strokeWidth={2}
                      />
                    </span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <Container className="mt-6 w-full">
          <div className="h-px bg-line" aria-hidden="true">
            <div ref={barRef} className="h-full origin-left scale-x-0 bg-accent" />
          </div>
        </Container>
      </div>
    </section>
  );
}

/** Izgara görünümündeki önizlemelerin hafif parallaksı (dar ekran ve hareket azaltma dışında). */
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
        const position = clamp01((rect.top + rect.height / 2) / vh);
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
 * Izgara görünümü (telefon, kısa ekran, hareket azaltma ve önrender çıktısı): kartın üstünde tam sayfa
 * görüntü; fareyle üzerine gelince ya da odaklanınca sayfa baştan sona kayar.
 */
function Grid({ header }) {
  const tilt = useTilt();
  const layerRef = useParallax();

  return (
    <section id="referanslar" className="relative border-t border-line py-16 md:py-28">
      <Container>
        {header}

        {/* Telefonda yana kaydırmalı şerit (kart kenarda yarım görünür); sm ve üstünde ızgara */}
        <ul className="-mx-6 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 pb-2 [scrollbar-width:none] sm:mx-0 sm:mt-12 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
          {references.map((item, index) => (
            <Reveal as="li" key={item.id} delay={(index % 3) * 80} className="w-[80%] shrink-0 snap-start [perspective:1000px] sm:w-auto">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                {...tilt}
                className="spotlight group flex h-full transform-[rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] flex-col overflow-hidden rounded-lg border border-line bg-ink-soft transition-[transform,border-color] duration-300 ease-out will-change-transform hover:border-line-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <div className="relative aspect-[8/5] overflow-hidden border-b border-line bg-surface">
                  {/* Parallaks katmanı çerçeveden PARALLAX kadar uzundur; hiçbir konumda boşluk görünmez */}
                  <div
                    ref={layerRef(index)}
                    className="absolute inset-x-0 top-0 will-change-transform"
                    style={{ height: `calc(100% + ${PARALLAX}px)` }}
                  >
                    <img
                      src={item.preview ?? item.image}
                      alt={previewAlt(item)}
                      width={item.preview ? 800 : 1200}
                      height={item.preview ? 2625 : 750}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-x-0 top-0 h-auto w-full translate-y-0 transition-[top,translate] duration-700 ease-in-out group-hover:top-full group-hover:-translate-y-full group-hover:duration-[7000ms] group-focus-visible:top-full group-focus-visible:-translate-y-full group-focus-visible:duration-[7000ms] motion-reduce:transition-none"
                    />
                  </div>
                </div>

                <div className="flex flex-1 flex-col px-5 py-5 sm:px-6 sm:py-6">
                  <h3 className="text-lg font-bold text-heading">{item.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {item.category}
                    {item.location && ` · ${item.location}`}
                  </p>
                  <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-accent-light sm:mt-5">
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
      </Container>
    </section>
  );
}

/**
 * Referanslar: geniş ekranda sabitlenen yatay vitrin, diğer durumlarda kart ızgarası.
 * Önrender çıktısı ızgaradır; tarayıcı uygun ekranı görünce vitrine geçer.
 */
export default function References() {
  const { tag, title, description, descriptionPinned } = sections.references;
  const pinned = usePinned();
  const header = (
    <Reveal>
      <SectionHeader index="02" tag={tag} title={title} description={pinned ? descriptionPinned : description} />
    </Reveal>
  );

  return pinned ? <Showcase header={header} /> : <Grid header={header} />;
}
