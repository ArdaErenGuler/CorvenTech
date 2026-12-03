import { useEffect, useRef } from 'react';
import Section from '../components/ui/Section';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Icon from '../components/ui/Icon';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { packages, sections } from '../data/site';
import { useUI } from '../context/UIContext';

const clamp01 = (value) => Math.min(1, Math.max(0, value));

/**
 * Deste etkisi: sonraki kart üstüne bindikçe öndeki kart hafifçe küçülür ve kararır.
 * Yalnızca orta ve geniş ekranda (kartlar orada yapışkan); hareket azaltma tercihinde kapalı.
 */
function useStack() {
  const cards = useRef([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const stacked = window.innerWidth >= 768;
      cards.current.forEach((card, i) => {
        const next = cards.current[i + 1];
        if (!card) return;
        if (!stacked || !next) {
          card.style.transform = '';
          card.style.filter = '';
          return;
        }
        const own = card.getBoundingClientRect();
        const covered = clamp01(1 - (next.getBoundingClientRect().top - own.top) / own.height);
        card.style.transform = `scale(${(1 - 0.06 * covered).toFixed(4)})`;
        card.style.filter = covered > 0 ? `brightness(${(1 - 0.5 * covered).toFixed(3)})` : '';
      });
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
    cards.current[index] = node;
  };
}

/**
 * Paketler: geniş kartlar sayfa kaydıkça bir deste gibi üst üste biner (orta ve geniş ekranda yapışkan).
 * Solda büyük sıra numarası, paket adı ve notu; sağda kapsam listesi.
 */
export default function Packages() {
  const { tag, title, description, note } = sections.packages;
  const { openModal } = useUI();
  const cardRef = useStack();

  return (
    <Section id="paketler">
      <Reveal>
        <SectionHeader index="05" tag={tag} title={title} description={description} />
      </Reveal>

      <ul className="mt-12 flex flex-col gap-6 md:gap-[14vh]">
        {packages.map((pack, index) => (
          <li key={pack.id} className="md:sticky" style={{ top: `calc(6.5rem + ${index * 1.75}rem)` }}>
            <article
              ref={cardRef(index)}
              className={`relative grid origin-top gap-8 overflow-hidden rounded-2xl border bg-ink-soft p-7 shadow-overlay will-change-transform sm:p-9 lg:grid-cols-12 lg:gap-12 lg:p-12 ${
                pack.featured ? 'border-line-accent' : 'border-line'
              }`}
            >
              {pack.featured && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1/2 -right-1/4 size-[36rem] rounded-full bg-[radial-gradient(circle,rgb(124_58_237/0.22),transparent_65%)]"
                />
              )}

              <div className="relative flex flex-col lg:col-span-5">
                <span
                  aria-hidden="true"
                  className="text-7xl leading-none font-extrabold tracking-tighter text-white/10 tabular-nums sm:text-8xl"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Icon name={pack.icon} className="size-6 shrink-0 text-accent-light" />
                  <h3 className="text-2xl font-extrabold sm:text-3xl">{pack.name}</h3>
                  {pack.featured && <Badge size="sm">Önerilen</Badge>}
                </div>
                <p className="mt-2 text-muted">{pack.tagline}</p>
                <p className="mt-6 border-t border-line pt-4 text-sm leading-relaxed text-dim lg:mt-auto">{pack.footnote}</p>
              </div>

              <ul className="relative grid content-start gap-x-8 gap-y-4 sm:grid-cols-2 lg:col-span-7 lg:pt-3">
                {pack.items.map((item) => (
                  <li key={item} className="flex gap-3 border-t border-line pt-4">
                    <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent-light" strokeWidth={2.5} />
                    <span className="text-[0.95rem] leading-relaxed text-body">{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </li>
        ))}
      </ul>

      <Reveal className="mt-12 flex flex-col gap-5 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-sm leading-relaxed text-muted">{note}</p>
        <Button onClick={() => openModal({ type: 'contact' })} icon="arrow-right" className="self-start sm:self-auto">
          Teklif Alın
        </Button>
      </Reveal>
    </Section>
  );
}
