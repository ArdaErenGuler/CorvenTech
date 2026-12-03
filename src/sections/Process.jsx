import { useEffect, useRef, useState } from 'react';
import Section from '../components/ui/Section';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Icon from '../components/ui/Icon';
import { sections, process } from '../data/site';

const clamp01 = (value) => Math.min(1, Math.max(0, value));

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
    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const span = Math.max(rect.height, vh * 0.45);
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
 * Süreç: dört adım, sayfa kaydıkça kendini çizen bir çizgi ve sırayla yanan adımlar.
 * Geniş ekranda çizgi yatay (adımlar yan yana), dar ekranda dikey (adımlar alt alta).
 */
export default function Process() {
  const { tag, title, description } = sections.process;
  const [ref, active] = useTimeline(process.length);

  return (
    <Section id="surec">
      <Reveal>
        <SectionHeader index="06" tag={tag} title={title} description={description} />
      </Reveal>

      <div ref={ref} className="relative mt-14">
        {/* Çizgi: dar ekranda soldan dikey, geniş ekranda ilk ve son noktanın merkezleri arasında yatay */}
        <div
          aria-hidden="true"
          className="absolute top-6 bottom-6 left-6 w-px -translate-x-1/2 bg-line lg:top-6 lg:right-[12.5%] lg:bottom-auto lg:left-[12.5%] lg:h-px lg:w-auto lg:translate-x-0"
        >
          <div className="h-[calc(var(--progress,0)*100%)] w-full bg-gradient-to-b from-accent to-accent-light shadow-[0_0_10px_rgb(124_58_237/0.35)] lg:h-full lg:w-[calc(var(--progress,0)*100%)] lg:bg-gradient-to-r" />
        </div>

        <ol className="relative grid gap-10 lg:grid-cols-4 lg:gap-6">
          {process.map((step, index) => {
            const lit = index < active;
            return (
              <li key={step.title} className="flex gap-5 lg:flex-col lg:items-center lg:gap-0 lg:text-center">
                <span
                  className={`relative z-10 grid size-12 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-out ${
                    lit
                      ? 'border-accent bg-accent text-white shadow-[0_0_0_6px_rgb(124_58_237/0.12),0_10px_24px_-6px_rgb(124_58_237/0.45)]'
                      : 'border-line-strong bg-ink text-dim'
                  }`}
                >
                  <Icon name={step.icon} className="size-5" strokeWidth={2} />
                </span>
                <div className="pt-1 lg:mt-6 lg:pt-0">
                  <span
                    className={`text-xs font-bold tracking-widest tabular-nums transition-colors duration-500 ${
                      lit ? 'text-accent-light' : 'text-dim'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3
                    className={`mt-1.5 text-lg font-bold transition-colors duration-500 ${lit ? 'text-heading' : 'text-muted'}`}
                  >
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted lg:mx-auto lg:max-w-[16rem]">{step.description}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </Section>
  );
}
