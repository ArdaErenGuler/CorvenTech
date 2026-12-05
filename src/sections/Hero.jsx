import { useRef } from 'react';
import Container from '../components/ui/Container';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import Reveal from '../components/ui/Reveal';
import HeroBackdrop from '../components/hero/HeroBackdrop';
import WordReveal from '../components/ui/WordReveal';
import { NavbarBar } from '../components/layout/Navbar';
import { IntroParticles, IntroSmoke, IntroWelcome } from '../components/hero/IntroScene';
import useIntroZoom from '../hooks/useIntroZoom';
import { company, hero } from '../data/site';

/**
 * Giriş: önce yoğun mor dumanın içinde "CorvenTech web sitesine hoş geldiniz" yazısı belirir. Kaydırınca
 * (ya da birkaç saniye sonra) duman bir ışık halkasıyla patlayıp dağılır, arkasındaki monitör yaklaşır.
 * Kaydırdıkça ekrana dalınır ve ekran tüm görüntüyü kapladığında hero sitenin kendisi olur. Ekran tam olarak görüntü alanı boyutundadır; monitör kasası
 * ekranın dışına çizilir ve sahne küçültülerek başlar, bu yüzden son karede hiçbir sıçrama olmaz.
 * Görünüm index.css > .intro içinde; hareket azaltma tercihinde düz hero olarak görünür.
 */
export default function Hero() {
  const { title, description, primaryCta, secondaryCta } = hero;
  const wrapRef = useRef(null);
  useIntroZoom(wrapRef);

  return (
    <div id="top" ref={wrapRef} className="intro">
      {/* Logo bağlantısı buraya gelir: animasyonun bittiği nokta (en üste değil, monitöre geri dönülmez) */}
      <span id="anasayfa" className="intro-anchor" aria-hidden="true" />

      <div className="intro-sticky">
        <span className="intro-room" aria-hidden="true" />
        <IntroParticles />

        <div className="intro-stage">
          <div className="intro-device" aria-hidden="true">
            <span className="intro-bias" />
            <span className="intro-stand" />
            <span className="intro-base" />
            <span className="intro-case">
              <i className="intro-cam" />
            </span>
          </div>

          <section
            aria-label="Giriş"
            className="intro-screen flex items-center overflow-hidden pt-28 pb-[min(68vw,20rem)] sm:pt-32 md:pt-36 md:pb-24"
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

            {/* Ekrandaki sitenin üst çubuğu: gerçek navbar animasyon bitince tam bunun üstünde belirir */}
            <div className="intro-fakebar" aria-hidden="true" inert>
              <NavbarBar />
            </div>
            <span className="intro-glare" aria-hidden="true" />
            <span className="intro-power" aria-hidden="true" />
          </section>

          <span className="intro-island" aria-hidden="true" />
        </div>

        <IntroSmoke />
        <IntroWelcome />

        <p className="intro-cue" aria-hidden="true">
          Kaydırın
          <Icon name="arrow-down" className="size-4" strokeWidth={2} />
        </p>
      </div>
    </div>
  );
}
