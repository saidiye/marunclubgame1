import { SecretariatTaskDef } from '../types/game';

/**
 * 18 witty Marmara Üniversitesi - Fizik Eğitim Kulübü secretariat tasks.
 * Balanced cashflow: Active secretariat work reliably covers weekly club upkeep
 * and helps build savings for events and shop furniture.
 */
export const SECRETARIAT_TASKS: SecretariatTaskDef[] = [
  {
    id: 'sks_event_petition',
    title: 'SKS Etkinlik Dilekçesi Hazırla',
    description:
      'Önümüzdeki ayın konferans salonu rezervasyonu için 3 nüsha SKS dilekçesini hatasız doldur ve teslim et.',
    energyCost: 20,
    budgetCost: 0,
    urgent: true,
    missedRepPenalty: 6,
    rewards: { score: 15, reputation: 2, budget: 90 },
    completionNote: 'SKS evrak kayıt numarasını aldın, salon ödeneği kasaya yattı!',
  },
  {
    id: 'rectorate_poster_stamp',
    title: 'Rektörlükten Afiş Onay Mührü Al',
    description:
      'Göztepe Kampüsü panolarına asılacak 20 afişin arkasına ıslak onay mührü bastırmak için imza turuna çık.',
    energyCost: 22,
    budgetCost: 35,
    urgent: true,
    missedRepPenalty: 5,
    rewards: { score: 17, reputation: 2, budget: 85 },
    completionNote: 'Mühürler basıldı, kırtasiye fişi SKS tarafından karşılandı!',
  },
  {
    id: 'member_signature_sheets',
    title: 'Üye İmza Föylerini Düzenle',
    description:
      'Yeni kayıt olan 45 öğrencinin okunmayan el yazılarını çözüp resmi üye defterine işle.',
    energyCost: 16,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 11, reputation: 1, budget: 115 },
    completionNote: 'Yeni üye kayıtları tamamlandı, gönüllü rozet katkıları kasaya girdi!',
  },
  {
    id: 'find_club_room_key',
    title: 'Kayıp Kulüp Odası Anahtarını Bul',
    description:
      'Yedek anahtar en son kimin cebinde kaldı? Kantin, lab ve güvenlik arasında dedektiflik yap.',
    energyCost: 18,
    budgetCost: 0,
    urgent: true,
    missedRepPenalty: 5,
    rewards: { score: 13, reputation: 1, budget: 60 },
    completionNote: 'Anahtar çay ocağından çıktı; çilingir masrafından kurtulup ufak tasarruf ettin!',
  },
  {
    id: 'deanship_appointment',
    title: 'Dekanlık Randevusu Ayarla',
    description:
      'Atatürk Eğitim Fakültesi Dekanlığı’ndan dönem projesi sunumu için 15 dakikalık randevu kopar.',
    energyCost: 20,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 14, reputation: 2, budget: 155 },
    completionNote: 'Dekan hoca projeyi çok beğendi, kırtasiye ve etkinlik ödeneği onaylandı!',
  },
  {
    id: 'budget_receipt_filing',
    title: 'Bütçe Faturalarını Dosyala',
    description:
      'Karton bardak, tebeşir ve poster fişlerini tarih sırasına koyup SKS mali klasörüne yerleştir.',
    energyCost: 18,
    budgetCost: 0,
    urgent: true,
    missedRepPenalty: 5,
    rewards: { score: 12, budget: 185, reputation: 1 },
    completionNote: 'Faturalar onaylandı, SKS harcama iadesi eksiksiz kasaya yattı!',
  },
  {
    id: 'whatsapp_announcement',
    title: 'WhatsApp Duyuru Metni Yaz',
    description:
      'Üyelerin “Saat kaçtaydı?” diye 40 kez sormayacağı kadar net, esprili ve bol madde işaretli duyuru hazırla.',
    energyCost: 14,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 9, reputation: 1, budget: 65 },
    completionNote: 'Duyuru 3 dakikada 120 okunma aldı, birkaç üye kulüp kupası siparişi verdi!',
  },
  {
    id: 'lab_equipment_borrow',
    title: 'Fizik Labı Zimmet Formu Doldur',
    description:
      'Gösteri deneyinde kullanılacak prizma, lazer ve dinamometreler için bölüm deposundan izin çıkar.',
    energyCost: 18,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 14, reputation: 2, budget: 80 },
    completionNote: 'Lab sorumlusu malzemeleri ücretsiz zimmetledi — kiralama bütçesi cepte kaldı!',
  },
  {
    id: 'campus_poster_run',
    title: 'Kampüs Panolarına Afiş As',
    description:
      'Raptiye kutusunu kapıp Fen-Edebiyat, Eğitim ve Kütüphane girişindeki tüm panoları turla.',
    energyCost: 22,
    budgetCost: 40,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 16, reputation: 2, budget: 100 },
    completionNote: 'Afişler parlıyor! QR kodla kayıt olanlardan kulüp rozeti geliri geldi.',
  },
  {
    id: 'speaker_plaque_order',
    title: 'Konuşmacı Teşekkür Plaketi Bastır',
    description:
      'Kadıköy’deki matbaaya uğrayıp seminer hocasının ismini hatasız yazdırdığın şık bir plaket al.',
    energyCost: 20,
    budgetCost: 60,
    urgent: true,
    missedRepPenalty: 6,
    rewards: { score: 18, reputation: 3 },
    completionNote: 'Ünvan ve isim eksiksiz! Plaket kadife kutusunda pırıl pırıl.',
  },
  {
    id: 'sound_system_check',
    title: 'Konferans Salonu Ses Sistemi Testi',
    description:
      'Teknik ekiple buluşup kablosuz mikrofonların pilini ve projeksiyon HDMI kablosunu kontrol et.',
    energyCost: 16,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 11, reputation: 1, budget: 75 },
    completionNote: '“Ses bir-iki, kuantum!” testi geçti, teknik ekip kulübe destek çıkardı.',
  },
  {
    id: 'stand_table_permit',
    title: 'Kampüs İçi Stant Masa İzni Al',
    description:
      'Üye alım gününde orta bahçeye masa ve şemsiye kurabilmek için güvenlik birimine dilekçe ver.',
    energyCost: 18,
    budgetCost: 0,
    urgent: true,
    missedRepPenalty: 5,
    rewards: { score: 14, reputation: 2, budget: 140 },
    completionNote: 'En güneşli köşe bizim! Stantta sticker ve rozet satışları kasayı doldurdu.',
  },
  {
    id: 'instagram_reel_draft',
    title: 'Kulüp Sosyal Medya Paylaşımı Hazırla',
    description:
      '“Fizikçiler derste ne yapar?” temalı pixel-retro duyuru görseli ve kısa kampüs videosu paylaş.',
    energyCost: 16,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 12, reputation: 2, budget: 85 },
    completionNote: 'Gönderi çok paylaşıldı, yerel kırtasiye sayfaya mini sponsorluk verdi!',
  },
  {
    id: 'tea_house_tab_settlement',
    title: 'Çay Ocağı Veresiye Defterini Kapat',
    description:
      'Yönetim kurulunun geçen ay içtiği 64 bardak çayın hesabını çaycı abiyle güle oynaya kapat.',
    energyCost: 14,
    budgetCost: 55,
    urgent: true,
    missedRepPenalty: 6,
    rewards: { score: 13, reputation: 2 },
    completionNote: 'Çaycı abi teşekkür edip 2 demlik taze çay ikram etti!',
  },
  {
    id: 'club_inventory_audit',
    title: 'Demirbaş Sayım Listesini Güncelle',
    description:
      'Odadaki masa, sandalye, uzatma kablosu ve tahta kalemlerini tek tek sayıp SKS formuna işle.',
    energyCost: 18,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 12, budget: 165, reputation: 1 },
    completionNote: 'Sayım tam çıktı! Düzenli defter sayesinde SKS destek ödeneği kasaya yattı.',
  },
  {
    id: 'freshman_orientation_mail',
    title: '1. Sınıflara Hoş Geldin Maili Gönder',
    description:
      'Bölüme yeni başlayan öğrencilere kulüp odasının yerini ve deney günlerini anlatan sıcak bir mail at.',
    energyCost: 15,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 11, reputation: 2, budget: 95 },
    completionNote: 'Yeni 1. sınıflar odaya uğrayıp kulüp defteri ve rozet seti aldı!',
  },
  {
    id: 'club_badge_distribution',
    title: 'Kulüp Yaka Kartı & Rozet Dağıt',
    description:
      'Aktif görev alan ekibe atom logolu yaka kartlarını teslim edip nöbet çizelgesini paylaş.',
    energyCost: 16,
    budgetCost: 35,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 14, reputation: 2, budget: 110 },
    completionNote: 'Herkes rozetini taktı, ekstra bastırılan rozetler kasaya gelir getirdi!',
  },
  {
    id: 'sponsor_followup_call',
    title: 'Kırtasiye & Kitabevi Sponsorluk Görüşmesi',
    description:
      'Kadıköy’deki bilim kitabevini arayıp seminer çekilişi için kitap ve afiş baskı desteği iste.',
    energyCost: 22,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 15, budget: 220, reputation: 2 },
    completionNote: 'Harika haber! Bilim kitabevi nakit sponsorluk desteğini kulüp kasasına aktardı.',
  },
];

export const SECRETARIAT_TASK_BY_ID: Record<string, SecretariatTaskDef> = Object.fromEntries(
  SECRETARIAT_TASKS.map((t) => [t.id, t])
);
