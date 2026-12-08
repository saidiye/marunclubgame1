import { WeeklyEvent } from '../types/game';

/**
 * Weekly campus news headlines.
 * NOTE: Under the anti-skip economy, passive week transitions grant 0 score, 0 reputation,
 * and 0 free budget — these headlines provide Marmara campus atmosphere & exam calendar cues.
 */
export const OPENING_EVENT: WeeklyEvent = {
  id: 'evt_opening',
  title: 'Yeni Akademik Yıl Başladı!',
  newsText:
    'Göztepe Kampüsü’nde kulüp odasının kapısını açtın. Aktif görev, etkinlik ve toplantılarla 30 haftalık maraton başlıyor!',
  deltas: { score: 0, budget: 0, reputation: 0 },
  tag: 'opening',
};

export const NORMAL_WEEKLY_EVENTS: WeeklyEvent[] = [
  {
    id: 'evt_stand_interest',
    title: 'Yeni Hafta Başladı: Göztepe’de Hareketlilik',
    newsText:
      'Kantin önünde öğrenciler yeni etkinlik takvimini soruyor. Bu hafta görev ve etkinliklerle adını duyur!',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'normal',
  },
  {
    id: 'evt_tea_bill',
    title: 'Çay Ocağı Yeni Haftaya Hazır',
    newsText:
      'Haftalık oda işletme ve çay gideri kasadan düşüldü. Yeni evraklar sekreterlik masasında bekliyor!',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'normal',
  },
  {
    id: 'evt_campus_cat',
    title: 'Kampüs Kedisi Odayı Ziyaret Etti',
    newsText:
      'Sarman kedi masanın üstünde mırlıyor; ama puan toplamak için yine de sekreterlik ve etkinlik şart!',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'normal',
  },
  {
    id: 'evt_poster_print',
    title: 'Pano Güncelleme Zamanı',
    newsText:
      'Fakülte panolarında yeni haftanın boşlukları açıldı. Etkinlik ve duyuru fırsatlarını kaçırma!',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'normal',
  },
  {
    id: 'evt_alumni_visit',
    title: 'Eski Mezunlar Selam Gönderdi',
    newsText:
      'Mezun fizikçiler WhatsApp grubundan başarılar diledi; yeni haftanın toplantı gündemi hazır.',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'normal',
  },
  {
    id: 'evt_projector_check',
    title: 'Amfi Takvimi Güncellendi',
    newsText:
      'SKS yeni hafta salon programını açtı. Bütçeni planla, doğru haftada büyük seminer düzenle!',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'normal',
  },
  {
    id: 'evt_whatsapp_poll',
    title: 'Kulüp Grubunda Yeni Hafta Heyecanı',
    newsText:
      'Üyeler “Bu hafta ne yapıyoruz başkan?” diye soruyor. Sekreterlik ve ortak kulüp tekliflerine göz at!',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'normal',
  },
  {
    id: 'evt_sks_desk',
    title: 'SKS Evrak Masası Açıldı',
    newsText:
      'Acil mühürlü görevler bu hafta içinde tamamlanmazsa kulüp itibarı zarar görebilir!',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'normal',
  },
  {
    id: 'evt_rainy_goztepe',
    title: 'Yağmurlu Göztepe Sabahı',
    newsText:
      'Dışarıda sağanak var ama kulüp odasında semaver sıcak. Enerjin tam, haftayı verimli kullan!',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'normal',
  },
  {
    id: 'evt_lab_corridor',
    title: 'Fizik Koridorunda Deney Kokusu',
    newsText:
      'Laboratuvar dersleri yoğunlaştı; diğer kulüplerden ortak etkinlik teklifleri gelmeye devam ediyor.',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'normal',
  },
  {
    id: 'evt_spring_breeze',
    title: 'Kampüs Bahçesinde Güneşli Hafta',
    newsText:
      'Öğrenciler çimlerde toplanıyor — sosyal etkinlik düzenlemek ve itibar kazanmak için harika bir hafta!',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'normal',
  },
  {
    id: 'evt_archive_order',
    title: 'Yönetim Kurulu Gündemi Hazır',
    newsText:
      'Kurul masasında kritik bir karar seni bekliyor. Riskli hamleler büyük kazanç kadar sert kayıp da getirebilir!',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'normal',
  },
];

export const MIDTERM_EVENTS: WeeklyEvent[] = [
  {
    id: 'evt_midterm_fall',
    title: 'Güz Vize Haftası Başladı!',
    newsText:
      'Kampüste herkes sınav modunda! Bu hafta büyük etkinliklerin katılım riski yüksek, bütçeni dikkatli yönet.',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'midterm',
  },
  {
    id: 'evt_midterm_spring',
    title: 'Bahar Vize Haftası Başladı!',
    newsText:
      'Kütüphane tıklım tıklım! Büyük seminerler bu hafta riskli olabilir; acil sekreterlik işlerini aksatma.',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'midterm',
  },
];

export const FINAL_EVENTS: WeeklyEvent[] = [
  {
    id: 'evt_final_fall',
    title: 'Güz Finalleri & Dönem Kapanışı',
    newsText:
      'Güz döneminin son haftası! Sınav yoğunluğunda bütçe ve itibarını koruyarak Bahar dönemine hazırlan.',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'final',
  },
  {
    id: 'evt_final_spring',
    title: 'Bahar Finalleri & Büyük Kapanış!',
    newsText:
      '30 haftalık Marmara akademik yılı tamamlandı! Tüm yıl boyunca gösterdiğin aktif performansın karnesi hazır.',
    deltas: { score: 0, budget: 0, reputation: 0 },
    tag: 'final',
  },
];
