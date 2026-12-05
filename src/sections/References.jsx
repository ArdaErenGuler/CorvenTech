import Container from '../components/ui/Container';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Icon from '../components/ui/Icon';
import { references, sections } from '../data/site';

/**
 * Referanslar: teslim ettiğimiz sitelerin sade kart ızgarası. Kartta sitenin ilk ekranı durur; tıklayınca
 * site yeni sekmede açılır. Telefonda kartlar yana kaydırmalı bir şerittir.
 */
export default function References() {
  const { tag, title, description } = sections.references;

  return (
    <section id="referanslar" className="relative border-t border-line py-16 md:py-28">
      <Container>
        <Reveal>
          <SectionHeader index="02" tag={tag} title={title} description={description} />
        </Reveal>

        {/* Telefonda yana kaydırmalı şerit (kart kenarda yarım görünür); sm ve üstünde ızgara */}
        <ul className="-mx-6 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 pb-2 [scrollbar-width:none] sm:mx-0 sm:mt-12 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden">
          {references.map((item, index) => (
            <Reveal as="li" key={item.id} delay={(index % 3) * 80} className="w-[80%] shrink-0 snap-start sm:w-auto">
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-ink-soft transition-colors duration-300 hover:border-line-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <div className="aspect-[8/5] overflow-hidden border-b border-line bg-surface">
                  <img
                    src={item.image}
                    alt={`${item.name} web sitesinin ana sayfası`}
                    width="1200"
                    height="750"
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover object-top"
                  />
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
                    <Icon name="arrow-up-right" className="size-4 shrink-0" strokeWidth={2} />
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
