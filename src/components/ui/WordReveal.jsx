import { Fragment } from 'react';
import useInView from '../../hooks/useInView';

/**
 * Başlık kelime kelime belirir: her kelime kendi maskesinin altından sırayla yukarı kayar.
 * `parts` bir ya da birkaç metin parçasıdır (ör. vurgulu kelime ayrı renkte): [{ text, className? }].
 * Maske dikeyde biraz geniş tutulur; Türkçe "İ" noktası ve "ğ, ş, ç" kuyrukları kırpılmaz.
 * Hareket azaltma tercihinde metin baştan yerinde durur.
 */
export default function WordReveal({ as: Tag = 'span', parts, className = '', delay = 0, step = 55 }) {
  const [ref, inView] = useInView({ threshold: 0.2 });
  let order = 0;

  return (
    <Tag ref={ref} className={className}>
      {parts.map((part, p) => {
        const words = part.text.split(' ').filter(Boolean);
        return (
          <span key={p} className={part.className}>
            {words.map((word, w) => {
              const wordDelay = delay + order++ * step;
              const last = w === words.length - 1 && p === parts.length - 1;
              return (
                <Fragment key={w}>
                  <span className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-bottom">
                    <span
                      className={`inline-block transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:translate-y-0 motion-reduce:transition-none ${
                        inView ? 'translate-y-0' : 'translate-y-[115%]'
                      }`}
                      style={{ transitionDelay: `${wordDelay}ms` }}
                    >
                      {word}
                    </span>
                  </span>
                  {!last && ' '}
                </Fragment>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
