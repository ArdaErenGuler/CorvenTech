import Section from '../components/ui/Section';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Button from '../components/ui/Button';
import useInView from '../hooks/useInView';
import { useUI } from '../context/UIContext';
import { sections, systems } from '../data/site';

/**
 * Kutu yerleşimi: geniş ekranda dört sütun, iki sıra. Büyük kutu (panel) solda 2x2 yer kaplar,
 * diğer dört kutu sağda 2x2 dizilir. Orta ekranda büyük kutu tam genişlik, diğerleri ikişer.
 */
const SPANS = {
  large: 'md:col-span-2 lg:row-span-2',
  default: '',
};
const HEIGHTS = {
  large: 'h-[26rem] sm:h-96 md:h-full',
  default: 'h-60 md:h-full',
};

/**
 * Fotoğraflı kutu. Fotoğraf kutunun tamamını kaplar, başlık ve açıklama alttaki koyu geçişin
 * üstünde durur. Ekrana girince fotoğraf aşağıdan yukarı perde açılır gibi belirir ve yakından
 * uzaklaşır; fareyle üzerine gelince yavaşça yakınlaşır.
 */
function BentoTile({ item, index }) {
  const [ref, inView] = useInView({ threshold: 0.2 });
  const size = item.size ?? 'default';
  const large = size === 'large';

  return (
    <article
      ref={ref}
      className={`spotlight group relative isolate flex overflow-hidden rounded-lg border border-line bg-ink-soft transition-colors hover:border-line-accent ${HEIGHTS[size]}`}
    >
      <div
        className={`absolute inset-0 -z-10 transition-[clip-path] duration-[1100ms] ease-[cubic-bezier(0.77,0,0.18,1)] motion-reduce:transition-none ${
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
      {/* Metnin okunması için alttan yukarı koyulaşan geçiş */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/45 to-black/0"
      />

      <span
        aria-hidden="true"
        className="absolute top-4 left-4 rounded border border-white/15 bg-black/45 px-2 py-0.5 text-xs font-bold tabular-nums text-white/85 backdrop-blur"
      >
        {String(index + 1).padStart(2, '0')}
      </span>

      <div className={`mt-auto ${large ? 'p-7 sm:p-8' : 'p-5'}`}>
        <h3 className={`font-bold text-white ${large ? 'text-2xl sm:text-3xl' : 'text-lg'}`}>{item.name}</h3>
        <p className={`mt-2 leading-relaxed text-white/75 ${large ? 'max-w-xl text-base' : 'text-sm'}`}>
          {item.description}
        </p>
      </div>
    </article>
  );
}

/**
 * Neler geliştiriyoruz: fotoğraflı, sıkı bir bento ızgarası. Metin fotoğrafın üstünde durur;
 * böylece kutular fotoğraf ve metin için ayrı ayrı yer kaplamaz.
 */
export default function Systems() {
  const { tag, title, description } = sections.systems;
  const { openModal } = useUI();

  return (
    <Section id="sistemler" divider={false}>
      <Reveal>
        <SectionHeader index="01" tag={tag} title={title} description={description} />
      </Reveal>

      <ul className="mt-12 grid gap-4 md:auto-rows-[15rem] md:grid-cols-2 lg:grid-cols-4">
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
