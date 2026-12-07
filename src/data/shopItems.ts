import { FurnitureId, ShopCategory, ShopItemDefinition, ShopItemId } from '../types/game';
import { STARTER_FURNITURE } from './furnitureCatalog';

export const SHOP_CATEGORY_LABELS: Record<ShopCategory, string> = {
  furniture: 'Mobilya',
  tech: 'Teknoloji',
  refreshments: 'İkram',
  accessories: 'Aksesuar',
};

/**
 * 18 rich, hand-crafted pixel-art shop items tailored for Marmara Üniversitesi Fizik Eğitim Kulübü.
 */
export const SHOP_ITEMS: ShopItemDefinition[] = [
  // --- MOBİLYA (4) ---
  {
    id: 'office_chair',
    name: 'Rahat Ofis Sandalyesi',
    category: 'furniture',
    price: 240,
    minScore: 0,
    scoreBonus: 18,
    reputationBonus: 2,
    description: 'Bel destekli, 360 derece dönebilen ergonomik başkan koltuğu.',
    walkable: true,
    isSeat: true,
    quotes: [
      'Artık gıcırdamadan açısal momentum testi yapabiliriz!',
      'Bu koltukta oturan başkanın enerjisi kolay bitmez.',
      'Tekerlekleri koridorda yarış yapmak için değil, unutma!',
    ],
  },
  {
    id: 'club_pouf',
    name: 'Renkli Kulüp Pufu',
    category: 'furniture',
    price: 210,
    minScore: 0,
    scoreBonus: 15,
    reputationBonus: 3,
    description: 'Ders aralarında çay kapıp sohbet etmek için yumuşacık puf.',
    walkable: false,
    quotes: [
      'Üzerine oturan bir daha kalkmak istemiyor, yerçekimi burada 2 kat!',
      'Vize haftasında nöbetçi uyku köşesi.',
      'Odaya anında sıcak bir kampüs havası kattı.',
    ],
  },
  {
    id: 'meeting_table',
    name: 'Geniş Toplantı Masası',
    category: 'furniture',
    price: 460,
    minScore: 170,
    scoreBonus: 36,
    reputationBonus: 4,
    description: 'Bütün yönetim kurulunun sığabildiği geniş meşe toplantı masası.',
    walkable: false,
    quotes: [
      'Artık herkesin defteri ve çay bardağı masaya sığıyor!',
      'Büyük etkinlik kararları ve gizli fizik deneyleri burada planlanır.',
      'Masada boş yer bulmak artık kütüphaneden kolay.',
    ],
  },
  {
    id: 'gaming_chair',
    name: 'RGB Oyuncu Koltuğu',
    category: 'furniture',
    price: 620,
    minScore: 240,
    scoreBonus: 48,
    reputationBonus: 5,
    description: 'Kenarları LED şeritli, maksimum FPS ve maksimum kulüp prestiji!',
    walkable: true,
    isSeat: true,
    quotes: [
      'RGB ışıklar fiziksel olarak iş verimini %200 artırır (kaynak: biz).',
      'Diğer kulüp başkanları gelip fotoğraf çektiriyor!',
      'Bu koltukla SKS dilekçesi ışık hızında yazılır.',
    ],
  },

  // --- TEKNOLOJİ (4) ---
  {
    id: 'grumpy_printer',
    name: 'Huysuz Kulüp Yazıcısı',
    category: 'tech',
    price: 320,
    minScore: 130,
    scoreBonus: 24,
    reputationBonus: 2,
    description: 'Sadece acil afiş basarken kâğıt sıkıştıran efsane lazer yazıcı.',
    walkable: false,
    quotes: [
      '“Cyan mürekkep azaldı” diyor ama biz sadece siyah-beyaz dilekçe basıyoruz!',
      'Yanına nazikçe vurunca çalışıyor, klasik mühendislik.',
      'Fotokopiciye harcanan parayı iki haftada çıkarır.',
    ],
  },
  {
    id: 'desktop_pc',
    name: 'Yeni Masaüstü Bilgisayar',
    category: 'tech',
    price: 520,
    minScore: 160,
    scoreBonus: 38,
    reputationBonus: 3,
    description: 'SSD’li, sessiz ve afiş tasarlarken donmayan modern kulüp bilgisayarı.',
    walkable: false,
    quotes: [
      'Açılması 4 dakika değil 6 saniye sürüyor, mucize!',
      'Simülasyonlar ve afiş tasarımları yağ gibi akıyor.',
      'Tüplü monitörden buna geçmek uzay çağına atlamak gibi.',
    ],
  },
  {
    id: 'smart_board',
    name: 'Projeksiyon & Akıllı Tahta',
    category: 'tech',
    price: 720,
    minScore: 270,
    scoreBonus: 56,
    reputationBonus: 6,
    description: 'Odada mini seminer ve canlı fizik simülasyonu için akıllı sunum panosu.',
    walkable: false,
    quotes: [
      'Dalga mekaniği grafikleri ekranda ışıl ışıl akıyor!',
      'Artık HDMI kablosu aramaya son, tek tıkla sunum hazır.',
      'Amfiye gerek kalmadan odada mini kolokyum bile yapılır.',
    ],
  },
  {
    id: 'dual_monitor',
    name: 'Çift Monitörlü Kurulum',
    category: 'tech',
    price: 840,
    minScore: 320,
    scoreBonus: 68,
    reputationBonus: 6,
    description: 'Solda etkinlik bütçesi, sağda kuantum notları — RGB destekli istasyon!',
    walkable: false,
    quotes: [
      'Bir ekranda Excel, diğer ekranda Fizik Eğitim Kulübü Instagramı!',
      'Odaya giren herkes “burası CERN mi?” diye soruyor.',
      'RGB ışıkları odanın enerjisini anında yükseltiyor.',
    ],
  },

  // --- İKRAM & YAŞAM (4) ---
  {
    id: 'water_dispenser',
    name: 'Su Sebili',
    category: 'refreshments',
    price: 280,
    minScore: 0,
    scoreBonus: 20,
    reputationBonus: 3,
    description: 'Soğuk-sıcak musluklu, baloncuklu damacanalı kulüp klasiği.',
    walkable: false,
    quotes: [
      'Gluk gluk! Damacanayı değiştirme sırası kimdeydi?',
      'Sıcak su musluğu vize haftası hazır çorba kurtarıcısıdır.',
      'Odaya giren her üyenin ilk uğradığı istasyon!',
    ],
  },
  {
    id: 'tea_samovar',
    name: 'Kulüp Çay Semaveri',
    category: 'refreshments',
    price: 350,
    minScore: 0,
    scoreBonus: 28,
    reputationBonus: 5,
    description: '40 bardaklık paslanmaz çelik semaver. Taze dem kokusu koridora yayılır!',
    walkable: false,
    quotes: [
      'Fizikçiler çayla çalışır!',
      'Buharı tütüyor; tavşan kanı dem olmadan toplantı başlamaz.',
      'Koridordan geçen hocalar bile kokuyu alıp uğruyor!',
    ],
  },
  {
    id: 'coffee_machine',
    name: 'Filtre Kahve Makinesi',
    category: 'refreshments',
    price: 420,
    minScore: 150,
    scoreBonus: 32,
    reputationBonus: 4,
    description: 'Sabah 08:30 laboratuvarı öncesi hayata döndüren sıcak filtre kahve.',
    walkable: false,
    quotes: [
      'Kafein + fizik formülleri = kusursuz etkinlik planı!',
      'Sıcak kahve buharı odayı Kadıköy üçüncü nesil kafesine çevirdi.',
      'Final haftasında bu makineye heykel dikilmesi gerekir.',
    ],
  },
  {
    id: 'mini_fridge',
    name: 'Mini Buzdolabı',
    category: 'refreshments',
    price: 560,
    minScore: 210,
    scoreBonus: 42,
    reputationBonus: 4,
    description: 'Etkinlik ikramları ve soğuk içecekler için sessiz kulüp dolabı.',
    walkable: false,
    quotes: [
      'Carnot çevrimi bu dolapta tıkır tıkır çalışıyor!',
      'İçinde soğuk gazoz ve sürpriz doğum günü pastası var.',
      'Üzerindeki kulüp magnetleri koleksiyon oldu.',
    ],
  },

  // --- FİZİK & KOMİK AKSESUARLAR (6) ---
  {
    id: 'corner_cactus',
    name: 'Köşe Kaktüsü',
    category: 'accessories',
    price: 140,
    minScore: 0,
    scoreBonus: 12,
    reputationBonus: 2,
    description: 'Sulamayı unutsan bile asla küsmeyen, çiçek açan sevimli kaktüs.',
    walkable: false,
    quotes: [
      'Ayda bir su yeter, tam öğrenci kulübü dostu bitki!',
      'Tepesinde minicik pembe bir çiçek açmış.',
      'Radyasyonu emer mi bilmeyiz ama moral verdiği kesin!',
    ],
  },
  {
    id: 'newton_cradle',
    name: 'Newton Beşiği',
    category: 'accessories',
    price: 190,
    minScore: 0,
    scoreBonus: 16,
    reputationBonus: 3,
    description: 'Çıt-çıt-çıt! Enerji ve momentumun korunumunu kanıtlayan hipnotik oyuncak.',
    walkable: false,
    quotes: [
      'Çıt… çıt… çıt… Momentum korunuyor, toplantıdaki odak dağılıyor!',
      'Newton görse Fizik Eğitim Kulübü’ne üye olurdu.',
      'Bir topu bırakınca diğeri zıplıyor — saf estetik!',
    ],
  },
  {
    id: 'schrodinger_box',
    name: 'Schrödinger’in Kedisi Kutusu',
    category: 'accessories',
    price: 310,
    minScore: 120,
    scoreBonus: 26,
    reputationBonus: 4,
    description: 'İçine bakmadan durumunu bilemeyeceğin gizemli kuantum karton kutusu.',
    walkable: false,
    quotes: [
      'Kedi hem canlı hem uykulu…',
      'Kutuyu açınca gözlemci etkisiyle mırlamaya başlıyor!',
      'Kampüsün sarman kedisi kutuyu süperpozisyon yatağı yaptı.',
    ],
  },
  {
    id: 'physics_chalkboard',
    name: 'Formüllü Kara Tahta',
    category: 'accessories',
    price: 380,
    minScore: 140,
    scoreBonus: 34,
    reputationBonus: 5,
    description: 'E=mc², Maxwell denklemleri ve hafta sonu piknik listesi bir arada!',
    walkable: false,
    quotes: [
      'Sol tarafta Schrödinger denklemi, sağda “çay 5₺” yazıyor.',
      'Tebeşir tozu olmadan Fizik Eğitim Kulübü düşünülemez!',
      'Birisi köşeye gizlice “F = m·a” imzası atmış.',
    ],
  },
  {
    id: 'einstein_bust',
    name: 'Einstein Büstü',
    category: 'accessories',
    price: 450,
    minScore: 190,
    scoreBonus: 40,
    reputationBonus: 5,
    description: 'Dağınık saçlı, ilham veren mermer Einstein büstü.',
    walkable: false,
    quotes: [
      '“Hayal gücü bilgiden önemlidir… ama afişi zamanında asın.”',
      'Sınavdan önce büstün başına dokunanlara şans getirdiğine inanılıyor.',
      'İzafiyet teorisi kadar havalı duruyor!',
    ],
  },
  {
    id: 'disco_ball',
    name: 'RGB LED & Disko Topu',
    category: 'accessories',
    price: 680,
    minScore: 290,
    scoreBonus: 60,
    reputationBonus: 7,
    description: 'Finaller bitince kulüp odasını kutlama alanına çeviren ışıklı disko standı!',
    walkable: false,
    quotes: [
      'Işık kırınımı hiç bu kadar eğlenceli olmamıştı!',
      'Final sonrası kutlama modunu açmaya hazır mısın?',
      'Prizma gibi bütün renk spektrumunu odaya saçıyor!',
    ],
  },
];

export function getShopItemById(id: FurnitureId): ShopItemDefinition | undefined {
  return SHOP_ITEMS.find((item) => item.id === id);
}

export function getItemDisplayMeta(id: FurnitureId): {
  name: string;
  quotes: string[];
  walkable: boolean;
  isSeat: boolean;
  footprintCols: number;
} {
  const shop = getShopItemById(id);
  if (shop) {
    return {
      name: shop.name,
      quotes: shop.quotes,
      walkable: Boolean(shop.walkable),
      isSeat: Boolean(shop.isSeat),
      footprintCols: 1,
    };
  }
  const starter = STARTER_FURNITURE.find((f) => f.id === id);
  if (starter) {
    return {
      name: starter.name,
      quotes: starter.quotes,
      walkable: starter.walkable,
      isSeat: Boolean(starter.isSeat),
      footprintCols: Math.max(1, starter.footprint.length),
    };
  }
  return {
    name: 'Kulüp Eşyası',
    quotes: ['Harika bir kulüp eşyası!'],
    walkable: false,
    isSeat: false,
    footprintCols: 1,
  };
}

export function isShopItemId(id: FurnitureId): id is ShopItemId {
  return SHOP_ITEMS.some((item) => item.id === id);
}
