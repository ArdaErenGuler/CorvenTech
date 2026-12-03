import Section from '../components/ui/Section';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Icon from '../components/ui/Icon';
import SystemMock from '../components/mocks/SystemMocks';
import { useUI } from '../context/UIContext';
import { sections, systems } from '../data/site';

/**
 * Neler geliştiriyoruz: işletmelere kurduğumuz sistem türleri. Her kartın üstünde örnek bir arayüz
 * (HTML ile çizilir), altında kısa açıklama, öne çıkan özellikler ve iletişim penceresini açan bağlantı.
 */
export default function Systems() {
  const { tag, title, description } = sections.systems;
  const { openModal } = useUI();

  return (
    <Section id="sistemler" divider={false}>
      <Reveal>
        <SectionHeader index="01" tag={tag} title={title} description={description} />
      </Reveal>

      <ul className="mt-12 grid gap-4 lg:grid-cols-2">
        {systems.map((item, index) => (
          <Reveal as="li" key={item.id} delay={(index % 2) * 80}>
            <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-ink-soft transition-colors hover:border-line-accent">
              <div aria-hidden="true" className="@container relative aspect-[16/10] border-b border-line bg-surface p-3 sm:p-5">
                <SystemMock type={item.mock} />
                <span className="absolute right-3 bottom-3 rounded border border-line bg-ink/85 px-2 py-0.5 text-[11px] font-semibold text-muted sm:right-5 sm:bottom-5">
                  Örnek arayüz
                </span>
              </div>

              <div className="flex flex-1 flex-col px-6 py-6">
                <h3 className="text-lg font-bold text-heading">{item.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>

                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                  {item.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-1.5 text-sm text-body">
                      <Icon name="check" className="size-4 shrink-0 text-accent-light" strokeWidth={2.25} />
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => openModal({ type: 'contact' })}
                  className="mt-6 flex items-center gap-1.5 self-start text-sm font-semibold text-accent-light transition-colors hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Benzerini istiyorum
                  <Icon name="arrow-right" className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
                </button>
              </div>
            </article>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
