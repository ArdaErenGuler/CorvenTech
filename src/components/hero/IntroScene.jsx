import { useEffect, useRef } from 'react';

/*
 * Giriş sahnesinin süsleri (Hero.jsx > .intro): masa ve üstündekiler, monitörün çevresinde uçuşan
 * arayüz parçaları ve kaydırdıkça hızlanan ışık parçacıkları. Hepsi dekoratiftir (aria-hidden);
 * görünüm ve hareket index.css > "Giriş sahnesi" bölümünde, --p ilerlemesine bağlıdır.
 */

/** Klavye satırları: her sayı bir tuşun göreli genişliği. */
const KEY_ROWS = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.6],
  [1.6, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1.9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.7],
  [2.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.4],
  [1, 1, 1, 1.3, 5.6, 1.3, 1, 1, 1, 1],
];

/** Monitörün önündeki masa: klavye, fare ve kupa (yukarıdan çizilip tek bir düzlemde yatırılır). */
export function IntroDesk() {
  return (
    <div className="intro-desk">
      <div className="desk-plane">
        <div className="desk-keyboard">
          {KEY_ROWS.map((row, r) => (
            <div key={r} className={r === 0 ? 'kb-row kb-row--fn' : 'kb-row'}>
              {row.map((grow, k) => (
                <i key={k} style={{ flexGrow: grow }} />
              ))}
            </div>
          ))}
        </div>
        <div className="desk-mouse" />
        <div className="desk-mug">
          <i />
        </div>
      </div>
    </div>
  );
}

/** Uçan kartın konumu: x/y görüntü alanının merkezine göre, z derinlik (px), d fare kaymasının payı. */
function Fly({ x, y, z, d = 1, delay = 0, bob = 8, className = '', children }) {
  return (
    <div
      className={`fly ${className}`}
      style={{ '--x': x, '--y': y, '--z': z, '--d': d, '--delay': `${delay}ms`, '--bob': `${bob}s` }}
    >
      <div className="fly-in">
        <div className="fly-bob">{children}</div>
      </div>
    </div>
  );
}

function Browser({ src, host }) {
  return (
    <div className="fly-card fly-browser">
      <div className="fly-bar">
        <i />
        <i />
        <i />
        <span>{host}</span>
      </div>
      <img src={src} alt="" width="560" height="350" decoding="async" />
    </div>
  );
}

function Cursor({ label, tone = 'accent' }) {
  return (
    <div className={`fly-cursor fly-cursor--${tone}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 2.5 20 11l-7.2 1.9L9.6 20z" />
      </svg>
      <span>{label}</span>
    </div>
  );
}

/** Monitörün arkasında kalan katman: referans sitelerimizin ekranları ve tasarım kartı. */
export function IntroFlyBack() {
  return (
    <div className="intro-fly intro-fly--back" aria-hidden="true">
      <Fly x="-38vw" y="-24vh" z={-260} d={0.6} delay={250} bob={9} className="fly-hide-sm">
        <Browser src="/images/intro/alora-dreams-garden.jpg" host="aloradreamsgarden.com.tr" />
      </Fly>
      <Fly x="43vw" y="-34vh" z={-420} d={0.5} delay={400} bob={11}>
        <Browser src="/images/intro/kirik-zeytin.jpg" host="kirikzeytin.net" />
      </Fly>
      <Fly x="44vw" y="9vh" z={-320} d={0.6} delay={550} bob={10} className="fly-hide-sm">
        <Browser src="/images/intro/tugce-mimarlik.jpg" host="tugcemimarlik.com.tr" />
      </Fly>
      <Fly x="-43vw" y="6vh" z={-180} d={0.7} delay={700} bob={8} className="fly-hide-sm">
        <div className="fly-card fly-type">
          <p className="fly-type-aa">Aa</p>
          <div>
            <p className="fly-label">Yazı tipi</p>
            <p className="fly-type-name">Host Grotesk</p>
            <div className="fly-swatches">
              <i style={{ background: '#0a0a0b' }} />
              <i style={{ background: '#27272a' }} />
              <i style={{ background: '#7c3aed' }} />
              <i style={{ background: '#a78bfa' }} />
              <i style={{ background: '#fafafa' }} />
            </div>
          </div>
        </div>
      </Fly>
    </div>
  );
}

/** Monitörün önünde uçan katman: kod, satış bildirimi, ziyaretçi grafiği ve imleçler. */
export function IntroFlyFront() {
  return (
    <div className="intro-fly intro-fly--front" aria-hidden="true">
      <Fly x="-30vw" y="21vh" z={180} d={1.4} delay={900} bob={9} className="fly-code-wrap">
        <div className="fly-card fly-code">
          <div className="fly-bar">
            <i />
            <i />
            <i />
            <span>yayinla.js</span>
          </div>
          <pre>
            <code>
              <span className="c-k">import</span> {'{ site }'} <span className="c-k">from</span>{' '}
              <span className="c-s">&apos;./corventech&apos;</span>;{'\n\n'}
              <span className="c-k">await</span> site.<span className="c-f">yayinla</span>({'{'}
              {'\n  '}alanAdi: <span className="c-s">&apos;isletmeniz.com&apos;</span>,{'\n  '}mobilUyum:{' '}
              <span className="c-n">true</span>,{'\n  '}panel: <span className="c-s">&apos;yonetim&apos;</span>,
              {'\n'}
              {'}'});<span className="fly-caret" />
            </code>
          </pre>
        </div>
      </Fly>

      <Fly x="31vw" y="-17vh" z={220} d={1.5} delay={1050} bob={7} className="fly-toast-wrap">
        <div className="fly-card fly-toast">
          <span className="fly-toast-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </span>
          <div>
            <p className="fly-toast-title">Yeni sipariş</p>
            <p className="fly-label">#1284 · ₺2.450 · şimdi</p>
          </div>
        </div>
      </Fly>

      <Fly x="30vw" y="25vh" z={120} d={1.2} delay={1200} bob={10} className="fly-stats-wrap">
        <div className="fly-card fly-stats">
          <p className="fly-label">Ziyaretçi · bu hafta</p>
          <p className="fly-stats-num">
            12.480 <span>+%38</span>
          </p>
          <svg viewBox="0 0 200 56" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="intro-spark" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#7c3aed" stopOpacity="0.45" />
                <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 46 C18 42 26 30 42 33 S66 44 80 34 104 14 120 20 146 36 160 22 182 6 200 8 L200 56 L0 56Z"
              fill="url(#intro-spark)"
            />
            <path
              d="M0 46 C18 42 26 30 42 33 S66 44 80 34 104 14 120 20 146 36 160 22 182 6 200 8"
              fill="none"
              stroke="#a78bfa"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      </Fly>

      <Fly x="1vw" y="-14vh" z={260} d={1.8} delay={1350} bob={6} className="fly-hide-portrait">
        <Cursor label="Tasarım" />
      </Fly>
      <Fly x="9vw" y="15vh" z={300} d={2} delay={1500} bob={7} className="fly-hide-sm">
        <Cursor label="Kod" tone="light" />
      </Fly>
      <Fly x="0vw" y="-33vh" z={60} d={1.2} delay={1600} bob={8} className="fly-live-wrap">
        <div className="fly-card fly-live">
          <i />
          <span>isletmeniz.com yayında</span>
        </div>
      </Fly>
    </div>
  );
}

/**
 * Işık parçacıkları: derinlikte yavaşça süzülen küçük noktalar. Kaydırma hızlandıkça kameraya doğru
 * akıp ışık çizgilerine dönüşür (ekrana dalış hissi). Animasyon bitince ve sekme gizliyken durur.
 */
export function IntroParticles() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;

    const root = document.documentElement;
    const COUNT = window.innerWidth < 640 ? 40 : 90;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const stars = Array.from({ length: COUNT }, () => spawn(Math.random()));
    let frame = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let speed = 0;

    function spawn(z = 1) {
      return { x: (Math.random() - 0.5) * 2.4, y: (Math.random() - 0.5) * 1.6, z: 0.15 + z * 0.85, pz: 0, tint: Math.random() < 0.3 };
    }

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = (now) => {
      frame = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const y = window.scrollY;
      const end = Number(root.dataset.introEnd) || 0;
      const p = end ? Math.min(1, y / end) : 1;
      // kaydırma hızı (görüntü yüksekliği/sn) yumuşatılarak akış hızına eklenir
      const v = Math.abs(y - lastY) / Math.max(1, h) / Math.max(dt, 0.001);
      lastY = y;
      speed += (Math.min(v, 4) - speed) * 0.12;

      ctx.clearRect(0, 0, w, h);
      if (p >= 1) return;
      const fade = 1 - p;
      const cx = w / 2;
      const cy = h * 0.46;
      const f = Math.max(w, h) * 0.38;
      const dz = (0.025 + speed * 0.55) * dt;

      for (const s of stars) {
        s.pz = s.z;
        s.z -= dz;
        if (s.z < 0.06) {
          Object.assign(s, spawn());
          continue;
        }
        const sx = cx + (s.x / s.z) * f;
        const sy = cy + (s.y / s.z) * f;
        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) {
          Object.assign(s, spawn());
          continue;
        }
        const px = cx + (s.x / s.pz) * f;
        const py = cy + (s.y / s.pz) * f;
        const near = 1 - s.z;
        const alpha = Math.min(1, near * 1.3) * 0.75 * fade;
        const color = s.tint ? `rgba(167,139,250,${alpha})` : `rgba(244,244,245,${alpha * 0.8})`;
        const size = 0.5 + near * 1.6;
        const streak = Math.hypot(sx - px, sy - py);
        if (streak > 1.5) {
          ctx.strokeStyle = color;
          ctx.lineWidth = size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(sx, sy, size * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      schedule();
    };

    const schedule = () => {
      if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      last = performance.now();
      schedule();
    };

    resize();
    schedule();
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', wake, { passive: true });
    document.addEventListener('visibilitychange', wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', wake);
      document.removeEventListener('visibilitychange', wake);
    };
  }, []);

  return <canvas ref={ref} className="intro-particles" aria-hidden="true" />;
}
