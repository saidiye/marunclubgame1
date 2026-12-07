import { WeeklyEvent } from '../types/game';

export const OPENING_EVENT: WeeklyEvent = {
  id: 'evt_opening',
  title: 'Yeni Akademik Yıl Başladı!',
  newsText:
    'Göztepe Kampüsü’nde kulüp odasının kapısını açtın. Tozlar silindi, çay ocağı fişe takıldı — 30 haftalık maraton başlıyor!',
  deltas: { score: 0, budget: 0, reputation: 0 },
  tag: 'opening',
};

export const NORMAL_WEEKLY_EVENTS: WeeklyEvent[] = [
  {
    id: 'evt_stand_interest',
    title: 'Tanıtım Standına Büyük İlgi',
    newsText:
      'Kantin önünde açılan stantta 24 yeni öğrenci QR kod okutup WhatsApp grubuna katıldı!',
    deltas: { score: 25, budget: 80, reputation: 4 },
    tag: 'normal',
  },
  {
    id: 'evt_tea_bill',
    title: 'Çay & Bisküvi Faturası',
    newsText:
      'Gece geç saatlere kadar süren afiş hazırlığı sırasında 3 paket petibör ve 2 demlik çay tükendi.',
    deltas: { score: 10, budget: -65, reputation: 2 },
    tag: 'normal',
  },
  {
    id: 'evt_campus_cat',
    title: 'Kampüs Kedisi Odayı Ziyaret Etti',
    newsText:
      'Sarman kedi masanın üstünde uyuyakaldı. Çekilen hikâye Instagram’da rekor beğeni aldı!',
    deltas: { score: 20, budget: -20, reputation: 5 },
    tag: 'normal',
  },
  {
    id: 'evt_poster_print',
    title: 'Kırtasiye İndirimi Yakalandı',
    newsText:
      'Kampüs çıkışındaki fotokopici kulübe özel indirim yaptı. Afişler her panoda parlıyor!',
    deltas: { score: 18, budget: -40, reputation: 3 },
    tag: 'normal',
  },
  {
    id: 'evt_alumni_donation',
    title: 'Mezun Üyeden Sürpriz Destek',
    newsText:
      'Eski kulüp başkanlarından biri odaya uğrayıp hem anı anlattı hem de kasaya destek bıraktı.',
    deltas: { score: 30, budget: 220, reputation: 3 },
    tag: 'normal',
  },
  {
    id: 'evt_projector_bug',
    title: 'Projeksiyon Kablosu Krizi',
    newsText:
      'Seminerden 10 dakika önce HDMI kablosu bozuldu; başka kulüpten ödünç alıp durumu kurtardınız.',
    deltas: { score: 8, budget: -55, reputation: -2 },
    tag: 'normal',
  },
  {
    id: 'evt_whatsapp_meme',
    title: 'Kulüp Grubunda Efsane Anket',
    newsText:
      '“Etkinlikte simit mi poğaça mı olsun?” anketi 140 oy aldı; üyeler arasında sinerji tavan!',
    deltas: { score: 15, budget: 0, reputation: 3 },
    tag: 'normal',
  },
  {
    id: 'evt_sks_approval',
    title: 'SKS Dilekçesi Rekor Hızla Onaylandı',
    newsText:
      'Eksiksiz hazırlanan etkinlik dosyası tek seferde onay aldı. Sekreterya tebrik etti!',
    deltas: { score: 28, budget: 110, reputation: 4 },
    tag: 'normal',
  },
  {
    id: 'evt_chair_squeak',
    title: 'Gıcırdayan Sandalye Operasyonu',
    newsText:
      'Yönetim toplantısında sandalye yine gıcırdadı; vida sıkıldı, moraller yerine geldi.',
    deltas: { score: 12, budget: -25, reputation: 1 },
    tag: 'normal',
  },
  {
    id: 'evt_guest_speaker',
    title: 'Sektörden Konuk Söyleşisi',
    newsText:
      'Amfi tamamen doldu! Konuk konuşmacı kulübün enerjisini öve öve bitiremedi.',
    deltas: { score: 40, budget: -90, reputation: 6 },
    tag: 'normal',
  },
  {
    id: 'evt_rainy_goztepe',
    title: 'Yağmurlu Göztepe Günü',
    newsText:
      'Sağanak yağmur yüzünden bahçe buluşması iptal oldu, ama oda içinde sıcak bir sohbet döndü.',
    deltas: { score: 10, budget: -30, reputation: 1 },
    tag: 'normal',
  },
  {
    id: 'evt_sponsor_coffee',
    title: 'Yerel Kafeden Sponsorluk',
    newsText:
      'Kadıköy’deki bir kahveci etkinlik afişine logo koymak karşılığında kulübe bütçe desteği verdi!',
    deltas: { score: 25, budget: 260, reputation: 4 },
    tag: 'normal',
  },
  {
    id: 'evt_key_lost',
    title: 'Oda Anahtarı Kimde?',
    newsText:
      'Anahtarın yönetim grubunda kimde olduğu 45 dakika arandı; sonunda yedek anahtar çantadan çıktı.',
    deltas: { score: 5, budget: -35, reputation: -2 },
    tag: 'normal',
  },
  {
    id: 'evt_workshop_hit',
    title: 'Uygulamalı Atölye Çok Sevildi',
    newsText:
      'Hafta sonu düzenlenen atölyede katılımcılar kendi projelerini bitirip fotoğraf paylaştı.',
    deltas: { score: 35, budget: 60, reputation: 5 },
    tag: 'normal',
  },
  {
    id: 'evt_merch_stickers',
    title: 'Kulüp Sticker’ları Kapışıldı',
    newsText:
      'Laptop sticker’ları bastırıldı; kütüphanedeki neredeyse her bilgisayarda kulüp logosu var!',
    deltas: { score: 22, budget: 95, reputation: 4 },
    tag: 'normal',
  },
  {
    id: 'evt_wifi_drop',
    title: 'Canlı Yayın İnternet Kesintisi',
    newsText:
      'Online seminerin tam ortasında bağlantı koptu ama mobil internetle yayını geri bağladınız.',
    deltas: { score: 6, budget: -15, reputation: -1 },
    tag: 'normal',
  },
  {
    id: 'evt_spring_picnic',
    title: 'Çimlerde Kulüp Buluşması',
    newsText:
      'Güneşli havayı fırsat bilip çimlerde gitar eşliğinde dönem planı yaptınız.',
    deltas: { score: 24, budget: -45, reputation: 5 },
    tag: 'normal',
  },
  {
    id: 'evt_archive_cleanup',
    title: 'Oda Bahar Temizliği',
    newsText:
      'Üç yıllık eski koliler düzenlendi; odada yepyeni bir köşe açıldı ve eski broşürler geri dönüştürüldü.',
    deltas: { score: 16, budget: 35, reputation: 2 },
    tag: 'normal',
  },
  {
    id: 'evt_podcast_episode',
    title: 'İlk Kulüp Podcast Bölümü',
    newsText:
      'Oda masasında telefonla kaydedilen ilk kampüs podcast’i beklenenden çok dinlendi!',
    deltas: { score: 26, budget: 40, reputation: 4 },
    tag: 'normal',
  },
  {
    id: 'evt_deadline_rush',
    title: 'Son Dakika Afiş Revizesi',
    newsText:
      'Saat 23:55’te “yazı tipi azıcık büyüsün mü?” mesajı geldi ama afiş sabaha kusursuz yetişti.',
    deltas: { score: 14, budget: 0, reputation: 2 },
    tag: 'normal',
  },
];

export const MIDTERM_EVENTS: WeeklyEvent[] = [
  {
    id: 'evt_midterm_fall',
    title: 'Güz Vize Haftası Maratonu',
    newsText:
      'Kütüphanede yer kalmayınca kulüp odası ders çalışma üssüne döndü. Çay ve not paylaşımı itibar kazandırdı!',
    deltas: { score: 35, budget: -75, reputation: 6 },
    tag: 'midterm',
  },
  {
    id: 'evt_midterm_spring',
    title: 'Bahar Vize Haftası Dayanışması',
    newsText:
      'Üyeler odada sabahlayıp birlikte sınavlara çalıştı. “En destekleyici kulüp” unvanı konuşuluyor!',
    deltas: { score: 38, budget: -80, reputation: 6 },
    tag: 'midterm',
  },
];

export const FINAL_EVENTS: WeeklyEvent[] = [
  {
    id: 'evt_final_fall',
    title: 'Güz Finalleri & Dönem Kapanışı',
    newsText:
      'Zorlu Güz finallerine rağmen kulüp faaliyet raporu tam puan aldı. Kısa bir yarıyıl molası hak edildi!',
    deltas: { score: 50, budget: 150, reputation: 5 },
    tag: 'final',
  },
  {
    id: 'evt_final_spring',
    title: 'Bahar Finalleri & Büyük Kapanış!',
    newsText:
      '30 haftalık Marmara akademik yılı tamamlandı! Tüm kampüs kulübünün yıl boyunca yaptıklarını konuşuyor.',
    deltas: { score: 65, budget: 180, reputation: 7 },
    tag: 'final',
  },
];
