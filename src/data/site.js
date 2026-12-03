/**
 * CorvenTech — site içerik modeli
 * Tüm metinler, sistemler, çözümler ve ekip bilgileri burada tutulur; bileşenler yalnızca bu veriyi render eder.
 * `icon` alanları components/ui/Icon.jsx içindeki ikon adlarından biri olmalıdır.
 */

export const company = {
  name: 'CorvenTech',
  // Kanonik adres. Değişirse index.html (canonical, og:url, og:image) ve
  // public/robots.txt, public/sitemap.xml, public/.htaccess içindeki adresler de güncellenmeli.
  url: 'https://www.corventech.tr',
  brandSub: 'Yazılım & Girişim',
  motto: 'Fikirden koda, koddan ürüne.',
  description:
    'İki kişilik yazılım ekibi. İşletmelere web sitesi, yönetim paneli ve sosyal medya yönetimi hizmeti veriyoruz.',
  email: 'corventech1@gmail.com',
  instagram: { handle: '@corventech.tr', url: 'https://www.instagram.com/corventech.tr/' },
  // Numara sitede yazı olarak gösterilmez, yalnızca bu bağlantının içinde durur.
  // wa.me numarayı ülke koduyla ve boşluksuz ister.
  whatsapp: {
    url: 'https://wa.me/905368861807?text=Merhaba%2C%20CorvenTech%20hakk%C4%B1nda%20bilgi%20almak%20istiyorum.',
  },
};

/** İletişim kanalları: iletişim bölümü, iletişim penceresi ve footer bu listeyi kullanır. */
export const contactChannels = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    // Numara yerine çağrı metni yazılır; numara yalnızca bağlantının içindedir.
    value: 'Mesaj gönderin, aynı gün dönelim',
    shortLabel: 'WhatsApp',
    url: company.whatsapp.url,
    icon: 'message-circle',
    action: "WhatsApp'tan Yaz",
    external: true,
  },
  {
    id: 'email',
    label: 'E-posta',
    value: company.email,
    url: `mailto:${company.email}`,
    icon: 'mail',
    action: 'E-posta Gönder',
    copyable: true,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    value: company.instagram.handle,
    url: company.instagram.url,
    icon: 'instagram',
    action: "Instagram'a Git",
    external: true,
  },
];

// Sekiz bağlantı dar masaüstünde taşmasın diye etiketler kısa tutulur.
export const navLinks = [
  { label: 'Sistemler', href: '#sistemler' },
  { label: 'Referanslar', href: '#referanslar' },
  { label: 'Sosyal Medya', href: '#sosyal-medya' },
  { label: 'Çözümler', href: '#cozumlerimiz' },
  { label: 'Paketler', href: '#paketler' },
  { label: 'Süreç', href: '#surec' },
  { label: 'Hakkımızda', href: '#hakkimizda' },
  { label: 'İletişim', href: '#iletisim' },
];

export const hero = {
  title: {
    lead: 'İşletmenizin web sitesi, paneli ve sosyal medyası',
    highlight: 'tek ekipten',
  },
  description:
    'Kurumsal web sitesi, işletme paneli ve sosyal medya yönetimi. Tasarımdan yayına, yayından bakıma kadar işletmenizin dijital işlerini baştan sona üstleniyoruz.',
  // Birincil düğme ziyaretçiyi doğrudan konuşmaya taşır; ikincisi yapılan işlere götürür.
  primaryCta: { label: "WhatsApp'tan Yaz", href: company.whatsapp.url, external: true },
  secondaryCta: { label: 'Çalışmalarımıza Bak', href: '#referanslar' },
};

export const sections = {
  systems: {
    icon: 'layout',
    tag: 'Neler Geliştiriyoruz',
    title: 'İşletmenize özel paneller ve sistemler',
    description:
      'Panelden web sitesine, e-ticaretten otomasyona: işinizin akışına göre kurduğumuz sistemler. Hepsi tek ekipten.',
  },
  socialMedia: {
    icon: 'instagram',
    tag: 'Sosyal Medya',
    title: 'Yönettiğimiz hesaplar',
    description:
      'İçeriğini planlayıp paylaştığımız Instagram hesapları. Kartın üzerine tıklayarak hesabın kendisine ulaşabilirsiniz.',
  },
  solutions: {
    icon: 'code',
    tag: 'Çözümlerimiz',
    title: 'Neler yapıyoruz?',
    description:
      'İhtiyacınızı dinliyor, işinize uygun yazılım ve sosyal medya çözümlerini kuruyoruz.',
  },
  references: {
    icon: 'globe',
    tag: 'Referanslar',
    title: 'Müşterilerimiz için yaptığımız siteler',
    description:
      'Teslim ettiğimiz ve yayında olan web siteleri. Fareyle kartın üzerine gelince sayfanın tamamı kayar; tıklayınca sitenin kendisi açılır.',
    descriptionPinned:
      'Teslim ettiğimiz ve yayında olan web siteleri. Aşağı kaydırdıkça siteler yan yana akar; tıklayınca sitenin kendisi açılır.',
  },
  packages: {
    icon: 'briefcase',
    tag: 'Paketler',
    title: 'Nasıl çalışmak istersiniz?',
    description:
      'Web sitesi, sosyal medya yönetimi ya da ikisi bir arada. Aşağıdakiler en sık tercih edilen çalışma biçimleri; içerik işinize göre değişebilir.',
    // Fiyat sitede yayınlanmaz; paket içeriği işe göre değiştiği için rakam iletişimde paylaşılır.
    note: 'Paket içerikleri her işte değiştiği için fiyatı sitede yayınlamıyoruz. Ne yapmak istediğinizi yazın, size özel paketi ve fiyatı birlikte belirleyelim.',
  },
  process: {
    icon: 'git-branch',
    tag: 'Süreç',
    title: 'Nasıl çalışıyoruz?',
    description: 'Her projede aynı dört adımı izliyoruz. Böylece her aşamada neler olduğunu bilirsiniz.',
  },
  about: {
    icon: 'users',
    tag: 'Ekibimiz',
    title: 'Hakkımızda',
    description:
      'CorvenTech, iki kişilik bir yazılım ekibi. İşletmelerin web sitesini, panelini ve sosyal medyasını kuruyor, yayına aldıktan sonra da yanlarında kalıyoruz.',
  },
  contact: {
    icon: 'mail',
    tag: 'İletişim',
    title: 'Bize ulaşın',
    description:
      'En hızlısı WhatsApp: yazın, aynı gün dönelim. Dilerseniz e-posta ya da Instagram üzerinden de ulaşabilirsiniz.',
    modalTitle: 'Bizimle İletişime Geçin',
    modalDescription: 'Size uygun kanaldan yazın, en kısa sürede dönüş yapalım.',
  },
};

/**
 * "Neler geliştiriyoruz" bölümündeki bento ızgarası. Her kutunun üstündeki hareketli görsel
 * `visual` alanından seçilir (src/components/bento/BentoVisuals.jsx); görseller soyuttur, özel veri içermez.
 * `size`: 'large' (2×2), 'wide' (2×1) ya da boş (1×1). Yerleşim geniş ekranda üç sütundur.
 */
export const systems = [
  {
    id: 'paneller',
    name: 'Yönetim Panelleri ve Raporlama',
    description:
      'İşinizi tek ekrandan yönetin: kayıtlar, ekip, yetkiler ve kendiliğinden hazırlanan raporlar. Hazır programlara sığmayan işler için, akışınıza göre kuruyoruz.',
    image: '/images/sistemler/panel.jpg',
    imageAlt: 'Dizüstü bilgisayar ekranında grafiklerle dolu bir analiz paneli',
    imagePosition: '50% 40%',
    size: 'large',
  },
  {
    id: 'web-siteleri',
    name: 'Kurumsal Web Siteleri',
    description: 'Markanızı anlatan, hızlı açılan ve arama motorlarında bulunan siteler.',
    image: '/images/sistemler/web-sitesi.jpg',
    imageAlt: 'Ahşap masada, ekranında bir web sitesi açık dizüstü bilgisayar ve saksı çiçeği',
    imagePosition: '50% 72%',
  },
  {
    id: 'e-ticaret',
    name: 'E-ticaret',
    description: 'Ürünlerinizi sergileyin, siparişleri ve ödemeleri tek yerden alın.',
    image: '/images/sistemler/e-ticaret.jpg',
    imageAlt: 'Telefonda bir alışveriş uygulamasında ürünlere göz atan eller',
    imagePosition: '50% 45%',
  },
  {
    id: 'her-ekrana-uyum',
    name: 'Her Ekrana Uyum',
    description: 'Telefonda, tablette ve bilgisayarda aynı rahatlıkla çalışan arayüzler.',
    image: '/images/sistemler/her-ekrana-uyum.jpg',
    imageAlt: 'Çalışma masasında dizüstü bilgisayar, telefon, kahve ve not defteri',
    imagePosition: '50% 60%',
  },
  {
    id: 'otomasyon',
    name: 'Otomasyon ve Entegrasyonlar',
    description:
      'WhatsApp, e-posta, ödeme ve muhasebe gibi araçları sisteminize bağlayıp tekrar eden işleri otomatiğe alıyoruz.',
    image: '/images/sistemler/otomasyon.jpg',
    imageAlt: 'Ekranda renkli kod satırları',
    imagePosition: '50% 40%',
    size: 'wide',
  },
];

export const solutions = [
  {
    icon: 'layout',
    title: 'Web Uygulamaları',
    description: 'Tarayıcıda çalışan, hızlı ve kullanışlı uygulamalar: yönetim panellerinden kullanıcı platformlarına kadar.',
  },
  {
    icon: 'smartphone',
    title: 'Mobil Uygulamalar',
    description: 'iOS ve Android için, web sürümüyle aynı verileri kullanan mobil uygulamalar.',
  },
  {
    icon: 'globe',
    title: 'Kurumsal Web Siteleri',
    description: 'Markanızı doğru anlatan, hızlı açılan ve her ekranda düzgün görünen web siteleri.',
  },
  {
    icon: 'briefcase',
    title: 'İşletme Otomasyonu',
    description: 'Stok, cari hesap, fatura ve kasa işlerini tek panelden takip edebileceğiniz yazılımlar.',
  },
  {
    icon: 'server',
    title: 'Sunucu ve Altyapı',
    description: 'Uygulamanızın arkasında sorunsuz çalışan sunucu, veritabanı ve bağlantı altyapısı.',
  },
  {
    icon: 'pen-tool',
    title: 'Arayüz Tasarımı',
    description: 'Kolay anlaşılan, göze hoş gelen ve herkesin rahatça kullanabileceği ekranlar.',
  },
  {
    icon: 'instagram',
    title: 'Sosyal Medya Yönetimi',
    description: 'Hesabınızın içeriğini planlıyor, gönderileri hazırlayıp paylaşıyor ve mesajları takip ediyoruz.',
  },
  {
    icon: 'edit',
    title: 'İçerik ve Görsel Üretimi',
    description: 'Gönderi görselleri, hikâye taslakları ve tanıtım metinleri; markanızın diline uygun şekilde.',
  },
];

/**
 * Müşteriler için yapılan web siteleri; liste uzadıkça ızgara
 * kendiliğinden satır ekler, bölümün boyu kontrolden çıkmaz.
 * Yeni referans için bu diziye bir nesne eklemek yeterli; başka dosyaya dokunulmaz.
 * `domain` alanı punycode adresin okunur hâlidir; bağlantı `url` üzerinden kurulur.
 * `image`: sitenin ana sayfa ekran görüntüsü (public/images/referanslar/, 1200x750 JPEG).
 */
export const references = [
  {
    id: 'alora-dreams-garden',
    name: 'Alora Dreams Garden',
    category: 'Kır Düğünü ve Davet Mekânı',
    location: 'İzmir',
    domain: 'aloradreamsgarden.com.tr',
    url: 'https://www.aloradreamsgarden.com.tr/',
    image: '/images/referanslar/alora-dreams-garden.jpg',
    preview: '/images/referanslar/tam/alora-dreams-garden.jpg',
  },
  {
    id: 'tugce-mimarlik',
    name: 'Tuğçe Mimarlık',
    category: 'Mimarlık ve Mühendislik Ofisi',
    location: 'İzmir',
    domain: 'tugcemimarlik.com.tr',
    url: 'https://www.tugcemimarlik.com.tr/',
    image: '/images/referanslar/tugce-mimarlik.jpg',
    preview: '/images/referanslar/tam/tugce-mimarlik.jpg',
  },
  {
    id: 'patika-pet-kuafor',
    name: 'Patika Pet Kuaför',
    category: 'Kedi ve Köpek Kuaförü',
    location: 'Balıkesir',
    domain: 'balıkesirpatikapetkuaför.com.tr',
    url: 'https://www.xn--balkesirpatikapetkuafr-fic11l.com.tr/',
    image: '/images/referanslar/patika-pet-kuafor.jpg',
    preview: '/images/referanslar/tam/patika-pet-kuafor.jpg',
  },
  {
    id: 'bircan-pet-kuafor',
    name: 'Bir-Can Pet Kuaför',
    category: 'Pet Kuaförü ve Köpek Eğitimi',
    domain: 'bircanpetkuaför.com.tr',
    url: 'https://www.xn--bircanpetkuafr-7pb.com.tr/',
    image: '/images/referanslar/bircan-pet-kuafor.jpg',
    preview: '/images/referanslar/tam/bircan-pet-kuafor.jpg',
  },
  {
    id: 'kirik-zeytin',
    name: 'Kırık Zeytin',
    category: 'Zeytinyağı Tesisi',
    location: 'İzmir',
    domain: 'kirikzeytin.net',
    url: 'https://www.kirikzeytin.net/',
    image: '/images/referanslar/kirik-zeytin.jpg',
    preview: '/images/referanslar/tam/kirik-zeytin.jpg',
  },
  {
    id: 'atilgan-rent-a-car',
    name: 'Atılgan Rent a Car',
    category: 'Araç Kiralama',
    location: 'Tokat',
    domain: 'atlarackiralama.com',
    url: 'https://atlarackiralama.com/',
    image: '/images/referanslar/atilgan-rent-a-car.jpg',
    preview: '/images/referanslar/tam/atilgan-rent-a-car.jpg',
  },
];

/**
 * Yönettiğimiz sosyal medya hesapları. Yeni hesap için bu diziye bir nesne eklemek yeterli;
 * `handle` @ işaretiyle yazılır, `url` hesabın profil adresidir. `logo` (isteğe bağlı) kare logo görselidir,
 * ör. `/images/sosyal/abn-marble.jpg`; yoksa kartta marka adının baş harfleri görünür.
 */
export const socialAccounts = [
  {
    id: 'nebulamimarlik',
    name: 'Nebula Mimarlık',
    category: 'Mimarlık',
    platform: 'Instagram',
    handle: '@nebulamimarlik',
    url: 'https://www.instagram.com/nebulamimarlik/',
    logo: '/images/sosyal/nebula-mimarlik.jpg',
  },
  {
    id: 'novainsaatyapi',
    name: 'Nova İnşaat Yapı',
    category: 'İnşaat',
    platform: 'Instagram',
    handle: '@novainsaatyapi',
    url: 'https://www.instagram.com/novainsaatyapi/',
    logo: '/images/sosyal/nova-insaat-yapi.jpg',
  },
  {
    id: 'abn_marble',
    name: 'ABN Marble',
    category: 'Mermer ve Doğal Taş',
    platform: 'Instagram',
    handle: '@abn_marble',
    url: 'https://www.instagram.com/abn_marble/',
    logo: '/images/sosyal/abn-marble.jpg',
  },
  {
    id: 'bello_insaat',
    name: 'Bello İnşaat',
    category: 'İnşaat',
    platform: 'Instagram',
    handle: '@bello_insaat',
    url: 'https://www.instagram.com/bello_insaat/',
    logo: '/images/sosyal/bello-insaat.jpg',
  },
];

/**
 * Hizmet paketleri. Şirket kuruluşu tamamlanana kadar sitede fiyat yayınlanmaz;
 * paketler yalnızca kapsamı anlatır, rakam iletişim üzerinden paylaşılır.
 */
export const packages = [
  {
    id: 'web',
    icon: 'layout',
    name: 'Web Paketi',
    tagline: 'Çok sayfalı kurumsal web sitesi',
    items: [
      'Çok sayfalı, mobil uyumlu kurumsal site',
      'Alan adı, hosting ve kurumsal e-posta kurulumu',
      'Arama motorları için temel düzenlemeler',
      'İçerik paneli: yazıyı ve görseli kendiniz değiştirirsiniz',
      'Google İşletme Profili bağlantısı',
    ],
    footnote: 'Kurulum tek seferlik; site yayına girdikten sonra aylık bakım ve güncellemeyle devam eder.',
  },
  {
    id: 'sosyal-medya',
    icon: 'instagram',
    name: 'Sosyal Medya Paketi',
    tagline: 'Hesabınızı biz yönetelim',
    items: [
      'Ayda 5 gönderi tasarımı ve paylaşımı',
      'Ayda 5 fotoğraf / görsel üretimi',
      'İki günde bir 4 hikâye taslağı',
      'İçerik takvimi ve paylaşım saatleri',
      'Profil düzeni: biyografi, öne çıkanlar, kategori',
      'Aylık erişim ve etkileşim raporu',
    ],
    footnote: 'Aylık çalışır. Gönderi ve hikâye sayısı işinize göre artırılabilir.',
  },
  {
    id: 'web-sosyal-medya',
    icon: 'layers',
    name: 'Web + Sosyal Medya',
    tagline: 'İkisi bir arada, tek elden',
    featured: true,
    items: [
      'Web paketinin tamamı',
      'Sosyal medya paketinin tamamı',
      'Sitede ve sosyal medyada tek görsel dil',
      'Tek ekip, tek muhatap',
      'Önceliklendirilmiş destek',
    ],
    footnote: 'Siteyi yapan ekip sosyal medyayı da yürüttüğü için iki tarafın dili birbirini tutar.',
  },
];

export const process = [
  {
    icon: 'search',
    title: 'Dinliyoruz',
    description: 'Ne istediğinizi ve ürünü kimin kullanacağını birlikte konuşup netleştiriyoruz.',
  },
  {
    icon: 'pen-tool',
    title: 'Planlıyoruz',
    description: 'Kod yazmaya başlamadan önce ekranları ve sistemin nasıl çalışacağını birlikte belirliyoruz.',
  },
  {
    icon: 'code',
    title: 'Geliştiriyoruz',
    description: 'Projeyi adım adım geliştiriyor, her aşamayı test edip size gösteriyoruz.',
  },
  {
    icon: 'rocket',
    title: 'Yayına Alıyoruz',
    description: 'Projeyi yayına alıyor, sonrasında da güncelleme ve destekle yanınızda oluyoruz.',
  },
];

/**
 * Ekip. Fotoğraf eklemek için görseli public/images/ekip/ klasörüne koyup `photo` alanına yolunu yazın
 * (örn. '/images/ekip/arda-eren-guler.jpg'). Fotoğraf yoksa baş harfler gösterilir.
 */
export const founders = [
  {
    id: 'arda-eren-guler',
    name: 'Arda Eren Güler',
    role: 'Kurucu Ortak',
    photo: null,
    links: {
      linkedin: 'https://www.linkedin.com/in/ardaerenglr',
      github: 'https://github.com/ArdaErenGuler',
    },
  },
  {
    id: 'melih-gurevin',
    name: 'Melih Gürevin',
    role: 'Kurucu Ortak',
    photo: null,
    links: {
      linkedin: 'https://www.linkedin.com/in/melih-gurevin',
      github: 'https://github.com/gurevinmelih5-lang',
    },
  },
];
