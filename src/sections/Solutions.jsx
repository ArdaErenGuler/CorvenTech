import { useEffect, useState } from 'react';
import Section from '../components/ui/Section';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Icon from '../components/ui/Icon';
import useInView from '../hooks/useInView';
import { sections, solutions } from '../data/site';

/** Otomatik geçiş süresi (ms): bölüm ekrandayken ve kullanıcı listeyle uğraşmıyorken sıradaki hizmete geçer. */
const INTERVAL = 4200;

/**
 * Sırayla değişen etkin hizmet. Bölüm ekrandayken her INTERVAL'de bir sonrakine geçer; fareyle listenin
 * üstüne gelinince ya da bir satıra odaklanınca durur. Hareket azaltma tercihinde kendiliğinden geçmez.
 */
function useCycle(count, running) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!running || paused) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setTimeout(() => setActive((current) => (current + 1) % count), INTERVAL);
    return () => clearTimeout(timer);
  }, [active, count, running, paused]);

  return { active, setActive, paused, setPaused };
}

/**
 * Neler yapıyoruz: solda hizmet listesi, sağda etkin hizmetin fotoğrafı. Fotoğraflar üst üste durur;
 * etkin olan yakından uzaklaşarak belirir. Etkin satır açılıp açıklamasını gösterir, altındaki ince
 * çizgi bir sonraki geçişe kalan süreyi gösterir. Dar ekranda fotoğraf listenin üstündedir.
 */
export default function Solutions() {
  const { tag, title, description } = sections.solutions;
  const [ref, inView] = useInView({ threshold: 0.3, once: false });
  const { active, setActive, paused, setPaused } = useCycle(solutions.length, inView);
  const current = solutions[active];

  return (
    <Section id="cozumlerimiz">
      <Reveal>
        <SectionHeader index="04" tag={tag} title={title} description={description} />
      </Reveal>

      <div ref={ref} className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Fotoğraf alanı */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-ink-soft lg:order-2 lg:col-span-5 lg:aspect-auto">
          {solutions.map((solution, index) => (
            <img
              key={solution.title}
              src={solution.image}
              alt={index === active ? solution.imageAlt : ''}
              aria-hidden={index === active ? undefined : 'true'}
              loading="lazy"
              decoding="async"
              style={{ objectPosition: solution.imagePosition }}
              className={`absolute inset-0 size-full object-cover transition-[opacity,scale] duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                index === active ? 'scale-100 opacity-100' : 'scale-110 opacity-0'
              }`}
            />
          ))}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/0"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-white">
                <Icon name={current.icon} className="size-5" strokeWidth={2} />
              </span>
              <p className="truncate text-lg font-bold text-white">{current.title}</p>
            </div>
            <p className="shrink-0 text-sm font-bold tabular-nums text-white/70">
              {String(active + 1).padStart(2, '0')} / {String(solutions.length).padStart(2, '0')}
            </p>
          </div>
        </div>

        {/* Hizmet listesi */}
        <ul
          className="lg:order-1 lg:col-span-7"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {solutions.map((solution, index) => {
            const on = index === active;
            return (
              <li key={solution.title} className="relative border-t border-line last:border-b">
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => setActive(index)}
                  onMouseEnter={() => setActive(index)}
                  className="group flex w-full items-start gap-4 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span
                    className={`w-7 shrink-0 pt-1 text-xs font-bold tracking-widest tabular-nums transition-colors duration-300 ${
                      on ? 'text-accent-light' : 'text-dim'
                    }`}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-lg font-bold transition-colors duration-300 ${
                        on ? 'text-heading' : 'text-muted group-hover:text-body'
                      }`}
                    >
                      {solution.title}
                    </span>
                    {/* Açıklama yalnızca etkin satırda açılır */}
                    <span
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none ${
                        on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <span className="overflow-hidden">
                        <span className="block pt-1.5 text-sm leading-relaxed text-muted">{solution.description}</span>
                      </span>
                    </span>
                  </span>
                  <Icon
                    name={solution.icon}
                    className={`mt-1 size-5 shrink-0 transition-colors duration-300 ${on ? 'text-accent' : 'text-dim'}`}
                  />
                </button>
                {/* Sıradaki geçişe kalan süre */}
                {on && (
                  <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-px overflow-hidden">
                    <span
                      key={`${active}-${paused}-${inView}`}
                      className={`block h-full origin-left bg-accent motion-reduce:hidden ${
                        inView && !paused ? 'animate-[cycle-bar_linear_both]' : 'scale-x-0'
                      }`}
                      style={{ animationDuration: `${INTERVAL}ms` }}
                    />
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
