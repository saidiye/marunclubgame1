import { SecretariatTaskDef } from '../types/game';

/**
 * 18 witty Marmara Üniversitesi - Fizik Eğitim Kulübü secretariat tasks.
 * Easily extensible: just append new entries to this array.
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
    missedRepPenalty: 4,
    rewards: { score: 26, reputation: 3 },
    completionNote: 'SKS evrak kayıt numarasını aldın, salon takvimde kilitlendi!',
  },
  {
    id: 'rectorate_poster_stamp',
    title: 'Rektörlükten Afiş Onay Mührü Al',
    description:
      'Göztepe Kampüsü panolarına asılacak 20 afişin arkasına ıslak onay mührü bastırmak için imza turuna çık.',
    energyCost: 22,
    budgetCost: 30,
    urgent: true,
    missedRepPenalty: 3,
    rewards: { score: 28, reputation: 4 },
    completionNote: 'Mühürler taze taze basıldı, afişler panolara gururla asıldı!',
  },
  {
    id: 'member_signature_sheets',
    title: 'Üye İmza Föylerini Düzenle',
    description:
      'Yeni kayıt olan 45 öğrencinin okunmayan el yazılarını çözüp resmi üye defterine işle.',
    energyCost: 15,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 18, reputation: 2 },
    completionNote: 'Hepsi kronolojik dizildi; sadece 2 kişinin soyadını hâlâ tahmin ediyorsun.',
  },
  {
    id: 'find_club_room_key',
    title: 'Kayıp Kulüp Odası Anahtarını Bul',
    description:
      'Yedek anahtar en son kimin cebinde kaldı? Kantin, lab ve güvenlik arasında dedektiflik yap.',
    energyCost: 18,
    budgetCost: 0,
    urgent: true,
    missedRepPenalty: 3,
    rewards: { score: 22, reputation: 2 },
    completionNote: 'Anahtar çay ocağındaki bardaklığın arkasından çıktı! Büyük kriz çözüldü.',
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
    rewards: { score: 24, reputation: 4, budget: 80 },
    completionNote: 'Dekan hoca projeyi çok beğendi, kırtasiye desteği bile söz verdi!',
  },
  {
    id: 'budget_receipt_filing',
    title: 'Bütçe Faturalarını Dosyala',
    description:
      'Karton bardak, tebeşir ve poster fişlerini tarih sırasına koyup SKS mali klasörüne yerleştir.',
    energyCost: 16,
    budgetCost: 0,
    urgent: true,
    missedRepPenalty: 3,
    rewards: { score: 20, budget: 110, reputation: 2 },
    completionNote: 'Faturalar onaylandı, SKS’den küçük bir harcama iadesi kasaya yattı!',
  },
  {
    id: 'whatsapp_announcement',
    title: 'WhatsApp Duyuru Metni Yaz',
    description:
      'Üyelerin “Saat kaçtaydı?” diye 40 kez sormayacağı kadar net, esprili ve bol madde işaretli duyuru hazırla.',
    energyCost: 12,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 15, reputation: 2 },
    completionNote: 'Duyuru 3 dakikada 120 okunma aldı — yine de biri “Yer neresi?” diye sordu.',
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
    rewards: { score: 24, reputation: 3 },
    completionNote: 'Lab sorumlusu malzemeleri teslim etti: “Kırılan prizma sizden!”',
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
    rewards: { score: 27, reputation: 4 },
    completionNote: 'Kampüsün dört bir yanında Fizik Eğitim Kulübü afişleri parlıyor!',
  },
  {
    id: 'speaker_plaque_order',
    title: 'Konuşmacı Teşekkür Plaketi Bastır',
    description:
      'Kadıköy’deki matbaaya uğrayıp seminer hocasının ismini hatasız yazdırdığın şık bir plaket al.',
    energyCost: 20,
    budgetCost: 65,
    urgent: true,
    missedRepPenalty: 4,
    rewards: { score: 32, reputation: 5 },
    completionNote: 'Ünvan ve isim eksiksiz! Plaket kadife kutusunda pırıl pırıl.',
  },
  {
    id: 'sound_system_check',
    title: 'Konferans Salonu Ses Sistemi Testi',
    description:
      'Teknik ekiple buluşup kablosuz mikrofonların pilini ve projeksiyon HDMI kablosunu kontrol et.',
    energyCost: 15,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 19, reputation: 2 },
    completionNote: '“Ses bir-iki, kuantum!” testi başarıyla geçti; cızırtı sıfır.',
  },
  {
    id: 'stand_table_permit',
    title: 'Kampüs İçi Stant Masa İzni Al',
    description:
      'Üye alım gününde orta bahçeye masa ve şemsiye kurabilmek için güvenlik birimine dilekçe ver.',
    energyCost: 18,
    budgetCost: 0,
    urgent: true,
    missedRepPenalty: 3,
    rewards: { score: 25, reputation: 3, budget: 60 },
    completionNote: 'En güneşli köşe bizim! Yeni üyeler kayıt masasına akın edecek.',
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
    rewards: { score: 21, reputation: 3 },
    completionNote: 'Gönderi diğer Marmara kulüplerinin hikâyelerinde bile paylaşıldı!',
  },
  {
    id: 'tea_house_tab_settlement',
    title: 'Çay Ocağı Veresiye Defterini Kapat',
    description:
      'Yönetim kurulunun geçen ay içtiği 64 bardak çayın hesabını çaycı abiyle güle oynaya kapat.',
    energyCost: 12,
    budgetCost: 75,
    urgent: true,
    missedRepPenalty: 3,
    rewards: { score: 22, reputation: 4 },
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
    rewards: { score: 20, budget: 90, reputation: 2 },
    completionNote: 'Sayım tam çıktı! Düzenli defter sayesinde küçük bir destek ödeneği onaylandı.',
  },
  {
    id: 'freshman_orientation_mail',
    title: '1. Sınıflara Hoş Geldin Maili Gönder',
    description:
      'Bölüme yeni başlayan öğrencilere kulüp odasının yerini ve deney günlerini anlatan sıcak bir mail at.',
    energyCost: 14,
    budgetCost: 0,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 19, reputation: 3 },
    completionNote: 'İlk günden 8 yeni 1. sınıf öğrencisi kulüp odasını ziyarete geldi!',
  },
  {
    id: 'club_badge_distribution',
    title: 'Kulüp Yaka Kartı & Rozet Dağıt',
    description:
      'Aktif görev alan ekibe atom logolu yaka kartlarını teslim edip nöbet çizelgesini paylaş.',
    energyCost: 15,
    budgetCost: 45,
    urgent: false,
    missedRepPenalty: 0,
    rewards: { score: 25, reputation: 4 },
    completionNote: 'Herkes rozetini çantasına taktı — ekip motivasyonu tavan yaptı!',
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
    rewards: { score: 26, budget: 145, reputation: 3 },
    completionNote: 'Harika haber! Afiş baskı desteği ve mini nakit katkı garantilendi.',
  },
];

export const SECRETARIAT_TASK_BY_ID: Record<string, SecretariatTaskDef> = Object.fromEntries(
  SECRETARIAT_TASKS.map((t) => [t.id, t])
);
