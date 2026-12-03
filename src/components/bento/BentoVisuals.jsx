import Icon from '../ui/Icon';

/**
 * Bento kutularının hareketli görselleri. Hepsi soyuttur (iskelet çubuklar, şekiller); özel isim,
 * rakam ya da müşteri verisi içermez. HTML/SVG ile çizilir, her ekranda keskindir.
 * Animasyonlar index.css'teki `bento-*` kare dizileriyle döner; kutu ekrandan çıkınca duraklar
 * (`.bento-paused`), hareket azaltma tercihinde hiç oynamaz.
 */

function Skel({ className = '', style }) {
  return <span className={`block rounded-full ${className}`} style={style} />;
}

function Dots() {
  return (
    <span className="flex gap-1">
      <span className="size-1.5 rounded-full bg-[#ff5f57]" />
      <span className="size-1.5 rounded-full bg-[#febc2e]" />
      <span className="size-1.5 rounded-full bg-[#28c840]" />
    </span>
  );
}

/** Panel: yan menü, gösterge kutuları, kendini çizen grafik, büyüyen çubuklar ve beliren bildirim. */
function PanelVisual() {
  const bars = [0.45, 0.7, 0.55, 0.85, 0.6, 0.95, 0.75, 0.5, 0.8, 0.65, 0.9, 0.7];
  return (
    <div className="relative flex h-full overflow-hidden rounded-lg border border-line-strong bg-ink">
      <div className="hidden w-[18%] shrink-0 flex-col gap-3 border-r border-line bg-ink-soft p-3 sm:flex">
        <span className="size-5 rounded-md bg-gradient-to-br from-[#6330cc] to-accent-light" />
        {[80, 60, 72, 50, 66, 58].map((w, i) => (
          <span key={w} className={`flex items-center gap-2 rounded-md px-1.5 py-1.5 ${i === 0 ? 'bg-accent/20' : ''}`}>
            <span className={`size-2.5 shrink-0 rounded ${i === 0 ? 'bg-accent-light' : 'bg-heading/12'}`} />
            <Skel className={`h-1.5 ${i === 0 ? 'bg-heading/50' : 'bg-heading/10'}`} style={{ width: `${w}%` }} />
          </span>
        ))}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-3 sm:p-4">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1.5">
            <Skel className="h-2.5 w-28 bg-heading/55" />
            <Skel className="h-1.5 w-16 bg-heading/12" />
          </div>
          <span className="size-6 rounded-full bg-gradient-to-br from-heading to-accent" />
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-md border border-line bg-surface p-2.5">
              <Skel className="h-1.5 w-1/2 bg-heading/12" />
              <Skel
                className={`mt-2 h-3 w-3/4 ${i === 0 ? 'bg-gradient-to-r from-accent to-[#a78bfa]' : 'bg-heading/50'}`}
              />
              <svg viewBox="0 0 60 16" className="mt-2 h-4 w-full" preserveAspectRatio="none">
                <path
                  d={['M0 13 L12 10 L24 11 L36 6 L48 7 L60 2', 'M0 9 L12 11 L24 6 L36 8 L48 4 L60 5', 'M0 14 L12 12 L24 13 L36 8 L48 9 L60 4'][i]}
                  fill="none"
                  stroke={i === 0 ? 'var(--color-accent-light)' : 'var(--color-dim)'}
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                  pathLength="1"
                  className="bento-draw"
                  style={{ animationDelay: `${i * 0.4}s` }}
                />
              </svg>
            </div>
          ))}
        </div>

        <div className="flex min-h-0 flex-1 gap-3">
          <div className="relative flex min-w-0 flex-[3] flex-col rounded-md border border-line bg-surface p-3">
            <Skel className="h-1.5 w-20 bg-heading/18" />
            <svg viewBox="0 0 200 80" preserveAspectRatio="none" className="mt-2 min-h-0 w-full flex-1">
              <defs>
                <linearGradient id="bento-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--color-accent-light)" stopOpacity="0.4" />
                  <stop offset="1" stopColor="var(--color-accent-light)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[20, 40, 60].map((y) => (
                <line key={y} x1="0" x2="200" y1={y} y2={y} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />
              ))}
              <path
                d="M0 62 C 15 62, 15 50, 30 50 S 45 56, 60 56 S 75 38, 90 38 S 105 44, 120 44 S 135 26, 150 26 S 165 32, 180 32 S 192 12, 200 10 L 200 80 L 0 80 Z"
                fill="url(#bento-area)"
                className="bento-fade"
              />
              <path
                d="M0 62 C 15 62, 15 50, 30 50 S 45 56, 60 56 S 75 38, 90 38 S 105 44, 120 44 S 135 26, 150 26 S 165 32, 180 32 S 192 12, 200 10"
                fill="none"
                stroke="var(--color-accent-light)"
                strokeWidth="2.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                pathLength="1"
                className="bento-draw"
              />
            </svg>
          </div>
          <div className="hidden min-w-0 flex-[2] flex-col rounded-md border border-line bg-surface p-3 sm:flex">
            <Skel className="h-1.5 w-14 bg-heading/18" />
            <div className="mt-2 flex min-h-0 flex-1 items-end gap-1">
              {bars.map((h, i) => (
                <span
                  key={i}
                  className="bento-grow block flex-1 origin-bottom rounded-sm bg-gradient-to-t from-accent to-accent-light"
                  style={{ height: `${h * 100}%`, animationDelay: `${i * 0.12}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Beliren bildirim */}
      <div className="bento-toast absolute right-3 bottom-3 flex items-center gap-2.5 rounded-lg border border-line-strong bg-surface-2 px-3 py-2.5 shadow-overlay sm:right-5 sm:bottom-5">
        <span className="grid size-6 place-items-center rounded-full bg-emerald-400/15 text-emerald-300">
          <Icon name="check" className="size-3.5" strokeWidth={2.5} />
        </span>
        <span className="flex flex-col gap-1.5">
          <Skel className="h-1.5 w-20 bg-heading/50" />
          <Skel className="h-1.5 w-12 bg-heading/16" />
        </span>
      </div>
    </div>
  );
}

/** Web sitesi: renk akan kahraman görseli, başlık çubukları ve düğmeye tıklayan imleç. */
function WebVisual() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-lg border border-line-strong bg-ink">
      <div className="flex h-6 shrink-0 items-center gap-3 border-b border-line bg-ink-soft px-2.5">
        <Dots />
        <Skel className="mx-auto h-2 w-1/3 bg-heading/8" />
      </div>
      <div className="flex min-h-0 flex-1 gap-3 p-3">
        <div className="flex flex-1 flex-col justify-center gap-2">
          <Skel className="h-2.5 w-[90%] bg-heading/55" />
          <Skel className="h-2.5 w-[65%] bg-heading/55" />
          <Skel className="mt-1 h-1.5 w-[80%] bg-heading/12" />
          <Skel className="h-1.5 w-[60%] bg-heading/12" />
          <span className="bento-click relative mt-2 block h-5 w-16 rounded-md bg-accent" />
        </div>
        <div className="bento-shimmer flex-1 rounded-md bg-[linear-gradient(120deg,#ede9fe,#a78bfa,#7c3aed,#c4b5fd,#ede9fe)] bg-[length:300%_300%]" />
      </div>
      {/* İmleç */}
      <svg viewBox="0 0 24 24" className="bento-cursor absolute size-5 drop-shadow" aria-hidden="true">
        <path d="M4 3l7 17 2.5-7.5L21 10z" fill="#fff" stroke="#0a0a0b" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

/** E-ticaret: ürün kartları, sırayla öne çıkan ürün ve sepet rozeti. */
function CommerceVisual() {
  const products = [
    'from-[#ede9fe] via-[#a78bfa] to-[#6d28d9]',
    'from-[#71717a] via-[#3f3f46] to-[#18181b]',
    'from-[#fafafa] via-[#e4e4e7] to-[#a1a1aa]',
  ];
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-lg border border-line-strong bg-ink p-3">
      <div className="flex items-center justify-between">
        <Skel className="h-2 w-16 bg-heading/35" />
        <span className="relative grid size-6 place-items-center rounded-md bg-surface text-body">
          <Icon name="package" className="size-3.5" strokeWidth={2} />
          <span className="bento-badge absolute -top-1 -right-1 size-2.5 rounded-full bg-accent ring-2 ring-ink" />
        </span>
      </div>
      <div className="mt-3 grid min-h-0 flex-1 grid-cols-3 gap-2">
        {products.map((gradient, i) => (
          <div
            key={gradient}
            className={`flex min-h-0 flex-col rounded-md border border-line bg-surface p-1.5 ${i === 1 ? 'bento-lift' : ''}`}
          >
            <span className={`relative block min-h-0 flex-1 overflow-hidden rounded bg-gradient-to-br ${gradient}`}>
              <span className="absolute inset-x-[22%] top-[22%] bottom-[18%] rounded-full bg-white/35 blur-[2px]" />
            </span>
            <Skel className="mt-1.5 h-1.5 w-4/5 bg-heading/30" />
            <Skel className="mt-1 h-1.5 w-2/5 bg-accent-light" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Her ekrana uyum: çerçeve masaüstü → tablet → telefon genişliğine iner, içerik yeniden dizilir. */
function ResponsiveVisual() {
  return (
    <div className="flex h-full flex-col items-center justify-between gap-3">
      <div className="flex min-h-0 w-full flex-1 justify-center">
        <div className="bento-reflow flex h-full flex-col overflow-hidden rounded-lg border border-line-strong bg-ink">
          <div className="flex h-5 shrink-0 items-center gap-2 border-b border-line bg-ink-soft px-2">
            <Dots />
          </div>
          <div className="flex min-h-0 flex-1 flex-wrap content-start gap-1.5 overflow-hidden p-2">
            <span className="block h-7 w-full rounded bg-gradient-to-r from-heading to-accent opacity-90" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <span key={i} className="block h-6 min-w-[3.25rem] flex-1 basis-[3.25rem] rounded border border-line bg-surface" />
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-1 text-[11px] font-semibold">
        {['Masaüstü', 'Tablet', 'Telefon'].map((label, i) => (
          <span key={label} className={`bento-seg-${i + 1} rounded px-2 py-0.5`}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Otomasyon: kaynaklardan panele, panelden çıktılara akan veri. */
function FlowVisual() {
  const left = [
    { y: 50, icon: 'message-circle', label: 'WhatsApp' },
    { y: 150, icon: 'globe', label: 'Web formu' },
  ];
  const right = [
    { y: 50, icon: 'mail', label: 'E-posta' },
    { y: 150, icon: 'database', label: 'Muhasebe' },
  ];
  const toCenter = (y) => `M128 ${y} C 200 ${y}, 200 100, 262 100`;
  const fromCenter = (y) => `M338 100 C 400 100, 400 ${y}, 472 ${y}`;
  const paths = [...left.map((n) => toCenter(n.y)), ...right.map((n) => fromCenter(n.y))];

  const node = ({ y, icon, label }, x) => (
    <g key={label}>
      <rect x={x - 48} y={y - 22} width="96" height="44" rx="10" fill="var(--color-ink)" stroke="var(--color-line-strong)" />
      <Icon name={icon} x={x - 40} y={y - 9} width="18" height="18" className="" stroke="var(--color-accent-light)" />
      <text x={x - 18} y={y + 4} fontSize="11" fontWeight="600" fill="var(--color-body)">
        {label}
      </text>
    </g>
  );

  return (
    <svg viewBox="0 0 600 200" className="h-full w-full" role="presentation">
      <defs>
        <radialGradient id="bento-hub" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0.45" />
          <stop offset="1" stopColor="var(--color-accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      {paths.map((d) => (
        <g key={d}>
          <path d={d} fill="none" stroke="var(--color-line-strong)" strokeWidth="1.5" />
          <path d={d} fill="none" stroke="var(--color-accent-light)" strokeWidth="1.5" strokeDasharray="4 8" className="bento-dash" />
        </g>
      ))}
      {paths.map((d, i) => (
        <circle key={`dot-${d}`} r="3.5" fill="var(--color-accent)">
          <animateMotion dur="2.8s" begin={`${i * 0.7}s`} repeatCount="indefinite" path={d} />
        </circle>
      ))}

      {/* Merkez: panel */}
      <circle cx="300" cy="100" r="70" fill="url(#bento-hub)" className="bento-pulse" />
      <rect x="262" y="66" width="76" height="68" rx="14" fill="var(--color-accent)" />
      <Icon name="layout" x="286" y="76" width="28" height="28" stroke="#fff" strokeWidth={2} />
      <text x="300" y="122" fontSize="11" fontWeight="700" fill="#fff" textAnchor="middle">
        Paneliniz
      </text>

      {left.map((n) => node(n, 80))}
      {right.map((n) => node(n, 520))}
    </svg>
  );
}

const VISUALS = {
  panel: PanelVisual,
  web: WebVisual,
  commerce: CommerceVisual,
  responsive: ResponsiveVisual,
  flow: FlowVisual,
};

export default function BentoVisual({ type }) {
  const Visual = VISUALS[type];
  return Visual ? <Visual /> : null;
}
