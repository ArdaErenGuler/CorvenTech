import { useEffect } from 'react';

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Giriş animasyonunun ilerlemesi: sarmalayıcı kaydırıldıkça 0'dan 1'e giden `--p` değişkenini yazar
 * (görünüm tamamen CSS'te, index.css > .intro). Hareket azaltma tercihinde animasyon kapalıdır;
 * test için adrese ?3d=1 eklenirse yine açılır. Bitiş noktası html[data-intro-end] olarak paylaşılır
 * (navbar ve 3D sahne mesafelerini oradan sayar); animasyon sürerken html[data-intro="active"] olur.
 * Açılıştaki duman patlaması kullanıcı kaydırmaya başlayınca ya da birkaç saniye sonra kendiliğinden
 * olur: sarmalayıcıya data-burst yazılır ve window'a intro:burst olayı gönderilir. Kullanıcı aşağı inip
 * yeniden en üste dönerse sahne baştan kurulur (intro:gather): duman toplanır, hoş geldiniz yazısı
 * yeniden belirir. Sayfa yenilenince de her zaman en üstten, girişten başlanır.
 * Akıcılık koruması: giriş ve hero görünürken sayfanın kare süresi izlenir; cihaz yetişemiyorsa
 * kademe kademe (intro:fx olayı, detail 1-3) dumanın çözünürlüğü düşer, duman ve parçacıklar kapanır,
 * en sonda 3D sahne hafif 2D sürüme döner. Böylece her cihazda akıcı kalır.
 * Fareli cihazlarda imlecin konumu da yumuşatılarak --mx/--my (-1…1) olarak yazılır: monitör hafifçe
 * döner, uçan kartlar derinliklerine göre kayar.
 */
export default function useIntroZoom(wrapRef) {
  useEffect(() => {
    const wrap = wrapRef.current;
    const sticky = wrap?.firstElementChild?.nextElementSibling;
    if (!wrap || !sticky) return undefined;

    const root = document.documentElement;
    if (new URLSearchParams(window.location.search).get('3d') === '1') root.classList.add('intro-force');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    let distance = 0;
    let frame = 0;
    let progress = 0;

    // yenilemede tarayıcı eski kaydırma konumuna dönmesin: giriş her seferinde baştan oynar
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

    let burstAt = 0;
    let burstTimer = 0;
    let away = false; // kullanıcı girişten aşağı indi mi (en üste dönünce sahne yeniden kurulur)
    const fireBurst = () => {
      clearTimeout(burstTimer);
      if (wrap.dataset.burst) return;
      wrap.dataset.burst = '1';
      burstAt = performance.now();
      window.dispatchEvent(new Event('intro:burst'));
    };
    const gather = () => {
      if (!wrap.dataset.burst) return;
      delete wrap.dataset.burst;
      burstAt = 0;
      window.dispatchEvent(new Event('intro:gather'));
      clearTimeout(burstTimer);
      burstTimer = setTimeout(fireBurst, 3400);
    };
    burstTimer = setTimeout(fireBurst, 3400);

    const startedAt = performance.now();
    let level = 0;
    let sampled = 0;
    let slow = 0;
    let tickAt = 0;
    let guardFrame = 0;
    const guard = (now) => {
      guardFrame = 0;
      const gap = now - tickAt;
      tickAt = now;
      // yükleme ve patlamanın ilk anı sayılmaz; yalnızca giriş/hero ekrandayken ölçülür
      const settled = now - startedAt > 1500 && (!burstAt || now - burstAt > 900);
      if (settled && gap < 250 && window.scrollY < distance + window.innerHeight) {
        sampled++;
        if (gap > 22) slow++;
        if (sampled >= 30) {
          if (slow > 15) {
            level++;
            window.dispatchEvent(new CustomEvent('intro:fx', { detail: level }));
          }
          sampled = 0;
          slow = 0;
        }
      }
      // en son kademeye inildiyse ya da 30 sn boyunca sorun çıkmadıysa izleme biter
      if (level < 3 && now - startedAt < 30000) guardFrame = requestAnimationFrame(guard);
    };
    guardFrame = requestAnimationFrame(guard);

    // Fare kayması: hedef konuma her karede biraz yaklaşılır, yerine oturunca döngü durur
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mouse = { x: 0, y: 0, tx: 0, ty: 0, frame: 0 };
    const follow = () => {
      mouse.frame = 0;
      mouse.x += (mouse.tx - mouse.x) * 0.07;
      mouse.y += (mouse.ty - mouse.y) * 0.07;
      wrap.style.setProperty('--mx', mouse.x.toFixed(4));
      wrap.style.setProperty('--my', mouse.y.toFixed(4));
      if (Math.abs(mouse.tx - mouse.x) + Math.abs(mouse.ty - mouse.y) > 0.002) mouse.frame = requestAnimationFrame(follow);
    };
    const onPointer = (event) => {
      if (!fine.matches || progress >= 1) return;
      mouse.tx = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (event.clientY / window.innerHeight) * 2 - 1;
      if (!mouse.frame) mouse.frame = requestAnimationFrame(follow);
    };

    const measure = () => {
      const enabled = root.classList.contains('intro-force') || !reduce.matches;
      distance = enabled ? Math.max(0, wrap.offsetHeight - sticky.offsetHeight) : 0;
      root.dataset.introEnd = String(distance);
    };

    const update = () => {
      frame = 0;
      progress = distance ? clamp01(window.scrollY / distance) : 1;
      wrap.style.setProperty('--p', easeInOutCubic(progress).toFixed(4));
      root.dataset.intro = progress < 0.995 ? 'active' : 'done';
      if (progress > 0.02) {
        fireBurst();
        if (progress > 0.06) away = true;
      } else if (away && progress < 0.004) {
        away = false;
        gather();
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      update();
    };

    measure();
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointer, { passive: true });
    reduce.addEventListener('change', onResize);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      reduce.removeEventListener('change', onResize);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(mouse.frame);
      clearTimeout(burstTimer);
      cancelAnimationFrame(guardFrame);
    };
  }, [wrapRef]);
}
