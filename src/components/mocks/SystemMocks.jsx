/**
 * "Neler geliştiriyoruz" kartlarının üstündeki örnek arayüzler. Görsel değil HTML olarak çizilir:
 * her ekranda keskin kalır, ek dosya indirmez. Tamamen süs amaçlıdır (aria-hidden), veriler örnektir.
 * Kart dar olduğunda (container query) yan menü gibi ikincil parçalar gizlenir.
 */

function Bar({ className = '', style }) {
  return <span className={`block h-1.5 rounded-full ${className}`} style={style} />;
}

/** Tarayıcı penceresi çerçevesi: üç nokta ve ortada başlık. */
function MockWindow({ title, children }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-md border border-line-strong bg-ink transition-transform duration-500 ease-out group-hover:-translate-y-1 motion-reduce:transition-none">
      <div className="flex h-6 shrink-0 items-center gap-1 border-b border-line bg-ink-soft px-2.5">
        <span className="size-1.5 rounded-full bg-[#ff5f57]" />
        <span className="size-1.5 rounded-full bg-[#febc2e]" />
        <span className="size-1.5 rounded-full bg-[#28c840]" />
        <span className="mx-auto rounded bg-ink px-6 py-0.5 text-[9px] font-semibold text-dim">{title}</span>
        <span className="w-[22px]" />
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}

function DashboardMock() {
  const kpis = [
    ['Sipariş', '1.284', '+%12'],
    ['Ciro', '₺86,4B', '+%8'],
    ['Yeni müşteri', '312', '+%21'],
  ];
  return (
    <MockWindow title="Yönetim Paneli">
      <div className="flex h-full">
        <div className="hidden w-[20%] shrink-0 flex-col gap-2 border-r border-line bg-ink-soft p-2.5 @sm:flex">
          <span className="mb-1 size-4 rounded bg-gradient-to-br from-[#6330cc] to-accent-light" />
          {[70, 55, 80, 50, 65].map((w, i) => (
            <span
              key={w}
              className={`flex items-center gap-1.5 rounded px-1 py-1 ${i === 0 ? 'bg-accent/25' : ''}`}
            >
              <span className={`size-2 shrink-0 rounded-sm ${i === 0 ? 'bg-accent-light' : 'bg-white/25'}`} />
              <Bar className={i === 0 ? 'bg-white/70' : 'bg-white/15'} style={{ width: `${w}%` }} />
            </span>
          ))}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2 p-2.5">
          <div className="grid grid-cols-3 gap-2">
            {kpis.map(([label, value, trend]) => (
              <div key={label} className="rounded border border-line bg-surface p-2">
                <p className="truncate text-[9px] font-semibold text-dim">{label}</p>
                <p className="mt-0.5 truncate text-[13px] font-extrabold text-heading @md:text-[15px]">{value}</p>
                <p className="text-[9px] font-bold text-emerald-400">{trend}</p>
              </div>
            ))}
          </div>

          <div className="relative flex min-h-0 flex-1 flex-col rounded border border-line bg-surface p-2">
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-semibold text-muted">Haftalık satış</p>
              <p className="text-[9px] font-semibold text-dim">Son 10 hafta</p>
            </div>
            <svg viewBox="0 0 200 60" preserveAspectRatio="none" className="mt-1 min-h-0 w-full flex-1">
              <defs>
                <linearGradient id="mock-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--color-accent-light)" stopOpacity="0.45" />
                  <stop offset="1" stopColor="var(--color-accent-light)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[15, 30, 45].map((y) => (
                <line key={y} x1="0" x2="200" y1={y} y2={y} stroke="rgba(255,255,255,0.06)" vectorEffect="non-scaling-stroke" />
              ))}
              <path
                d="M0 44 C 11 44, 11 36, 22 36 S 33 40, 44 40 S 55 28, 66 28 S 77 31, 88 31 S 99 20, 110 20 S 121 24, 132 24 S 143 13, 154 13 S 165 17, 176 17 S 188 7, 200 7 L 200 60 L 0 60 Z"
                fill="url(#mock-area)"
              />
              <path
                d="M0 44 C 11 44, 11 36, 22 36 S 33 40, 44 40 S 55 28, 66 28 S 77 31, 88 31 S 99 20, 110 20 S 121 24, 132 24 S 143 13, 154 13 S 165 17, 176 17 S 188 7, 200 7"
                fill="none"
                stroke="var(--color-accent-light)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        </div>
      </div>
    </MockWindow>
  );
}

const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum'];
const HOURS = ['09:00', '10:00', '11:00', '12:00', '13:00'];
const TONES = {
  accent: 'border-accent-light/60 bg-accent/30 text-white',
  pink: 'border-[#ff8ae2]/50 bg-[#ff8ae2]/20 text-[#ffd3f3]',
  green: 'border-emerald-400/50 bg-emerald-400/15 text-emerald-200',
};
const BOOKINGS = [
  { day: 1, hour: 1, span: 2, label: 'Saç kesimi', tone: 'accent' },
  { day: 1, hour: 4, span: 1, label: 'Kontrol', tone: 'green' },
  { day: 2, hour: 2, span: 1, label: 'Bakım', tone: 'pink' },
  { day: 3, hour: 1, span: 1, label: 'Danışmanlık', tone: 'green' },
  { day: 3, hour: 3, span: 2, label: 'Tam bakım', tone: 'accent' },
  { day: 4, hour: 2, span: 2, label: 'Toplantı', tone: 'pink' },
  { day: 5, hour: 1, span: 1, label: 'Teslim', tone: 'accent' },
  { day: 5, hour: 4, span: 2, label: 'Kontrol', tone: 'green' },
];

function CalendarMock() {
  return (
    <MockWindow title="Randevu Takvimi">
      <div className="flex h-full flex-col p-2.5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-extrabold text-heading">Aralık 2026</p>
          <div className="flex gap-1 text-[9px] font-semibold">
            <span className="rounded px-1.5 py-0.5 text-dim">Gün</span>
            <span className="rounded bg-accent px-1.5 py-0.5 text-white">Hafta</span>
          </div>
        </div>

        <div className="mt-2 grid min-h-0 flex-1 grid-cols-[2rem_repeat(5,minmax(0,1fr))] grid-rows-[auto_repeat(5,minmax(0,1fr))] gap-px">
          <span />
          {DAYS.map((day, i) => (
            <span key={day} className="pb-1 text-center text-[9px] font-semibold text-muted" style={{ gridColumn: i + 2, gridRow: 1 }}>
              {day}
            </span>
          ))}
          {HOURS.map((hour, h) => (
            <span key={hour} className="pr-1 text-right text-[8px] text-dim" style={{ gridColumn: 1, gridRow: h + 2 }}>
              {hour}
            </span>
          ))}
          {HOURS.flatMap((hour, h) =>
            DAYS.map((day, d) => (
              <span
                key={`${hour}-${day}`}
                className="border-t border-line"
                style={{ gridColumn: d + 2, gridRow: h + 2 }}
              />
            )),
          )}
          {BOOKINGS.map(({ day, hour, span, label, tone }) => (
            <span
              key={`${day}-${hour}`}
              className={`m-px overflow-hidden rounded border px-1 py-0.5 text-[8px] leading-tight font-bold ${TONES[tone]}`}
              style={{ gridColumn: day + 1, gridRow: `${hour + 1} / span ${span}` }}
            >
              <span className="block truncate">{label}</span>
              {span > 1 && <span className="block truncate font-medium opacity-70">{HOURS[hour - 1]}</span>}
            </span>
          ))}
        </div>
      </div>
    </MockWindow>
  );
}

const STOCK = [
  ['Zeytinyağı 1 L', 82, 'Yeterli'],
  ['Mermer plaka 60×60', 46, 'Yeterli'],
  ['Kedi maması 2 kg', 18, 'Azaldı'],
  ['Seramik karo', 64, 'Yeterli'],
  ['Ambalaj kutusu', 6, 'Kritik'],
];
const STATUS = {
  Yeterli: ['bg-emerald-400/15 text-emerald-300', 'bg-emerald-400'],
  Azaldı: ['bg-amber-400/15 text-amber-300', 'bg-amber-400'],
  Kritik: ['bg-rose-400/15 text-rose-300', 'bg-rose-400'],
};

function InventoryMock() {
  return (
    <MockWindow title="Stok Takibi">
      <div className="flex h-full flex-col p-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-5 flex-1 items-center gap-1.5 rounded border border-line bg-surface px-2">
            <span className="size-2 rounded-full border border-white/40" />
            <Bar className="w-16 bg-white/15" />
          </span>
          <span className="flex h-5 items-center rounded bg-accent px-2 text-[9px] font-bold text-white">+ Ürün ekle</span>
        </div>

        <div className="mt-2 grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] gap-x-3 border-b border-line pb-1 text-[8px] font-semibold tracking-wide text-dim uppercase">
          <span>Ürün</span>
          <span>Stok</span>
          <span className="w-12 text-right">Durum</span>
        </div>
        <div className="flex min-h-0 flex-1 flex-col">
          {STOCK.map(([name, level, status]) => (
            <div
              key={name}
              className="grid flex-1 grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] items-center gap-x-3 border-b border-line last:border-b-0"
            >
              <span className="truncate text-[10px] font-semibold text-body">{name}</span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                  <span className={`block h-full rounded-full ${STATUS[status][1]}`} style={{ width: `${level}%` }} />
                </span>
                <span className="w-5 text-right text-[9px] font-semibold text-muted tabular-nums">{level}</span>
              </span>
              <span className={`w-12 rounded py-0.5 text-center text-[8px] font-bold ${STATUS[status][0]}`}>{status}</span>
            </div>
          ))}
        </div>
      </div>
    </MockWindow>
  );
}

const PIPELINE = [
  { title: 'Yeni talep', tone: 'bg-white/40', cards: [['Kurumsal web sitesi', '₺18.000'], ['Instagram yönetimi', '₺9.500'], ['Katalog sitesi', '₺12.000']] },
  { title: 'Teklif verildi', tone: 'bg-amber-400', cards: [['Randevu paneli', '₺32.000'], ['Stok sistemi', '₺45.000']] },
  { title: 'Kazanıldı', tone: 'bg-emerald-400', cards: [['E-ticaret sitesi', '₺38.000'], ['Teklif modülü', '₺21.000']] },
];

function PipelineMock() {
  return (
    <MockWindow title="Teklif ve Müşteri Takibi">
      <div className="grid h-full grid-cols-3 gap-2 p-2.5">
        {PIPELINE.map((column, c) => (
          <div key={column.title} className="flex min-h-0 flex-col gap-1.5 rounded bg-ink-soft p-1.5">
            <p className="flex items-center gap-1 truncate text-[9px] font-bold text-muted">
              <span className={`size-1.5 shrink-0 rounded-full ${column.tone}`} />
              {column.title}
              <span className="ml-auto text-dim tabular-nums">{column.cards.length}</span>
            </p>
            {column.cards.map(([title, amount], i) => (
              <div
                key={title}
                className={`rounded border bg-surface p-1.5 ${c === 1 && i === 0 ? 'border-accent-light/60' : 'border-line'}`}
              >
                <p className="truncate text-[9px] font-bold text-heading">{title}</p>
                <div className="mt-1 flex items-center justify-between gap-1">
                  <span className="truncate text-[8px] font-semibold text-muted tabular-nums">{amount}</span>
                  <span className="size-3 shrink-0 rounded-full bg-gradient-to-br from-accent to-[#ff8ae2]" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </MockWindow>
  );
}

const MOCKS = {
  dashboard: DashboardMock,
  calendar: CalendarMock,
  inventory: InventoryMock,
  pipeline: PipelineMock,
};

export default function SystemMock({ type }) {
  const Mock = MOCKS[type];
  return Mock ? <Mock /> : null;
}
