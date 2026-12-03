import { useEffect, useRef, useState } from 'react';
import Section from '../components/ui/Section';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Icon from '../components/ui/Icon';
import { sections, process } from '../data/site';

const clamp01 = (value) => Math.min(1, Math.max(0, value));

/** Geniş ekranda çizgi yataydır; dolumu liste yüksekliğine değil, kaydırma mesafesine bağlanır. */
const WIDE_QUERY = '(min-width: 1024px)';

/**
 * Zaman çizgisinin ilerlemesi (0–1): liste ekranın dörtte üçüne geldiğinde başlar, sayfa kaydıkça dolar.
 * Çizginin dolumu CSS değişkeni (--progress) ile her karede yazılır; React yalnızca yanan adım sayısı
 * değişince yeniden çizer. Hareket azaltma tercihinde çizgi baştan dolu gelir.
 */
function useTimeline(count) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.setProperty('--progress', '1');
      setActive(count);
      return;
    }

    let frame = 0;
    const wide = window.matchMedia(WIDE_QUERY);
    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Dikey çizginin ucu ekranın dörtte üçündeki okuma hizasını izler; yatay çizgi yarım ekranlık kaydırmada dolar.
      const span = wide.matches ? vh * 0.5 : Math.max(rect.height, vh * 0.45);
      const progress = clamp01((vh * 0.75 - rect.top) / span);
      el.style.setProperty('--progress', progress.toFixed(4));
      // Adım i, çizgi onun noktasına ulaşınca yanar (noktalar 0, 1/(n-1), …, 1 konumunda).
      const lit = progress <= 0 ? 0 : Math.min(count, Math.floor(progress * (count - 1) + 0.02) + 1);
      setActive((prev) => (prev === lit ? prev : lit));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [count]);

  return [ref, active];
}

/**
 * Adımın fotoğrafı. Çizgi adıma ulaşınca fotoğraf yukarıdan aşağı perde açılır gibi belirir ve yakından
 * uzaklaşır; o ana kadar çerçevede yalnızca soluk adım numarası durur.
 */
function StepPhoto({ step, number, lit }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-line bg-ink-soft transition-colors duration-500 group-hover:border-line-accent sm:aspect-[4/3]">
      <span
        aria-hidden="true"
        className="absolute inset-0 grid place-items-center text-7xl font-extrabold tabular-nums text-heading/[0.07]"
      >
        {number}
      </span>
      <div
        className={`absolute inset-0 transition-[clip-path] duration-[1100ms] ease-[cubic-bezier(0.77,0,0.18,1)] motion-reduce:transition-none ${
          lit ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(0_0_100%_0)]'
        }`}
      >
        <img
          src={step.image}
          alt={step.imageAlt}
          loading="lazy"
          decoding="async"
          style={{ objectPosition: step.imagePosition }}
          className={`size-full object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] motion-reduce:transition-none ${
            lit ? 'scale-100' : 'scale-125'
          }`}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"
        />
      </div>
    </div>
  );
}

/**
 * Süreç: dört adım, sayfa kaydıkça kendini çizen bir çizgi ve sırayla yanan adımlar. Çizgi bir adıma
 * ulaşınca o adımın fotoğrafı açılır. Geniş ekranda çizgi yatay (adımlar yan yana), dar ekranda dikey.
 */
export default function Process() {
  const { tag, title, description } = sections.process;
  const [ref, active] = useTimeline(process.length);

  return (
    <Section id="surec" tone="light">
      <Reveal>
        <SectionHeader index="05" tag={tag} title={title} description={description} />
      </Reveal>

      <div ref={ref} className="relative mt-14">
        {/* Çizgi: dar ekranda soldan dikey, geniş ekranda ilk ve son noktanın merkezleri arasında yatay */}
        <div
          aria-hidden="true"
          className="absolute top-6 bottom-6 left-6 w-px -translate-x-1/2 bg-line lg:top-6 lg:right-[12.5%] lg:bottom-auto lg:left-[12.5%] lg:h-px lg:w-auto lg:translate-x-0"
        >
          <div className="h-[calc(var(--progress,0)*100%)] w-full bg-gradient-to-b from-accent to-accent-light shadow-[0_0_10px_rgb(124_58_237/0.35)] lg:h-full lg:w-[calc(var(--progress,0)*100%)] lg:bg-gradient-to-r" />
        </div>

        <ol className="relative grid gap-12 lg:grid-cols-4 lg:gap-6">
          {process.map((step, index) => {
            const lit = index < active;
            const number = String(index + 1).padStart(2, '0');
            return (
              <li key={step.title} className="group flex gap-5 lg:flex-col lg:items-center lg:gap-0">
                <span
                  className={`relative z-10 grid size-12 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-out ${
                    lit
                      ? 'border-accent bg-accent text-white shadow-[0_0_0_6px_rgb(124_58_237/0.12),0_10px_24px_-6px_rgb(124_58_237/0.45)]'
                      : 'border-line-strong bg-ink text-dim'
                  }`}
                >
                  <Icon name={step.icon} className="size-5" strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1 lg:mt-8 lg:w-full">
                  <StepPhoto step={step} number={number} lit={lit} />
                  <div className="mt-5 lg:text-center">
                    <span
                      className={`text-xs font-bold tracking-widest tabular-nums transition-colors duration-500 ${
                        lit ? 'text-accent-light' : 'text-dim'
                      }`}
                    >
                      {number}
                    </span>
                    <h3
                      className={`mt-1.5 text-lg font-bold transition-colors duration-500 ${lit ? 'text-heading' : 'text-muted'}`}
                    >
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted lg:mx-auto lg:max-w-[16rem]">{step.description}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </Section>
  );
}
