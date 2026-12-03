import Container from './Container';

const PADDINGS = {
  default: 'py-20 md:py-28',
  compact: 'py-16 md:py-20',
};

/** Zemin tonları (src/index.css, BÖLÜM TONLARI): koyu varsayılan zemindir. */
const TONES = {
  dark: '',
  light: 'tone-light',
  accent: 'tone-accent',
};

/**
 * Bölüm kabuğu. Bölümler koyu, açık ve mor zeminler arasında dönüşümlü ilerler; koyu bölüm koyu
 * bölümün ardından gelirse araya tek bir saç teli çizgi çekilir (divider).
 */
export default function Section({ id, tone = 'dark', divider = false, padding = 'default', className = '', children }) {
  return (
    <section
      id={id}
      className={`relative ${TONES[tone]} ${PADDINGS[padding]} ${divider ? 'border-t border-line' : ''} ${className}`}
    >
      <Container>{children}</Container>
    </section>
  );
}
