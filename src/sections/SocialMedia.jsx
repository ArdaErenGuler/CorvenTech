import Section from '../components/ui/Section';
import SectionHeader from '../components/ui/SectionHeader';
import Reveal from '../components/ui/Reveal';
import Icon from '../components/ui/Icon';
import { socialAccounts, sections } from '../data/site';
import useTilt from '../hooks/useTilt';
import initials from '../utils/initials';

/** Kartvizitin sol üstündeki marka işareti: logo görseli ya da baş harf monogramı. */
function BrandMark({ name, logo }) {
  if (logo) {
    return (
      <img
        src={logo}
        alt={`${name} logosu`}
        width="150"
        height="150"
        loading="lazy"
        decoding="async"
        className="size-12 shrink-0 rounded-full border border-line bg-white sm:size-16 object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="grid size-12 shrink-0 place-items-center sm:size-16 rounded-full border border-line-strong bg-surface-2 text-base font-extrabold tracking-wide text-accent-light sm:text-lg"
    >
      {initials(name)}
    </span>
  );
}

/**
 * Yönettiğimiz hesaplar: her hesap logolu küçük bir kartvizit. Üstte marka işareti ve platform,
 * altta marka adı, sektör ve hesap adı. Fareyle üzerine gelince kart, referanslardaki gibi hafifçe 3D eğilir.
 */
export default function SocialMedia() {
  const { tag, title, description } = sections.socialMedia;
  const tilt = useTilt();

  return (
    <Section id="sosyal-medya">
      <Reveal>
        <SectionHeader index="03" tag={tag} title={title} description={description} />
      </Reveal>

      <ul className="mt-10 grid gap-3 sm:mt-12 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {socialAccounts.map((item, index) => (
          <Reveal as="li" key={item.id} delay={(index % 4) * 80} className="[perspective:1000px]">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              {...tilt}
              className="spotlight group flex h-full transform-[rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] items-center gap-4 rounded-lg border border-line bg-ink-soft p-4 sm:min-h-52 sm:flex-col sm:items-stretch sm:justify-between sm:gap-6 sm:p-6 transition-[transform,border-color] duration-300 ease-out will-change-transform hover:border-line-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <div className="flex items-start justify-between gap-4">
                <BrandMark name={item.name} logo={item.logo} />
                <span className="hidden items-center gap-1.5 text-xs font-semibold text-dim sm:flex">
                  <Icon name="instagram" className="size-4 shrink-0" strokeWidth={2} />
                  {item.platform}
                </span>
              </div>

              <div className="min-w-0 flex-1 sm:flex-none">
                <h3 className="text-base font-bold text-heading sm:text-lg">{item.name}</h3>
                <p className="mt-1 text-sm text-muted">{item.category}</p>

                <p className="mt-2 flex items-center justify-between gap-3 text-sm font-semibold text-accent-light sm:mt-4 sm:border-t sm:border-line sm:pt-4">
                  <span className="min-w-0 break-words">{item.handle}</span>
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
