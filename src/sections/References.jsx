import Section from '../components/ui/Section';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Icon from '../components/ui/Icon';
import { references, sections } from '../data/site';
import useTilt from '../hooks/useTilt';

/**
 * Referans ızgarası: kart sayısı arttıkça satır eklenir, kartın boyu sabit kalır.
 * Her kartın üstünde sitenin ana sayfa ekran görüntüsü durur; fareyle üzerine gelince kart hafifçe 3D eğilir.
 */
export default function References() {
  const { tag, title, description } = sections.references;
  const tilt = useTilt();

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
              className="group flex h-full transform-[rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] flex-col overflow-hidden rounded-lg border border-line bg-ink-soft transition-[transform,border-color] duration-300 ease-out will-change-transform hover:border-line-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {item.image && (
                <div className="aspect-[8/5] overflow-hidden border-b border-line bg-surface">
                  <img
                    src={item.image}
                    alt={`${item.name} web sitesinin ana sayfası`}
                    width="1200"
                    height="750"
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                  />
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
