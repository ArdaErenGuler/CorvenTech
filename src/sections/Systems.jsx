import Section from '../components/ui/Section';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Button from '../components/ui/Button';
import BentoVisual from '../components/bento/BentoVisuals';
import useInView from '../hooks/useInView';
import { useUI } from '../context/UIContext';
import { sections, systems } from '../data/site';

/** Alt kenarı solarak kutunun metnine karışan, çerçeveli görseller. */
const FRAMED = new Set(['panel', 'web', 'commerce']);

/** Kutu boyutları: geniş ekranda üç sütunlu ızgara, orta ekranda iki sütun. */
const SPANS = {
  large: 'md:col-span-2 lg:row-span-2',
  wide: 'md:col-span-2',
  default: '',
};
const VISUAL_HEIGHT = {
  large: 'min-h-64 sm:min-h-80 lg:min-h-0',
  wide: 'h-48 sm:h-56',
  default: 'h-48 sm:h-52',
};

function BentoTile({ item }) {
  // Kutu ekrandan çıkınca görselin animasyonları duraklar.
  const [ref, inView] = useInView({ threshold: 0, once: false });
  const size = item.size ?? 'default';

  return (
    <article
      ref={ref}
      className="spotlight flex h-full flex-col overflow-hidden rounded-lg border border-line bg-ink-soft transition-colors hover:border-line-accent"
    >
      <div
        aria-hidden="true"
        className={`bento-visual relative ${size === 'large' ? 'flex-1' : 'flex-none'} bg-[radial-gradient(ellipse_at_top,rgb(124_58_237/0.09),transparent_70%)] p-4 pb-0 sm:p-5 sm:pb-0 ${VISUAL_HEIGHT[size]} ${inView ? '' : 'bento-paused'}`}
      >
        <div className={`h-full ${FRAMED.has(item.visual) ? '[mask-image:linear-gradient(to_bottom,#000_80%,transparent)]' : 'pb-4 sm:pb-5'}`}>
          <BentoVisual type={item.visual} />
        </div>
      </div>
      <div className="px-6 pt-4 pb-6">
        <h3 className={`font-bold text-heading ${size === 'large' ? 'text-xl sm:text-2xl' : 'text-lg'}`}>{item.name}</h3>
        <p className={`mt-2 leading-relaxed text-muted ${size === 'large' ? 'text-base' : 'text-sm'}`}>{item.description}</p>
      </div>
    </article>
  );
}

/**
 * Neler geliştiriyoruz: bento ızgarası. Büyük kutu panel ve raporlama, yanında web ve e-ticaret,
 * altta her ekrana uyum ve geniş otomasyon kutusu. Görseller hareketlidir ve soyuttur.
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
          <Reveal as="li" key={item.id} delay={(index % 3) * 80} className={SPANS[item.size ?? 'default']}>
            <BentoTile item={item} />
          </Reveal>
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
