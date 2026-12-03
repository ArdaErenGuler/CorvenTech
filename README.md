# CorvenTech

İşletmelere web sitesi, yönetim paneli ve sosyal medya hizmeti veren iki kişilik yazılım ekibi CorvenTech'in kurumsal sitesi.

**Teknolojiler:** React · Vite · Tailwind CSS v4

## Kurulum

```bash
npm install
npm run dev      # geliştirme sunucusu → http://localhost:5173
npm run build    # üretim derlemesi + önrender → dist/ (scripts/prerender.mjs)
npm run preview  # derlemeyi yerelde önizle
npm run og       # paylaşım kapak görselini üretir → public/og-cover.png
npm run zip      # derleyip cPanel'e yüklenecek tek zip üretir → corventech-site.zip
```

## Yayına alma (cPanel)

Canlı adres: **https://www.corventech.tr**

1. `npm run build` çalıştırın.
2. `npm run zip` ile `corventech-site.zip` üretin; cPanel → File Manager ile `public_html` içine yükleyip **Extract** deyin. (Elle yüklerseniz `dist/` klasörünün içindekileri yükleyin ve gizli dosyaları göstermeyi açın; `.htaccess` de gitmeli.)
3. cPanel → SSL/TLS Status → **Run AutoSSL**. Sertifika gelene kadar `.htaccess` içindeki https yönlendirmesi devreye girmez.
4. Kontrol: `https://www.corventech.tr/og-cover.png` açılmalı; `http://corventech.tr` adresi `https://www.corventech.tr` adresine yönlenmeli.

`public/` içindeki dosyalar (`.htaccess`, `robots.txt`, `sitemap.xml`, `og-cover.png`, `favicon.svg`) derlemede olduğu gibi `dist/` köküne kopyalanır.

Alan adı değişirse şu dört yeri güncelleyin: `index.html` (canonical, og:url, og:image), `src/data/site.js` (`company.url`), `public/robots.txt`, `public/sitemap.xml`, `public/.htaccess`.

## Sosyal medya

Instagram görselleri ve onları üreten script'ler bu depoda değil, yan klasör `corventech-instagram` içinde tutulur. Metinler bu projedeki `src/data/site.js` dosyasından okunur, bu yüzden iki klasör yan yana durmalıdır.

## Sayfa yapısı

| Bölüm | İçerik |
| --- | --- |
| Navbar | Logo, 8 bağlantı, "Bize Ulaşın" düğmesi; aktif bölüm noktayla işaretlenir, 1280px altında sağdan açılan çekmece |
| Hero | Three.js 3D süzülen cihazlar sahnesi (2D canvas yedekli), sola dayalı başlık, WhatsApp ve "Çalışmalarımıza Bak" düğmeleri |
| 01 Neler Geliştiriyoruz | Kurduğumuz sistem türleri (yönetim paneli, randevu, stok, teklif/müşteri takibi); her kartta HTML ile çizilmiş örnek arayüz ve "Benzerini istiyorum" bağlantısı |
| 02 Referanslar | Müşteriler için yapılan siteler; ekran görüntülü kart ızgarası, fareyle hafif 3D eğilme |
| 03 Sosyal Medya | Yönettiğimiz Instagram hesapları; logolu kartvizit kartları (geniş ekranda dörtlü sıra), fareyle hafif 3D eğilme |
| 04 Çözümlerimiz | 8 hizmet (yazılım + sosyal medya), iki sütunlu çizgili liste |
| 05 Paketler | Web, Sosyal Medya ve birleşik paket; fiyat yazılmaz, teklif düğmesiyle iletişime yönlendirir |
| 06 Süreç | 4 adım, ızgara çizgileriyle bölünmüş alanlar |
| 07 Hakkımızda | Kısa tanıtım ve kurucu satırları (fotoğraf, LinkedIn, GitHub) |
| 08 İletişim | WhatsApp, e-posta ve Instagram satırları |
| Footer | Marka, menü, iletişim ve telif satırı |

## Önrender ve SEO

`npm run build` önce Vite derlemesini yapar, ardından `scripts/prerender.mjs` sayfayı `src/entry-server.jsx` ile sunucu tarafında bir kez render edip `dist/index.html` içindeki boş köke yazar. Arama motorları ve paylaşım botları içeriği JavaScript çalıştırmadan görür; tarayıcıda `src/main.jsx` bu HTML'e bağlanır (`hydrateRoot`). `npm run dev` sırasında kök boş gelir ve normal çizim yapılır.

Bu yüzden bileşenler render sırasında `window`/`document` kullanmamalı; tarayıcıya özel kod `useEffect` içinde kalmalı. Şirket bilgileri `index.html` içindeki JSON-LD bloğunda da durur.

## Hero 3D sahnesi

- `src/components/hero/HeroBackdrop.jsx`: sayfa 2D `HeroCanvas` ile açılır; tarayıcı boşa çıkınca `heroScene.js` (Three.js) ayrı parça olarak yüklenir ve 3D sahne üstüne yumuşakça geçer.
- `src/components/hero/heroScene.js`: havada süzülen cihazlar. Referans sitelerimizin ekran görüntüleri tarayıcı pencerelerinde, yanlarında örnek bir yönetim paneli ve Instagram profili açık bir telefon var. Metal çerçeveler ve parlak camlar stüdyo ışığını yansıtır. Cihazlar açılışta sırayla gelir, fareyle eğilir, sayfa kaydıkça yukarı kayar. Pencerelerde hangi referansların görüneceği `WINDOW_SITES`, cihazların yerleri `SLOTS`, ekran genişliğine göre yerleşim `resize()` içinde. Panel ve telefon ekranları canvas ile çizilir (`drawDashboard`, `drawPhone`).
- Akıcılık için son işlem (bloom, alan derinliği) ve ışık kıran cam kullanılmaz; sahne tek geçişte çizilir. Kare süresi uzarsa çözünürlük kendiliğinden düşer (ekranın kendi yoğunluğundan en fazla 1'e kadar). Ekran dokularında negatif mipmap sapması (`MIP_BIAS`) ve en yüksek anizotropik süzme kullanılır; küçük görünen pencerelerdeki yazılar böylece net kalır.
- Tuval opak çizilir; zemin rengi `--color-ink`, alt kenar maskeyle sayfaya karışır.
- Hareket azaltma tercihi, veri tasarrufu modu, 2 çekirdekli cihazlar ve WebGL olmayan tarayıcılarda 2D sürüm kalır. Bölüm ekrandan çıkınca ya da sekme gizlenince animasyon durur.
- **Windows'ta "Animasyon efektleri" kapalıysa** tarayıcı hareket azaltma bildirir ve 3D görünmez. Test için adrese `?3d=1` ekleyin (ör. `http://localhost:4173/?3d=1`).

## Tasarım sistemi

Koyu mor-antrasit tema, mor marka vurgusu. Tokenlar `src/index.css` içindeki `@theme` bloğunda:

| Token | Değer | Kullanım |
| --- | --- | --- |
| `ink` | `#0d0b17` | Sayfa zemini (tüm sayfa tek zemin) |
| `ink-soft` | `#131022` | Kartlar, pencere içi bilgi kutuları |
| `surface` / `surface-2` | `#1a162b` / `#211c36` | Pencereler, ikincil düğmeler, satır hover |
| `heading` / `body` / `muted` / `dim` | `#f8fafc` / `#e4e2ee` / `#a39cb8` / `#8a83a0` | Metin hiyerarşisi |
| `accent` / `accent-light` | `#7c3aed` / `#a06cff` | Marka vurgusu, birincil düğme, ikonlar |
| `line` / `line-strong` | `rgba(255,255,255,.12)` / `.20` | Kenarlık ve ayraçlar |

**Kurallar:**

- **Tek yazı tipi ailesi: Manrope.** Hiyerarşi yalnızca ağırlık (400–800) ve boyutla kurulur; ayrı bir etiket fontu yoktur.
- **Bölüm başlığı:** sıra numarası + ince çizgi + etiket üst satırda, başlık sola dayalı, açıklama geniş ekranda sağ sütunda. Ortalanmış rozet kalıbı kullanılmaz.
- **Yüzeyler:** cam/bevel parlaması, kutu gölgesi ve atmosferik ışık lekesi yok. Ayrım kenarlık, düz zemin tonu ve boşlukla kurulur. Tek gölge tokenı (`shadow-overlay`) yalnızca pencere ve çekmecede kullanılır.
- **Köşeler:** kart ve düğme 8px (`rounded-lg`), etiket 4px (`rounded`), pencere 12px (`rounded-xl`). Hap biçim kullanılmaz.
- **Bölüm ayrımı:** dönüşümlü açık/koyu şerit yok; bölümler üstlerindeki tek saç teli çizgiyle ayrılır. Izgara ayraçları hücre kenarlığıyla çizilir (ebeveyn zemini + `gap-px` yöntemi giriş animasyonuyla çakışır).
- **Arka plan:** yukarıdan aşağı sönümlenen ince nokta ızgarası.
- Koyu mor zemin üzerindeki metinler, kontrast için beyazdır.

## Klasör yapısı

```
src/
├── data/site.js            # Tüm içerik: şirket, iletişim, sistemler, referanslar, çözümler, süreç, ekip
├── context/UIContext.jsx   # Açık pencere ve bildirim (toast) durumu
├── hooks/                  # useInView, useActiveSection, useScrolled, useFocusTrap, useTilt
├── components/
│   ├── layout/             # Navbar, MobileDrawer, Footer
│   ├── ui/                 # Button, Badge, Chip, Modal, Toast, Section, SectionHeader, Icon, Logo, Reveal
│   ├── cards/              # FounderCard, ContactCard
│   ├── modals/             # ContactModal
│   ├── mocks/              # SystemMocks: "Neler geliştiriyoruz" kartlarındaki örnek arayüzler
│   └── hero/               # HeroBackdrop (2D/3D geçişi), HeroCanvas (2D), heroScene.js (Three.js)
├── sections/               # Hero, Systems, References, SocialMedia, Solutions, Packages, Process, About, Contact
├── entry-server.jsx        # Önrender girişi (scripts/prerender.mjs kullanır)
├── App.jsx
└── index.css               # Tailwind + tasarım tokenları
```

## İçerik güncelleme

Metinlerin tamamı `src/data/site.js` içindedir; bileşenlere dokunmadan düzenlenebilir.

- **Paket:** `packages` dizisine bir nesne ekleyin. Sitede fiyat yayınlanmaz; `items` kapsamı, `footnote` ise bakım/çalışma biçimini anlatır. Fiyat metni `sections.packages.note` içindedir.
- **Yeni referans:** `references` dizisine `{ id, name, category, location?, domain, url, image? }` ekleyin; ızgara kendiliğinden büyür. `domain` punycode adresin okunur hâlidir. `image` sitenin ana sayfa görüntüsüdür: `public/images/referanslar/` içine 1200×750 JPEG (≈100 KB) koyun.
- **Yeni sosyal medya hesabı:** `socialAccounts` dizisine `{ id, name, category, platform, handle, url, logo? }` ekleyin. `logo` markanın logosu ya da profil fotoğrafıdır: `public/images/sosyal/` içine kare (en az 128×128) PNG/JPG koyup yolunu yazın (örn. `/images/sosyal/abn-marble.jpg`; mevcutlar Instagram profil fotoğraflarıdır, 150×150). Logo yoksa kartta marka adının baş harfleri görünür.
- **Yeni sistem kartı:** `systems` dizisine `{ id, name, description, features, mock }` ekleyin. `mock` kartın üstündeki örnek arayüzdür: `dashboard`, `calendar`, `inventory` ya da `pipeline`. Yeni bir arayüz gerekirse `src/components/mocks/SystemMocks.jsx` içine bileşen olarak eklenip `MOCKS` nesnesine yazılır. Ekranlar örnektir; gerçek müşteri ya da ürün gibi sunulmaz ("Örnek arayüz" etiketi).
- **Ekip fotoğrafı:** Görseli `public/images/ekip/` klasörüne koyup ilgili kişinin `photo` alanına yolunu yazın (örn. `/images/ekip/arda-eren-guler.jpg`). Fotoğraf yoksa baş harfler gösterilir.
- **İletişim:** `company.email`, `company.instagram` ve `company.whatsapp` alanları; iletişim bölümü, pencere ve footer `contactChannels` listesini kullanır. WhatsApp bağlantısı wa.me biçiminde ülke kodlu ve boşluksuz yazılır. **Numara sitede yazı olarak gösterilmez**, yalnızca bağlantının içinde durur; satırda numara yerine çağrı metni (`value`) görünür, footer ise `shortLabel` alanını kullanır.
- **İkonlar:** `src/components/ui/Icon.jsx` içindeki `PATHS` nesnesine yeni ikon eklenebilir.
