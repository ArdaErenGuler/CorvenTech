import Container from '../components/ui/Container';
import { references, socialAccounts } from '../data/site';
import initials from '../utils/initials';

/** Şeritteki markalar: sosyal medya hesapları (logolu) ve referans siteleri, sırayla karışık. */
const BRANDS = (() => {
  const social = socialAccounts.map(({ id, name, category, logo }) => ({ id, name, category, logo }));
  const sites = references.map(({ id, name, category }) => ({ id, name, category, logo: null }));
  const mixed = [];
  for (let i = 0; i < Math.max(social.length, sites.length); i++) {
    if (sites[i]) mixed.push(sites[i]);
    if (social[i]) mixed.push(social[i]);
  }
  return mixed;
})();

function Brand({ name, category, logo, hidden = false }) {
  return (
    <li aria-hidden={hidden || undefined} className="mr-4 flex shrink-0 items-center gap-3 rounded-lg border border-line bg-ink-soft py-3 pr-5 pl-3">
      {logo ? (
        <img
          src={logo}
          alt=""
          width="150"
          height="150"
          loading="lazy"
          decoding="async"
          className="size-10 rounded-full border border-line bg-white object-cover"
        />
      ) : (
        <span className="grid size-10 place-items-center rounded-full border border-line-strong bg-surface-2 text-sm font-extrabold text-accent-light">
          {initials(name)}
        </span>
      )}
      <span className="flex flex-col">
        <span className="text-sm font-bold whitespace-nowrap text-heading">{name}</span>
        <span className="text-xs whitespace-nowrap text-dim">{category}</span>
      </span>
    </li>
  );
}

/**
 * Referanslar ile sosyal medya arasında, birlikte çalıştığımız markaların sonsuz kayan şeridi.
 * Liste iki kez çizilir ve iz yarı genişlik kadar kayar; böylece döngü dikişsiz görünür.
 * Fareyle üzerine gelince durur; hareket azaltma tercihinde durur ve yatay kaydırılabilir olur.
 */
export default function LogoMarquee() {
  return (
    <section aria-label="Birlikte çalıştığımız markalar" className="relative border-t border-line py-12">
      <Container>
        <p className="flex items-center gap-3 text-sm font-semibold text-muted">
          <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
          Birlikte çalıştığımız markalar
        </p>
      </Container>

      <div className="marquee mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] motion-reduce:overflow-x-auto">
        <ul className="marquee-track flex w-max">
          {BRANDS.map((brand) => (
            <Brand key={brand.id} {...brand} />
          ))}
          {/* Dikişsiz döngü için ikinci kopya; ekran okuyucular yalnızca ilkini okur */}
          {BRANDS.map((brand) => (
            <Brand key={`${brand.id}-kopya`} {...brand} hidden />
          ))}
        </ul>
      </div>
    </section>
  );
}
