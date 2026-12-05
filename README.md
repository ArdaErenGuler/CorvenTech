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
| Navbar | Logo, 7 bağlantı, "Bize Ulaşın" düğmesi; aktif bölüm noktayla işaretlenir, 1280px altında sağdan açılan çekmece |
| Hero | Three.js 3D süzülen cihazlar sahnesi (2D canvas yedekli), sola dayalı başlık, WhatsApp ve "Çalışmalarımıza Bak" düğmeleri |
| 01 Neler Geliştiriyoruz | Sıkı fotoğraflı bento ızgarası (geniş ekranda 4 sütun, 2 sıra): solda 2x2 panel/raporlama kutusu, sağda web, e-ticaret, her ekrana uyum ve otomasyon. Başlık ve açıklama fotoğrafın üstünde koyu geçişte durur. Fotoğraf ekrana girince perde açılır gibi belirir, fareyle yakınlaşır; altta "Projenizi Konuşalım" |
| 02 Referanslar | Geniş ekranda yatay vitrin: bölüm ekrana sabitlenir, aşağı kaydırdıkça büyük site kartları sola akar ve her kartın içinde sitenin tam sayfa görüntüsü baştan sona kayar; altta ilerleme çizgisi. Telefonda, kısa ekranda ve hareket azaltma tercihinde kart ızgarası (fareyle üzerine gelince sayfa kayar, hafif parallaks) |
| 03 Sosyal Medya | Yönettiğimiz Instagram hesapları; logolu kartvizit kartları (geniş ekranda dörtlü sıra), fareyle hafif 3D eğilme |
| 04 Çözümlerimiz | 8 hizmet (yazılım + sosyal medya): solda liste, sağda etkin hizmetin fotoğrafı. Bölüm ekrandayken hizmetler sırayla değişir (etkin satır açılır, altındaki çizgi sıradaki geçişe kalan süreyi gösterir); fareyle bir satıra gelince o hizmet açılır ve döngü durur. Dar ekranda fotoğraf listenin üstünde. Fotoğraflar `solutions` verisinde (`image`, `imageAlt`, `imagePosition`) |
| 05 Süreç | 4 adımlı fotoğraflı zaman çizgisi: sayfa kaydıkça çizgi dolar, adımlar sırayla yanar; çizgi bir adıma ulaşınca o adımın fotoğrafı perde açılır gibi belirir (dar ekranda dikey). Fotoğraflar `process` verisinde (`image`, `imageAlt`, `imagePosition`) |
| 06 Hakkımızda | Kısa tanıtım ve kurucu satırları (fotoğraf, LinkedIn, GitHub) |
| 07 İletişim | WhatsApp, e-posta ve Instagram için üç eşit kart: kanalın kendi renginde simge, adres, altta tam genişlik düğme. E-posta adresinin yanında kopyala düğmesi (kopyalanınca onay işareti) |
| Footer | Bir ton açık zeminde marka, menü, iletişim ve telif satırı |

## Önrender ve SEO

`npm run build` önce Vite derlemesini yapar, ardından `scripts/prerender.mjs` sayfayı `src/entry-server.jsx` ile sunucu tarafında bir kez render edip `dist/index.html` içindeki boş köke yazar. Arama motorları ve paylaşım botları içeriği JavaScript çalıştırmadan görür; tarayıcıda `src/main.jsx` bu HTML'e bağlanır (`hydrateRoot`). `npm run dev` sırasında kök boş gelir ve normal çizim yapılır.

Bu yüzden bileşenler render sırasında `window`/`document` kullanmamalı; tarayıcıya özel kod `useEffect` içinde kalmalı. Şirket bilgileri `index.html` içindeki JSON-LD bloğunda da durur.

## Hero 3D sahnesi

- `src/components/hero/HeroBackdrop.jsx`: sayfa 2D `HeroCanvas` ile açılır; tarayıcı boşa çıkınca `heroScene.js` (Three.js) ayrı parça olarak yüklenir ve 3D sahne üstüne yumuşakça geçer.
- `src/components/hero/heroScene.js`: havada süzülen cihazlar. Referans sitelerimizin ekran görüntüleri tarayıcı pencerelerinde, yanlarında örnek bir yönetim paneli ve Instagram profili açık bir telefon var. Metal çerçeveler ve parlak camlar stüdyo ışığını yansıtır. Cihazlar açılışta sırayla gelir, fareyle eğilir, sayfa kaydıkça yukarı kayar. Pencerelerde hangi referansların görüneceği `WINDOW_SITES`, cihazların yerleri `SLOTS`, ekran genişliğine göre yerleşim `resize()` içinde. Panel ve telefon ekranları canvas ile çizilir (`drawDashboard`, `drawPhone`).
- Akıcılık için son işlem (bloom, alan derinliği) ve ışık kıran cam kullanılmaz; sahne tek geçişte çizilir. Kare süresi uzarsa çözünürlük kendiliğinden düşer (ekranın kendi yoğunluğundan en fazla 1'e kadar). Ekran dokularında negatif mipmap sapması (`MIP_BIAS`) ve en yüksek anizotropik süzme kullanılır; küçük görünen pencerelerdeki yazılar böylece net kalır.
- Tuval opak çizilir; zemin rengi `--color-ink`, alt kenar maskeyle sayfaya karışır. Cihaz ekranlarının içi grafittir, sahnenin ortasında çok hafif morumsu bir ışıma vardır.
- Geniş ekranda cihaz grubu başlığın (`h1`) sağ kenarının sağında başlar, yer darsa küçülür; dar ekranda Hero'nun alt dolgusunda, düğmelerin altına yerleşir. Cihazlar yazıyla çakışmamalıdır.
- Hareket azaltma tercihi, veri tasarrufu modu, 2 çekirdekli cihazlar ve WebGL olmayan tarayıcılarda 2D sürüm kalır. Bölüm ekrandan çıkınca ya da sekme gizlenince animasyon durur.
- **Windows'ta "Animasyon efektleri" kapalıysa** tarayıcı hareket azaltma bildirir ve 3D görünmez. Test için adrese `?3d=1` ekleyin (ör. `http://localhost:4173/?3d=1`).

## Tasarım sistemi

Nötr siyah tema: siyah zemin (mor tonsuz), beyaz başlıklar ve ana düğmeler, mor yalnızca vurgu (vurgulu kelime, ikon, bağlantı, etkin durum). Griler nötrdür. Tokenlar `src/index.css` içindeki `@theme` bloğunda; tema yalnızca bu değerlerle değişir, bileşenlerde ayrı renk yazılmaz:

| Token | Değer | Kullanım |
| --- | --- | --- |
| `ink` | `#0a0a0b` | Sayfa zemini |
| `ink-soft` | `#111113` | Kartlar, footer |
| `surface` / `surface-2` | `#18181b` / `#1f1f23` | Pencereler, ikincil düğmeler, satır hover |
| `heading` / `body` / `muted` / `dim` | `#fafafa` / `#e4e4e7` / `#a1a1aa` / `#8b8b94` | Metin hiyerarşisi |
| `accent` / `accent-light` | `#7c3aed` / `#a78bfa` | Mor vurgu; `accent-light` küçük metin ve bağlantılar içindir (siyahta okunurluk için bir ton açık) |
| `line` / `line-strong` | `rgba(255,255,255,.10)` / `.18` | Kenarlık ve ayraçlar |

**Kurallar:**

- **Yazı tipleri: Host Grotesk (başlıklar) ve Geist (gövde).** İkisi de Google Fonts'tan gelir (`index.html`), Türkçe karakterleri destekler. Hiyerarşi ağırlık (400–800) ve boyutla kurulur; ayrı bir etiket fontu yoktur.
- **Bölüm başlığı:** sıra numarası + ince çizgi + etiket üst satırda, başlık sola dayalı, açıklama geniş ekranda sağ sütunda. Ortalanmış rozet kalıbı kullanılmaz.
- **Yüzeyler:** cam/bevel parlaması, kutu gölgesi ve atmosferik ışık lekesi yok (istisna: aşağıdaki vitrin efektleri). Ayrım kenarlık, düz zemin tonu ve boşlukla kurulur. Tek gölge tokenı (`shadow-overlay`) yalnızca pencere ve çekmecede kullanılır.
- **Köşeler:** kart ve düğme 8px (`rounded-lg`), etiket 4px (`rounded`), pencere 12px (`rounded-xl`). Hap biçim kullanılmaz.
- **Bölüm ayrımı:** dönüşümlü açık/koyu şerit yok; bölümler üstlerindeki tek saç teli çizgiyle ayrılır. Izgara ayraçları hücre kenarlığıyla çizilir (ebeveyn zemini + `gap-px` yöntemi giriş animasyonuyla çakışır).
- **Arka plan:** yukarıdan aşağı sönümlenen ince nokta ızgarası.
- **Ana düğme** beyazdır, üzerine gelince mora döner; ikincil düğme koyu gridir.
- **Vitrin efektleri:** bölüm başlıkları ve hero başlığı kelime kelime belirir (`components/ui/WordReveal.jsx`); bento fotoğrafları perde açılır gibi gelir; fareyi izleyen ışık (`.spotlight` sınıfı, `index.css` sonu; konum `src/hooks/useSpotlight.js` ile tek dinleyiciden yazılır, yalnızca fareli cihazlarda); referans vitrini; süreç zaman çizgisi (`--progress`). Hepsi hareket azaltma tercihinde durur ya da sade hâline döner.
- **Not:** Windows'ta "Animasyon efektleri" kapalıysa tarayıcı hareket azaltma bildirir; bu efektlerin hiçbiri oynamaz (vitrin yerine ızgara görünür). Denemek için Ayarlar → Erişilebilirlik → Görsel efektler → Animasyon efektleri açılmalı.

## Klasör yapısı

```
src/
├── data/site.js            # Tüm içerik: şirket, iletişim, sistemler, referanslar, çözümler, süreç, ekip
├── context/UIContext.jsx   # Açık pencere ve bildirim (toast) durumu
├── hooks/                  # useInView, useActiveSection, useScrolled, useFocusTrap, useTilt, useSpotlight
├── components/
│   ├── layout/             # Navbar, MobileDrawer, Footer
│   ├── ui/                 # Button, Badge, Chip, Modal, Toast, Section, SectionHeader, Icon, Logo, Reveal, WordReveal
│   ├── cards/              # FounderCard, ContactCard
│   ├── modals/             # ContactModal
│   └── hero/               # HeroBackdrop (2D/3D geçişi), HeroCanvas (2D), heroScene.js (Three.js)
├── sections/               # Hero, Systems, References, SocialMedia, Solutions, Packages, Process, About, Contact
├── utils/initials.js       # Logo yoksa gösterilen baş harf monogramı
├── entry-server.jsx        # Önrender girişi (scripts/prerender.mjs kullanır)
├── App.jsx
└── index.css               # Tailwind + tasarım tokenları
```

## İçerik güncelleme

Metinlerin tamamı `src/data/site.js` içindedir; bileşenlere dokunmadan düzenlenebilir.

- **Yeni referans:** `references` dizisine `{ id, name, category, location?, domain, url, image?, preview? }` ekleyin; ızgara kendiliğinden büyür. `domain` punycode adresin okunur hâlidir. `image` sitenin ana sayfa görüntüsüdür (3D sahnede de kullanılır): `public/images/referanslar/` içine 1200×750 JPEG (≈100 KB). `preview` tam sayfa görüntüsüdür (kartta kayan önizleme): `public/images/referanslar/tam/` içine 800 px genişlikte, 800×2625 JPEG (≈150–250 KB). Tek seferde tam sayfa ekran görüntüsü almayın: kaydırınca beliren bölümler boş çıkar. Sayfayı 1280×800 pencerede ekran ekran kaydırıp her ekranın görüntüsünü alın ve üst üste birleştirin (üst menü ve yüzen düğmeler ilk ekrandan sonra gizlenmeli). `preview` yoksa kartta `image` durur.
- **Yeni sosyal medya hesabı:** `socialAccounts` dizisine `{ id, name, category, platform, handle, url, logo? }` ekleyin. `logo` markanın logosu ya da profil fotoğrafıdır: `public/images/sosyal/` içine kare (en az 128×128) PNG/JPG koyup yolunu yazın (örn. `/images/sosyal/abn-marble.jpg`; mevcutlar Instagram profil fotoğraflarıdır, 150×150). Logo yoksa kartta marka adının baş harfleri görünür.
- **Yeni bento kutusu:** `systems` dizisine `{ id, name, description, image, imageAlt, imagePosition?, size? }` ekleyin. Fotoğrafı `public/images/sistemler/` içine koyun (geniş kutular 1400 px, diğerleri 1000 px genişlikte, ≈60–150 KB JPEG). `imagePosition` kırpmada odak noktasıdır (CSS `object-position`, ör. `'50% 40%'`). `size`: `large` (2×2), `wide` (2 sütun) ya da boş (1×1).
- **Fotoğraf kaynağı:** `public/images/sistemler/` içindekiler Unsplash'tandır (Unsplash lisansı: ücretsiz, ticari kullanım serbest, kaynak gösterme zorunlu değil). Unsplash kimlikleri: panel `su1oR1QRQnY`, web-sitesi `Cm8YFLxaGww`, e-ticaret `3Bc6YzwGbX0`, her-ekrana-uyum `J6L2GSuOi34`, otomasyon `k0y7QTjMb3k`. `public/images/surec/` (süreç adımları) de Unsplash'tandır: dinliyoruz `KdeqA3aTnBY`, planliyoruz `sv8oOQaUb-o`, gelistiriyoruz `6sAl6aQ4OWI`, yayina-aliyoruz `PnRWjyH8NPU`. `public/images/cozumler/` (Çözümlerimiz) de Unsplash'tandır: web-uygulamalari `4PDPLw1flgE`, mobil-uygulamalar `NmxIMkISQyE`, kurumsal-web `yapBRdPWxik`, isletme-otomasyonu `P6NY5x3ivYg`, sunucu `XOsGY1izecw`, arayuz-tasarimi `TdJgQ3iRM3Y`, sosyal-medya `ZMlcuVf2URA`, icerik-uretimi `uDa-FHwFh-M`.
- **Ekip fotoğrafı:** Görseli `public/images/ekip/` klasörüne koyup ilgili kişinin `photo` alanına yolunu yazın (örn. `/images/ekip/arda-eren-guler.jpg`). Fotoğraf yoksa baş harfler gösterilir.
- **İletişim:** `company.email`, `company.instagram` ve `company.whatsapp` alanları; iletişim bölümü, pencere ve footer `contactChannels` listesini kullanır. WhatsApp bağlantısı wa.me biçiminde ülke kodlu ve boşluksuz yazılır. **Numara sitede yazı olarak gösterilmez**, yalnızca bağlantının içinde durur; satırda numara yerine çağrı metni (`value`) görünür, footer ise `shortLabel` alanını kullanır.
- **İkonlar:** `src/components/ui/Icon.jsx` içindeki `PATHS` nesnesine yeni ikon eklenebilir.
