import Container from '../components/ui/Container';
import Button from '../components/ui/Button';
import Reveal from '../components/ui/Reveal';
import HeroBackdrop from '../components/hero/HeroBackdrop';
import WordReveal from '../components/ui/WordReveal';
import { company, hero } from '../data/site';

export default function Hero() {
  const { title, description, primaryCta, secondaryCta } = hero;

  return (
    <section
      id="top"
      className="relative flex min-h-[88vh] items-center overflow-hidden pt-28 pb-[min(68vw,20rem)] sm:pt-32 md:pt-44 md:pb-28"
    >
      <HeroBackdrop />

      <Container className="relative">
        {/* Sola dayalı tek sütun; 3D cihazlar sağda, başlığın sağ kenarına göre yerleşir */}
        <Reveal className="max-w-3xl">
          <p className="flex items-center gap-3 text-sm font-semibold text-muted">
            <span className="h-px w-8 bg-accent" aria-hidden="true" />
            {company.brandSub}
          </p>

          <WordReveal
            as="h1"
            parts={[{ text: title.lead }, { text: title.highlight, className: 'text-accent-light' }]}
            delay={150}
            step={70}
            className="mt-6 block text-4xl font-extrabold leading-[1.08] text-balance sm:text-5xl lg:max-w-[36rem] lg:text-[4.2rem] 2xl:max-w-none"
          />

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{description}</p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button
              href={primaryCta.href}
              size="lg"
              variant="secondary"
              icon="arrow-right"
              {...(primaryCta.external && { target: '_blank', rel: 'noopener noreferrer' })}
            >
              {primaryCta.label}
            </Button>
            <Button href={secondaryCta.href} size="lg" variant="secondary">
              {secondaryCta.label}
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
