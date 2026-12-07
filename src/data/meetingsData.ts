import { MeetingScenarioDef } from '../types/game';

/**
 * 16 high-stakes, witty Board Meeting scenarios for Fizik Eğitim Kulübü.
 * Each scenario has 3 options: [0] High Risk, [1] Medium Risk, [2] Safe.
 */
export const MEETING_SCENARIOS: MeetingScenarioDef[] = [
  {
    id: 'famous_physicist_invite',
    title: 'Ünlü Fizikçi Daveti: Kasa mı, Efsane mi?',
    presenter: 'Başkan Yardımcısı Deniz',
    context:
      'Popüler bir bilim iletişimcisi fizikçi İstanbul’a geliyor! Ulaşım ve salon organizasyonu için kasanın ciddi bir kısmını riske atarsak tüm Marmara’yı doldurabiliriz — ama uçağı rötar yaparsa salon boş kalır.',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: 'Büyük Oyna: Büyük Amfiyi Tut!',
        summary: '450 kişilik amfiyi ayırıp tam kampüs reklamı çık.',
        riskPercent: 45,
        successTitle: 'Amfi Taştı, Rekor Kırıldı!',
        successStory:
          'Merdivenlere kadar öğrenci oturdu! Konuşmacı kulübünüzü sosyal medyasında övdü, sponsorlar sıraya girdi.',
        successDeltas: { score: 115, reputation: 14, budget: 180 },
        failTitle: 'Son Dakika Rötar Krizi!',
        failStory:
          'Konuşmacının uçağı 4 saat rötar yaptı, masraflar kasadan çıktı ve bekleyen kalabalık hayal kırıklığıyla dağıldı.',
        failDeltas: { score: -45, reputation: -10, budget: -280 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Hibrit Plan: Orta Salon + Canlı Yayın',
        summary: 'Maliyeti bölüş, gecikme olursa canlı bağlantıya geç.',
        riskPercent: 25,
        successTitle: 'Akıllıca Yönetim!',
        successStory:
          'Konuşmacı tam vaktinde geldi, canlı yayınla birlikte yüzlerce kişiye ulaştınız!',
        successDeltas: { score: 68, reputation: 8, budget: -60 },
        failTitle: 'İnternet Koptu, Ses Gitti',
        failStory:
          'Fakülte Wi-Fi’ı tam soru-cevapta çöktü. Küçük bir teknik aksaklık ama yine de toparladınız.',
        failDeltas: { score: -15, reputation: -4, budget: -90 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Güvenli Seçenek: Online Söyleşi',
        summary: 'Bütçeyi koru, riski sıfırla, 45 dakikalık video söyleşi yap.',
        riskPercent: 0,
        successTitle: 'Temiz ve Risksiz',
        successStory:
          'Sıfır masrafla keyifli bir çevrimiçi söyleşi gerçekleşti. Kasa güvende!',
        successDeltas: { score: 30, reputation: 3, budget: 0 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'controversial_tech_sponsor',
    title: 'SKS Bütçeyi Kıstı: Tartışmalı Sponsorluk',
    presenter: 'Sayman Burak',
    context:
      'SKS dönem ödeneğini kıstı! Bir teknoloji firması yüksek nakit destek teklif ediyor ama sosyal medyada biraz tartışmalı bir imajı var. Kabul mü, kendi yağımızda kavrulmak mı?',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: 'Sponsorluğu İmzala, Kasayı Doldur',
        summary: 'Dev sponsorluk çekini al ve büyük etkinliklere harca.',
        riskPercent: 48,
        successTitle: 'Tepki Gelmedi, Kasa Doldu!',
        successStory:
          'Firma sadece bilim bursu ve deney kiti sponsoru olarak göründü — kasa bayram etti!',
        successDeltas: { score: 85, budget: 480, reputation: 5 },
        failTitle: 'Kampüste Eleştiri Fırtınası!',
        failStory:
          'Öğrenci forumlarında “Fizik kulübü reklam panosu mu oldu?” başlığı açıldı. İtibar sert darbe aldı!',
        failDeltas: { score: -35, reputation: -14, budget: 120 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Şartlı Anlaş: Sadece Deney Malzemesi',
        summary: 'Logolarını küçültüp sadece malzeme desteği iste.',
        riskPercent: 22,
        successTitle: 'Dengeli Uzlaşma!',
        successStory:
          'Kimse rahatsız olmadı, üstelik deney ekipmanları için güzel destek geldi.',
        successDeltas: { score: 52, budget: 220, reputation: 4 },
        failTitle: 'Firma Şartları Beğenmedi',
        failStory:
          'Pazarlık uzayınca sponsor masadan kalktı; biraz zaman ve moral kaybettik.',
        failDeltas: { score: -12, reputation: -3, budget: -30 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Reddet: Kendi Kermesimizi Yapalım',
        summary: 'Bağımsız kal, kampüste küçük rozet ve kitap satışı düzenle.',
        riskPercent: 0,
        successTitle: 'İlkeli Duruş Alkışlandı',
        successStory:
          'Büyük para gelmedi ama üyeler kulübün bağımsız duruşuna hayran kaldı.',
        successDeltas: { score: 28, budget: 90, reputation: 5 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'giant_pendulum_festival',
    title: 'Bahar Şenliğinde Dev Sarkaç Deneyi!',
    presenter: 'Etkinlik Koordinatörü Ece',
    context:
      'Bahar şenliği sahnesinin önüne 5 metrelik dev bir Foucault sarkacı ve bowling topu deneyi kurmak istiyoruz. Kusursuz çalışırsa efsane olur; halat kayarsa rezillik!',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: '5 Metrelik Dev Sarkacı Kur!',
        summary: 'Şenliğin en çok konuşulan fizik gösterisini canlı yap.',
        riskPercent: 42,
        successTitle: 'Şenliğin Yıldızı Oldunuz!',
        successStory:
          'Bowling topu başkanın burnunun 2 santim önünde durdu! Videonuz kampüste viral oldu!',
        successDeltas: { score: 125, reputation: 15, budget: -90 },
        failTitle: 'Halat Gevşedi, Masa Devrildi!',
        failStory:
          'Sarkaç deneme atışında ikram masasını süpürdü! Neyse ki kimseye bir şey olmadı ama şaka konusu olduk.',
        failDeltas: { score: -50, reputation: -11, budget: -160 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Orta Boy Masaüstü Sarkaç + Lazer',
        summary: 'Güvenli ölçekte ama görsel lazer iziyle dikkat çek.',
        riskPercent: 20,
        successTitle: 'Çok Şık Gösteri!',
        successStory:
          'Ziyaretçiler sıraya girip harmonik hareketi izledi; hem güvenli hem havalı!',
        successDeltas: { score: 64, reputation: 8, budget: -45 },
        failTitle: 'Güneş Işığı Lazeri Yuttu',
        failStory:
          'Açık havada lazer çizgisi pek görünmedi, beklenen etkiyi tam yakalayamadık.',
        failDeltas: { score: -12, reputation: -3, budget: -45 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Klasik Masa Deneyleri & Broşür',
        summary: 'Mıknatıs, prizma ve küçük oyuncaklarla risksiz stant aç.',
        riskPercent: 0,
        successTitle: 'Samimi ve Sorunsuz Stant',
        successStory:
          'Hiçbir aksilik olmadan bol bol yeni üye kaydı topladınız.',
        successDeltas: { score: 32, reputation: 4, budget: -20 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'rival_club_hall_clash',
    title: 'Salon Saati Krizi: Rakip Kulüp Kapmış!',
    presenter: 'Genel Sekreter Arda',
    context:
      'Önemli seminerimizle aynı saatte başka bir kulüp konferans salonunu kapmış ve afişlerini çoktan asmış. SKS’ye sert itiraz mı edelim, yoksa ortak sahne mi kuralım?',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: 'Sert Çıkış: Resmi Evrakla Salonu Geri Al!',
        summary: 'Önce biz başvurduk diye SKS masasına yumruğu vur.',
        riskPercent: 46,
        successTitle: 'Haklılığınız Tescillendi!',
        successStory:
          'Evrak sırası sizdeydi; salonu geri aldınız ve kulübün kurumsal ciddiyeti herkesçe konuşuldu!',
        successDeltas: { score: 95, reputation: 10, budget: 0 },
        failTitle: 'Kampüs Kulüpleriyle Soğuk Savaş!',
        failStory:
          'Tartışma büyüyünce SKS iki etkinliği de erteledi. Hem salon gitti hem diğer kulüpler küstü.',
        failDeltas: { score: -40, reputation: -12, budget: -60 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Yaratıcı Hamle: Ortak Etkinlik Teklif Et',
        summary: 'İki saati bölüşüp iki kulübün kitlesini tek salonda topla.',
        riskPercent: 24,
        successTitle: 'Diplomatik Zafer!',
        successStory:
          'İki kulüp anlaştı, salon iki katı doldu ve yeni dostluk kuruldu!',
        successDeltas: { score: 66, reputation: 9, budget: 40 },
        failTitle: 'Süre Yetmedi, Program Sıkıştı',
        failStory:
          'Diğer kulüp süresini aşınca bizim sunum 20 dakikaya sıkıştı.',
        failDeltas: { score: -14, reputation: -4, budget: 0 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Etkinliği Bir Gün Sonraya Kaydır',
        summary: 'Gerginlikten uzak dur, boş derslikte sakinçe yap.',
        riskPercent: 0,
        successTitle: 'Sakin ve Olgun Çözüm',
        successStory:
          'Kavga gürültü olmadan ertesi gün temiz bir sunum gerçekleştirdiniz.',
        successDeltas: { score: 26, reputation: 3, budget: 0 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'club_hoodie_bulk_order',
    title: 'Kulüp Sweatshirt Siparişi: Toplu Risk',
    presenter: 'Tasarım Ekibi Lideri Selin',
    context:
      'Arkası Maxwell denklemli efsane bir kulüp hoodie tasarladık! Atölye 50 adet peşin sipariş verirsek yarı fiyatına basıyor — satılırsa kasa uçar, elde kalırsa oda depo olur.',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: '50 Adet Peşin Bas! (Tam Girişim)',
        summary: 'Kasayı ortaya koyup tüm kampüse Maxwell hoodie sat.',
        riskPercent: 44,
        successTitle: '48 Saatte Tükendi!',
        successStory:
          'Göztepe Kampüsü’nde her 3 öğrenciden biri Maxwell denklemli hoodie giyiyor! Müthiş gelir!',
        successDeltas: { score: 90, budget: 420, reputation: 11 },
        failTitle: 'Baskı Hatalı Çıktı!',
        failStory:
          'Matbaa denklemdeki eksi işaretini unutmuş! Yarısı iade geldi, oda hoodie kolileriyle doldu.',
        failDeltas: { score: -35, budget: -260, reputation: -8 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Ön Sipariş + 20 Adet Sınırlı Seri',
        summary: 'Önce talep topla, orta ölçekli üretim yaptır.',
        riskPercent: 22,
        successTitle: 'Sınırlı Seri Kapışıldı!',
        successStory:
          '20 sweatshirt de alıcısını buldu; hem kâr ettiniz hem şık bir koleksiyon oldu.',
        successDeltas: { score: 54, budget: 185, reputation: 6 },
        failTitle: 'Teslimat 2 Hafta Gecikti',
        failStory:
          'Atölye gecikince ön sipariş verenler biraz sabırsızlandı ama sonunda herkes ürününü aldı.',
        failDeltas: { score: -10, budget: 40, reputation: -4 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Sadece Sticker & Bez Çanta Bastır',
        summary: 'Düşük bütçeyle risksiz kulüp hatırası üret.',
        riskPercent: 0,
        successTitle: 'Tatlı ve Garantili Gelir',
        successStory:
          'Atom stickerları dizüstü bilgisayarları süsledi, kasaya ufak kâr kaldı.',
        successDeltas: { score: 28, budget: 85, reputation: 3 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'midnight_exam_marathon',
    title: 'Vize Öncesi Sabaha Kadar Fizik Kampı',
    presenter: 'Eğitim Komitesi Başkanı Kerem',
    context:
      '1. sınıflar Mekanik vizesinden çok korkuyor! Kulüp odasında sabaha kadar soru çözümü ve sınırsız çay kampı düzenleyelim mi? Güvenlikten gece izni almak biraz riskli.',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: 'Tam Gece Kampı: 06:00’ya Kadar Fizik!',
        summary: 'İzinleri zorla, tüm gece tahta başında problem çöz.',
        riskPercent: 40,
        successTitle: 'Vize Kahramanı Oldunuz!',
        successStory:
          'Katılan 30 öğrencinin neredeyse tamamı AA/BA aldı! Kulübün efsanesi nesilden nesile anlatılacak.',
        successDeltas: { score: 110, reputation: 14, budget: -60 },
        failTitle: 'Güvenlik 23:00’te Odayı Boşalttı!',
        failStory:
          'Gece izni yetişmeyince herkes elinde çay bardağıyla kampüs dışına yürümek zorunda kaldı.',
        failDeltas: { score: -32, reputation: -9, budget: -60 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Akşam 21:00’e Kadar Yoğun Etüt',
        summary: 'Resmi kapanış saatine kadar tempolu soru kampı yap.',
        riskPercent: 20,
        successTitle: 'Verimli Akşam Etüdü!',
        successStory:
          'Çıkmış tüm sorular çözüldü, herkes minnetle ayrıldı.',
        successDeltas: { score: 62, reputation: 8, budget: -30 },
        failTitle: 'Tahta Kalemleri Yarıda Bitti',
        failStory:
          'Son saatte kalemsiz kalınca telefonda çizim yaptınız; biraz komik ama idare etti.',
        failDeltas: { score: -8, reputation: -2, budget: -30 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'PDF Özet & Formül Kağıdı Yayınla',
        summary: 'Odada risk almadan tüm gruba düzenli ders notu dağıt.',
        riskPercent: 0,
        successTitle: 'Her Öğrencinin Kurtarıcısı',
        successStory:
          'Formül kağıdı tüm fakülte WhatsApp gruplarında teşekkürlerle paylaşıldı.',
        successDeltas: { score: 30, reputation: 4, budget: 0 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'national_science_fair_trip',
    title: 'Şehir Dışı Bilim Merkezine Otobüs Gezisi',
    presenter: 'Gezi Sorumlusu Mertcan',
    context:
      'Kocaeli/Bursa Bilim Merkezi’ne 45 kişilik otobüs kaldırıp büyük bir teknik gezi yapabiliriz! Ama yağmur bastırırsa ve katılım eksik kalırsa otobüs ücreti kasayı yakar.',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: 'Büyük Otobüsü Kapat, Tam Kadro Git!',
        summary: '45 koltuğu doldurmaya oynayıp unutulmaz bilim gezisi yap.',
        riskPercent: 45,
        successTitle: 'Unutulmaz Bilim Gezisi!',
        successStory:
          '45 koltuk da doldu, bilim merkezinde özel rehberlik aldınız, kulüp bağı çelik gibi oldu!',
        successDeltas: { score: 118, reputation: 13, budget: 90 },
        failTitle: 'Yarım Otobüs + Sağanak Yağmur!',
        failStory:
          '18 kişi son gece iptal edince otobüs faturası kasadan ödendi, yol da sisli geçti.',
        failDeltas: { score: -42, reputation: -8, budget: -270 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Minibüs Kaldır + Kapora Al',
        summary: '18 kişilik ekiple kontrollü ve keyifli bir gezi düzenle.',
        riskPercent: 22,
        successTitle: 'Butik ve Harika Gezi!',
        successStory:
          'Küçük ekip sayesinde tüm deney düzeneklerini tek tek denediniz.',
        successDeltas: { score: 65, reputation: 7, budget: -40 },
        failTitle: 'Trafik Dönüşü Uzattı',
        failStory:
          'Köprü trafiğinde 2 saat kaldınız ama otobüste şarkılarla moral bozmadınız.',
        failDeltas: { score: -12, reputation: -3, budget: -60 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'İstanbul İçi Müze & Rasathane Gezisi',
        summary: 'Marmaray ile gidilebilecek risksiz, ekonomik bilim turu.',
        riskPercent: 0,
        successTitle: 'Ekonomik ve Keyifli Rota',
        successStory:
          'Sıfır otobüs masrafıyla Kandilli ve bilim müzesi turu harika geçti!',
        successDeltas: { score: 34, reputation: 4, budget: -10 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'youtube_physics_channel',
    title: 'Viral Fizik Deneyi Video Serisi',
    presenter: 'Medya Ekibi Sorumlusu İrem',
    context:
      'Kampüste sıradan öğrencilere “Tüy mü önce düşer, çekiç mi?” sorup canlı deneyle cevapladığımız bir video serisi çekelim mi? Tutarsa ulusal gündem, montaj patlarsa caps malzemesi!',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: 'Profesyonel Kamera Kirala, Büyük Prodüksiyon!',
        summary: 'Işık, yaka mikrofonu ve drone ile viral seri başlat.',
        riskPercent: 43,
        successTitle: '100 Bin İzlenme Barajı Geçildi!',
        successStory:
          'Video keşfete düştü, Marmara Fizik Eğitim Kulübü Türkiye çapında tanındı!',
        successDeltas: { score: 120, reputation: 15, budget: 140 },
        failTitle: 'Ses Kaydı Bozuk Çıktı!',
        failStory:
          'Tüm gün çekim yaptınız ama yaka mikrofonu kapalıymış! Kiralama parası boşa gitti.',
        failDeltas: { score: -38, reputation: -7, budget: -210 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Telefon + Tripodla Hızlı Röportajlar',
        summary: 'Doğal kampüs enerjisiyle düşük maliyetli seri çek.',
        riskPercent: 20,
        successTitle: 'Samimi Video Çok Sevildi!',
        successStory:
          'Doğal tepkiler çok beğenildi, yeni üyeler videoyu görüp odaya geldi.',
        successDeltas: { score: 58, reputation: 7, budget: -20 },
        failTitle: 'Algoritma Bizi Görmedi',
        failStory:
          'Video sadece kulüp grubunda 45 izlenmede kaldı; sağlık olsun!',
        failDeltas: { score: -10, reputation: -2, budget: -20 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Haftalık Bilgi Kartı & Karikatür Paylaş',
        summary: 'Hızlı hazırlanır, sıfır bütçe, istikrarlı takipçi artışı.',
        riskPercent: 0,
        successTitle: 'Düzenli İçerik Kazandırır',
        successStory:
          '“Haftanın Fizik Yanılgısı” kartları öğrenciler arasında favori oldu.',
        successDeltas: { score: 28, reputation: 4, budget: 0 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'club_room_renovation_pitch',
    title: 'Rektörlüğe “Akıllı Fizik Odası” Sunumu',
    presenter: 'Proje Koordinatörü Tuna',
    context:
      'Rektörlük yenilikçi kulüp projelerine tek seferlik büyük hibe veriyor! İddialı bir “İnteraktif Fizik Eğitim Laboratuvarı” dosyası sunalım mı, yoksa mütevazı kırtasiye desteği mi isteyelim?',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: 'Tam Kapsamlı Hibe Dosyası Sun!',
        summary: 'Büyük bütçeli iddialı dosya hazırla — geçerse ihya oluruz!',
        riskPercent: 47,
        successTitle: 'Hibe Onaylandı! Büyük Destek!',
        successStory:
          'Kurul dosyanızı “örnek öğrenci projesi” seçti! Kulüp kasasına rekor destek aktı.',
        successDeltas: { score: 105, budget: 450, reputation: 12 },
        failTitle: 'Dosya Revizyondan Döndü',
        failStory:
          'Bütçe kalemleri fazla iddialı bulunup reddedildi; haftalık emeğimiz boşa gitti.',
        failDeltas: { score: -30, reputation: -6, budget: -50 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Orta Ölçekli Deney Kiti Hibesi',
        summary: 'Gerçekçi ve ölçülebilir 5 kalemlik bütçe talep et.',
        riskPercent: 22,
        successTitle: 'Makul Dosya Hızla Geçti!',
        successStory:
          'Komisyon gerçekçi planınızı takdir edip hibe çekini onayladı.',
        successDeltas: { score: 56, budget: 230, reputation: 6 },
        failTitle: 'Sadece Kısmi Onay Çıktı',
        failStory:
          'Bütçe yarı yarıya kırpıldı, yine de ufak bir katkı aldık.',
        failDeltas: { score: -8, budget: 40, reputation: -2 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Standart Kırtasiye & Baskı Desteği İste',
        summary: 'Garanti onaylanan rutin destek formunu doldur.',
        riskPercent: 0,
        successTitle: 'Garantili Destek Kasada',
        successStory:
          'Hiç yorulmadan temel giderleri karşılayan destek onaylandı.',
        successDeltas: { score: 24, budget: 110, reputation: 2 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'highschool_outreach_caravan',
    title: 'Liselerde Gezici Fizik Gösterisi',
    presenter: 'Topluma Hizmet Sorumlusu Nisa',
    context:
      'Kadıköy’deki 3 liseden aynı güne bilim gösterisi daveti geldi! Tek günde 3 okulu dolaşabilirsek büyük ses getiririz ama yetişemezsek okul müdürlerine mahcup oluruz.',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: '3 Okula Tek Günde Bilim Turnesi!',
        summary: 'Sabah-öğle-ikindi tam gaz gezici deney şovu yap.',
        riskPercent: 44,
        successTitle: 'Efsane Bilim Turnesi!',
        successStory:
          '600 lise öğrencisi fiziğe hayran kaldı! Milli Eğitim teşekkür belgesi gönderdi!',
        successDeltas: { score: 115, reputation: 15, budget: 120 },
        failTitle: 'Trafik & Deney Çantası Krizi!',
        failStory:
          'İkinci okulda pil bitti, üçüncü okula 45 dakika geç kaldınız. Çok yorucu ve gergin bir gündü.',
        failDeltas: { score: -38, reputation: -11, budget: -90 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: '2 Okul Seç, Ara Vererek İlerle',
        summary: 'Kaliteyi düşürmeden iki okula eksiksiz gösteri sun.',
        riskPercent: 20,
        successTitle: 'Kusursuz İki Gösteri!',
        successStory:
          'İki okulda da alkış tufanı koptu, öğretmenler kulübünüzü öve öve bitiremedi.',
        successDeltas: { score: 68, reputation: 9, budget: 60 },
        failTitle: 'Son Okulda Zaman Kısıtlıydı',
        failStory:
          'Zil çalınca final deneyi yarım kaldı ama öğrenciler yine de gülümsedi.',
        failDeltas: { score: -10, reputation: -3, budget: 0 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Tek Okula Odaklan: Örnek Gösteri',
        summary: 'Yakındaki tek liseye gidip sakin ve harika bir gün geçir.',
        riskPercent: 0,
        successTitle: 'Gönülleri Fetheden Gün',
        successStory:
          'Sıfır stresle müthiş bir lise buluşması yaptınız.',
        successDeltas: { score: 35, reputation: 5, budget: 20 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'board_burnout_crisis',
    title: 'Yönetim Kurulunda Motivasyon Krizi',
    presenter: 'Kulüp Sekreteri Zeynep',
    context:
      'Yoğun haftalardan sonra ekip yoruldu, WhatsApp grubu sessizleşti! Moral gecesi için kasadan biraz harcayıp herkesi toplayalım mı, yoksa yeni görev dağılımıyla sert disiplin mi kuralım?',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: 'Sürpriz Boğaz/Moda Moral Gecesi!',
        summary: 'Kasadan ikram ısmarla, ekibi dev bir hedefe kenetle.',
        riskPercent: 38,
        successTitle: 'Ekip Yeniden Doğdu!',
        successStory:
          'Moda sahilinde çay ve fizik şakalarıyla herkes ateşlendi! Yeni etkinlik fikirleri yağdı!',
        successDeltas: { score: 92, reputation: 12, budget: -140 },
        failTitle: 'Yarısı Gelemedi, Hesap Kabardı',
        failStory:
          'Sınav haftası çakışınca katılım düşük kaldı; kasa azaldı, moral tam toplanmadı.',
        failDeltas: { score: -25, reputation: -6, budget: -190 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Odada Pizza & Kutu Oyunu Akşamı',
        summary: 'Kulüp odasında samimi ve ekonomik motivasyon gecesi.',
        riskPercent: 18,
        successTitle: 'Oda Kahkahayla Doldu!',
        successStory:
          'Hem uygun maliyetli oldu hem ekip tekrar tek yumruk haline geldi.',
        successDeltas: { score: 54, reputation: 7, budget: -70 },
        failTitle: 'Pizza Siparişi 1 Saat Gecikti',
        failStory:
          'Açlıktan biraz gerildiniz ama gelince barış sağlandı.',
        failDeltas: { score: -8, reputation: -2, budget: -70 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Kısa Paylaşım Toplantısı & Çay Molası',
        summary: 'Görev yükünü adil bölüştür, kimseyi yormadan devam et.',
        riskPercent: 0,
        successTitle: 'Dengeli İş Bölümü',
        successStory:
          'Herkes rahat bir nefes aldı, haftalık ritim tekrar oturdu.',
        successDeltas: { score: 26, reputation: 4, budget: -15 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'physics_magazine_print',
    title: 'Basılı “Kuantum Postası” Fanzin Sayısı',
    presenter: 'Yayın Kurulu Editörü Derya',
    context:
      'Üyelerin yazdığı fizik makaleleri ve karikatürlerle 32 sayfalık kuşe kâğıt kulüp dergisi basabiliriz! Matbaa pahalı ama rektörlük dahil herkese dağıtırsak prestij patlar.',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: '500 Adet Renkli Kuşe Dergi Bastır!',
        summary: 'Tüm kampüse ve hocalara özel ilk sayı dağıt.',
        riskPercent: 45,
        successTitle: 'İlk Sayı Koleksiyonluk Oldu!',
        successStory:
          'Hocalar dergiyi odalarının baş köşesine koydu, ikinci sayı için sponsor teklifleri geldi!',
        successDeltas: { score: 110, reputation: 14, budget: 110 },
        failTitle: 'Sayfa Numaraları Karıştı!',
        failStory:
          'Matbaa 12. sayfayla 24. sayfayı ters basmış! Düzeltme derken bütçe eridi.',
        failDeltas: { score: -40, reputation: -9, budget: -240 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: '150 Adet Siyah-Beyaz Retro Fanzin',
        summary: 'Az maliyetle havalı indie fanzin tadında yayın çıkar.',
        riskPercent: 20,
        successTitle: 'Retro Fanzin Çok Tutuldu!',
        successStory:
          'Kantin masalarında elden ele dolaşan havalı bir fizik fanzininiz oldu.',
        successDeltas: { score: 58, reputation: 8, budget: -65 },
        failTitle: 'Fotokopi Toneri Soluk Çıktı',
        failStory:
          'Grafikler biraz silik görünse de yazılar yine okundu.',
        failDeltas: { score: -12, reputation: -3, budget: -65 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Ücretsiz Dijital E-Dergi Yayınla',
        summary: 'Sıfır baskı maliyeti, QR kodla anında kampüse yay.',
        riskPercent: 0,
        successTitle: 'Çevreci ve Şık E-Dergi',
        successStory:
          'QR kodlar panolardan yüzlerce kez tarandı, kasa hiç eksilmedi.',
        successDeltas: { score: 32, reputation: 4, budget: 0 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'alumni_mentorship_gala',
    title: 'Mezun Fizikçilerle Büyük Buluşma',
    presenter: 'İletişim Sorumlusu Kaan',
    context:
      'Marmara mezunu mühendis, akademisyen ve öğretmenleri bir araya getireceğimiz kokteylli bir gala mı yapalım, yoksa mütevazı bir çay-simit buluşması mı?',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: 'Büyük Mezunlar Galası Düzenle!',
        summary: 'İkramlı, plaketli büyük gece — mezunlardan bağış toplayabiliriz!',
        riskPercent: 42,
        successTitle: 'Mezunlar Kasayı Coşturdu!',
        successStory:
          'Mezunlar nostaljiden gözleri dolarak kulübe hem mentorluk hem de ciddi burs/bütçe desteği verdi!',
        successDeltas: { score: 105, budget: 390, reputation: 13 },
        failTitle: 'Mesai Çıkışı Trafiği Vurdu',
        failStory:
          'İstanbul trafiğinde mezunların yarısı yetişemedi; ikram masrafları elimizde kaldı.',
        failDeltas: { score: -32, reputation: -7, budget: -220 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Cumartesi Kahvaltılı Mentorluk Masası',
        summary: 'Hafta sonu sakinliğinde 10 mezunla birebir kariyer sohbeti.',
        riskPercent: 20,
        successTitle: 'Altın Değerinde Tavsiyeler!',
        successStory:
          'Üyeler staj bağlantısı bile kaptı, çok sıcak bir buluşma oldu.',
        successDeltas: { score: 62, budget: 120, reputation: 8 },
        failTitle: 'Hava Soğuktu, Katılım Orta Kaldı',
        failStory:
          'Cumartesi sabahı uyanamayanlar yüzünden biraz sakin geçti ama gelenler memnundu.',
        failDeltas: { score: -10, budget: -20, reputation: -2 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Haftalık Mezun Röportaj Serisi',
        summary: 'Her hafta bir mezunla yazılı soru-cevap paylaş.',
        riskPercent: 0,
        successTitle: 'Sürdürülebilir Mezun Ağı',
        successStory:
          'Sıfır riskle değerli bir kariyer arşivi oluşturdunuz.',
        successDeltas: { score: 28, reputation: 4, budget: 0 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'campus_science_festival_booth',
    title: 'Rektörlük Bilim Günü: Ana Sahne Teklifi',
    presenter: 'Kulüp Sözcüsü Emre',
    context:
      'Üniversitenin resmi Bilim Günü’nde 15 dakikalık ana sahne açılış deneyini bize teklif ettiler! Tüm protokol izliyor — başarırsak yılın kulübü, aksilik çıkarsa tarihe geçeriz.',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: 'Ana Sahneyi Kabul Et: Canlı Reaksiyon!',
        summary: 'Protokol önünde görkemli basınç ve optik şovu yap.',
        riskPercent: 45,
        successTitle: 'Rektör Ayakta Alkışladı!',
        successStory:
          'Açılış deneyi kusursuz patladı (güvenli şekilde!) ve kulübünüz üniversite bülteninin kapağına çıktı!',
        successDeltas: { score: 130, reputation: 16, budget: 150 },
        failTitle: 'Köpük Taştı, Protokol Islanıyordu!',
        failStory:
          'Basınç biraz fazla kaçınca ön sıradakiler geriye sıçradı — neyse ki tatlıya bağlandı ama fena terledik.',
        failDeltas: { score: -48, reputation: -12, budget: -80 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Prova Edilmiş 2 Klasik Deney Sun',
        summary: 'Daha az spektaküler ama şık ve kontrollü sahne performansı.',
        riskPercent: 20,
        successTitle: 'Alkış Alan Temiz Sunum!',
        successStory:
          'Protokol ve öğrenciler keyifle izledi; hem havalı hem güvenilir imaj çizdiniz.',
        successDeltas: { score: 66, reputation: 9, budget: 60 },
        failTitle: 'Slayt Kumandası Tutukluk Yaptı',
        failStory:
          'Birkaç saniye sessizlik oldu ama espriyle kurtardınız.',
        failDeltas: { score: -12, reputation: -3, budget: 0 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Sahne Yerine İnteraktif Köşe Standı Aç',
        summary: 'Protokol stresine girme, öğrencilere birebir deney yaptır.',
        riskPercent: 0,
        successTitle: 'Samimi ve Kalabalık Köşe',
        successStory:
          'Gün boyu standın önü boş kalmadı, çok rahat bir gün geçirdiniz.',
        successDeltas: { score: 34, reputation: 4, budget: 0 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'inter_university_physics_summit',
    title: 'İstanbul Fizik Kulüpleri Zirvesi Ev Sahipliği',
    presenter: 'Dış İlişkiler Sorumlusu Barış',
    context:
      'İTÜ, Boğaziçi ve Yıldız Teknik fizik kulüpleri ortak zirve için Marmara Göztepe’nin ev sahibi olmasını önerdi! Dev prestij fırsatı ama organizasyon yükü ağır.',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: 'Tam Ev Sahipliğini Üstlen!',
        summary: '4 üniversiteyi Göztepe’de ağırlayıp dev zirveye imza at.',
        riskPercent: 46,
        successTitle: 'İstanbul’da Ses Getiren Zirve!',
        successStory:
          '4 üniversitenin fizikçileri Göztepe’de buluştu! Marmara Fizik Eğitim Kulübü zirvenin lideri oldu.',
        successDeltas: { score: 135, reputation: 15, budget: 100 },
        failTitle: 'Lojistik Krizi & Yaka Kartı Kaosu',
        failStory:
          'İkram ve salon yönlendirmeleri karışınca misafir kulüplerden sitem geldi.',
        failDeltas: { score: -45, reputation: -11, budget: -200 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: 'Eş Ev Sahibi Ol: Yükü Paylaş',
        summary: 'Salon bizden, ikram ve duyuru ortak kulüplerden olsun.',
        riskPercent: 22,
        successTitle: 'Harika İş Birliği!',
        successStory:
          'Yükü bölüşünce her detay tıkır tıkır işledi, güçlü üniversitelerarası ağ kurdunuz.',
        successDeltas: { score: 72, reputation: 9, budget: -30 },
        failTitle: 'Koordinasyon Kopukluğu',
        failStory:
          'İki kulüp arası küçük bir program karmaşası yaşandı ama gün sonunda tatlıya bağlandı.',
        failDeltas: { score: -14, reputation: -3, budget: -30 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Konuk Konuşmacı Olarak Katıl',
        summary: 'Ev sahipliği stresini bırak, güçlü bir sunumla Marmara’yı temsil et.',
        riskPercent: 0,
        successTitle: 'Şık Temsil, Sıfır Stres',
        successStory:
          'Diğer üniversitelerle tanışıp kulübümüzü başarıyla tanıttınız.',
        successDeltas: { score: 36, reputation: 5, budget: 0 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
  {
    id: 'charity_telescope_raffle',
    title: 'Köy Okuluna Bilim Seti Bağış Kampanyası',
    presenter: 'Sosyal Sorumluluk Sorumlusu Elif',
    context:
      'Anadolu’daki bir köy okuluna mikroskop ve fizik deney seti göndermek için büyük bir kampüs kermesi ve çekilişi açabiliriz! Hedef büyük — tutarsa tüm okul gurur duyar.',
    options: [
      {
        id: 'opt_high',
        riskLevel: 'high',
        label: 'Büyük Hedef: 3 Okula Tam Bilim Seti!',
        summary: 'Kasadan ön finansman koyup dev bağış kampanyası başlat.',
        riskPercent: 40,
        successTitle: 'Hedef Aşıldı, 3 Okul Mutlu!',
        successStory:
          'Öğrenciler ve hocalar akın akın destek verdi! Gönderilen kutuların fotoğrafları herkesi duygulandırdı.',
        successDeltas: { score: 120, reputation: 16, budget: 80 },
        failTitle: 'Hedefin Yarısında Kaldık',
        failStory:
          'Ön sipariş verilen setlerin farkını kulüp kasasından tamamlamak zorunda kaldınız.',
        failDeltas: { score: 10, reputation: -4, budget: -230 },
      },
      {
        id: 'opt_mid',
        riskLevel: 'medium',
        label: '1 Okula Eksiksiz Deney Sandığı',
        summary: 'Ulaşılabilir hedefle tüm kampüsü birleştir.',
        riskPercent: 18,
        successTitle: 'Sandık Yola Çıktı!',
        successStory:
          'Tek okula eksiksiz, pırıl pırıl bir fizik deney sandığı gönderdiniz. Herkes çok gururlu!',
        successDeltas: { score: 68, reputation: 10, budget: -25 },
        failTitle: 'Kargo Gecikti Ama Ulaştı',
        failStory:
          'Kargo masrafı beklenenden yüksek çıktı ama sandık yine de çocuklara ulaştı.',
        failDeltas: { score: 12, reputation: 2, budget: -75 },
      },
      {
        id: 'opt_safe',
        riskLevel: 'safe',
        label: 'Kitap & Ders Materyali Toplama Kutusu',
        summary: 'Kulüp odası önüne bağış kutusu koyup risksiz destek sağla.',
        riskPercent: 0,
        successTitle: 'İki Koli Kitap Toplandı',
        successStory:
          'Sıfır maliyetle onlarca fizik ve bilim kitabı öğrencilere ulaştırıldı.',
        successDeltas: { score: 34, reputation: 6, budget: 0 },
        failTitle: '',
        failStory: '',
        failDeltas: {},
      },
    ],
  },
];

export const MEETING_SCENARIO_BY_ID: Record<string, MeetingScenarioDef> = Object.fromEntries(
  MEETING_SCENARIOS.map((m) => [m.id, m])
);
