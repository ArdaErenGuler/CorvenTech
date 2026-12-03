import Section from '../components/ui/Section';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Button from '../components/ui/Button';
import useInView from '../hooks/useInView';
import { useUI } from '../context/UIContext';
import { sections, systems } from '../data/site';

/** Kutu boyutları: geniş ekranda üç sütunlu ızgara, orta ekranda iki sütun. */
const SPANS = {
  large: 'md:col-span-2 lg:row-span-2',
  wide: 'md:col-span-2',
  default: '',
};
const PHOTO_HEIGHT = {
  large: 'min-h-72 flex-1 sm:min-h-96 lg:min-h-0',
  wide: 'h-56 flex-none sm:h-64',
  default: 'h-52 flex-none sm:h-56',
};

/**
 * Fotoğraflı kutu. Ekrana girince fotoğraf aşağıdan yukarı perde açılır gibi belirir ve yakından
 * uzaklaşır; fareyle üzerine gelince yavaşça yakınlaşır. Alt kenarı kutunun zeminine karışır.
 */
function BentoTile({ item, index }) {
  const [ref, inView] = useInView({ threshold: 0.2 });
  const size = item.size ?? 'default';

  return (
    <article
      ref={ref}
      className="spotlight group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-ink-soft transition-colors hover:border-line-accent"
    >
      <div className={`relative overflow-hidden ${PHOTO_HEIGHT[size]}`}>
        <div
          className={`absolute inset-0 transition-[clip-path] duration-[1100ms] ease-[cubic-bezier(0.77,0,0.18,1)] motion-reduce:transition-none ${
            inView ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(100%_0_0_0)] motion-reduce:[clip-path:none]'
          }`}
          style={{ transitionDelay: `${(index % 3) * 90}ms` }}
        >
          <img
            src={item.image}
            alt={item.imageAlt}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: item.imagePosition }}
            className={`size-full object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07] motion-reduce:transition-none ${
              inView ? 'scale-100' : 'scale-125 motion-reduce:scale-100'
            }`}
          />
        </div>
        {/* Fotoğrafın alt kenarı metne yumuşakça karışır */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-soft via-ink-soft/15 to-transparent"
        />
        <span
          aria-hidden="true"
          className="absolute top-4 left-4 rounded border border-white/15 bg-black/45 px-2 py-0.5 text-xs font-bold tabular-nums text-white/85 backdrop-blur"
        >
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <div className="px-6 pt-3 pb-6">
        <h3 className={`font-bold text-heading ${size === 'large' ? 'text-xl sm:text-2xl' : 'text-lg'}`}>{item.name}</h3>
        <p className={`mt-2 leading-relaxed text-muted ${size === 'large' ? 'text-base' : 'text-sm'}`}>{item.description}</p>
      </div>
    </article>
  );
}

/**
 * Neler geliştiriyoruz: fotoğraflı bento ızgarası. Büyük kutu panel ve raporlama, yanında web ve
 * e-ticaret, altta her ekrana uyum ve geniş otomasyon kutusu.
 */
export default function Systems() {
  const { tag, title, description } = sections.systems;
  const { openModal } = useUI();

  return (
    <Section id="sistemler" divider={false}>
      <Reveal>
        <SectionHeader index="01" tag={tag} title={title} description={description} />
      </Reveal>

      <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {systems.map((item, index) => (
          <li key={item.id} className={SPANS[item.size ?? 'default']}>
            <BentoTile item={item} index={index} />
          </li>
        ))}
      </ul>

      <Reveal className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted">Aklınızdaki sistemi anlatın, nasıl kurulacağını birlikte planlayalım.</p>
        <Button onClick={() => openModal({ type: 'contact' })} icon="arrow-right">
          Projenizi Konuşalım
        </Button>
      </Reveal>
    </Section>
  );
}
