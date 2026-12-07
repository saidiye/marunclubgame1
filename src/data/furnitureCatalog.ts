import { FurnitureItem } from '../types/game';

/**
 * Starter club room items placed on the 6x6 coordinate grid.
 * Floor starter items have editable: true so players can freely rearrange or store them in Stage 3!
 */
export const STARTER_FURNITURE: FurnitureItem[] = [
  {
    instanceId: 'starter_campus_window',
    id: 'campus_window',
    name: 'Marmara Kampüs Penceresi',
    placement: 'wall-left',
    coord: { col: 0, row: 2 },
    footprint: [],
    walkable: true,
    editable: false,
    quotes: [
      'Göztepe Kampüsü’nde yine martılar ve taze simit kokusu!',
      'Pencereden bakınca saat kulesi ve çimlerdeki kalabalık görünüyor.',
      'Dışarıda kampüs kedisi güneşleniyor, biz hâlâ deney raporu yazıyoruz.',
      'Bahçeden gelen çay bardağı sesleri motivasyon veriyor.',
    ],
  },
  {
    instanceId: 'starter_corkboard',
    id: 'corkboard',
    name: 'Mantar İlan Panosu',
    placement: 'wall-right',
    coord: { col: 3, row: 0 },
    footprint: [],
    walkable: true,
    editable: false,
    quotes: [
      'Panoda geçen seneden kalma halı saha ilanı hâlâ duruyor...',
      'Fizik Eğitim Kulübü seminer afişleri ve bir adet kayıp öğrenci kartı.',
      '“Toplantı 17:30’da, çaylar bizden!” yazısı dikkat çekiyor.',
      'Raptiyelerin yarısı kayıp ama pano hâlâ ayakta!',
    ],
  },
  {
    instanceId: 'starter_old_desk',
    id: 'old_desk',
    name: 'Eski Çalışma Masası',
    placement: 'floor',
    coord: { col: 1, row: 1 },
    footprint: [
      { col: 1, row: 1 },
      { col: 2, row: 1 },
    ],
    walkable: false,
    editable: true,
    quotes: [
      'Masa biraz sallanıyor ama Marmara’nın en iyi planları burada yapılır.',
      'Tüplü monitör hâlâ çalışıyor; Excel açılınca oda 2 derece ısınıyor.',
      'Alt çekmecede 2019’dan kalma 47 adet kulüp yaka kartı var.',
      'Masadaki yarım çay soğumuş, termodinamiğin 2. yasası iş başında!',
    ],
  },
  {
    instanceId: 'starter_wooden_chair',
    id: 'wooden_chair',
    name: 'Ahşap Sandalye',
    placement: 'floor',
    coord: { col: 1, row: 2 },
    footprint: [{ col: 1, row: 2 }],
    walkable: true,
    isSeat: true,
    editable: true,
    quotes: [
      'Bu sandalye gıcırdıyor, yeni bütçe şart!',
      'Üç bacağı sağlam, dördüncüsü katlanmış broşürle dengede.',
      'Efsane başkanların oturduğu tarihi koltuk… biraz sert ama idare eder.',
      'Oturunca çıkan “gıcır” sesi koridordan bile duyuluyor.',
    ],
  },
  {
    instanceId: 'starter_potted_plant',
    id: 'potted_plant',
    name: 'Köşe Saksı Bitkisi',
    placement: 'floor',
    coord: { col: 4, row: 1 },
    footprint: [{ col: 4, row: 1 }],
    walkable: false,
    editable: true,
    quotes: [
      'Bitkiyi sulamayı kimse unutmadı… değil mi?',
      'Kulübün en sessiz ama en sadık yönetim kurulu üyesi: Yeşilim.',
      'Pencereden gelen rüzgârla yaprakları hafifçe sallanıyor.',
      'Odaya azıcık oksijen, bolca estetik katıyor!',
    ],
  },
];
