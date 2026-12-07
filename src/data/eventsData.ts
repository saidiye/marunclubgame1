import { ClubEventDef, EventRatingTier, PartnerProposalDef } from '../types/game';

/**
 * 12 club-hosted seminars, experiments, and workshops for Fizik Eğitim Kulübü.
 */
export const CLUB_EVENTS: ClubEventDef[] = [
  {
    id: 'quantum_talk',
    title: 'Kuantum Fiziği Söyleşisi',
    category: 'Söyleşi',
    description:
      '“Hem buradayım hem değilim” temalı, günlük hayattan örneklerle süslü yüksek enerjili kuantum akşamı.',
    energyCost: 30,
    budgetCost: 160,
    baseScore: 52,
    baseReputation: 7,
    sponsorPotential: 140,
    isMajor: true,
  },
  {
    id: 'telescope_night',
    title: 'Kampüste Teleskopla Gözlem Gecesi',
    category: 'Gözlem',
    description:
      'Göztepe çimlerinde termosta çay eşliğinde Ay kraterleri ve Jüpiter uyduları gözlemi.',
    energyCost: 32,
    budgetCost: 190,
    baseScore: 58,
    baseReputation: 8,
    sponsorPotential: 160,
    isMajor: true,
  },
  {
    id: 'liquid_nitrogen_show',
    title: 'Sıvı Azotlu Fizik Deneyleri',
    category: 'Deney',
    description:
      'Dondurulmuş güller, süperiletken mıknatıs havalanması ve kampüsü saran duman bulutları!',
    energyCost: 35,
    budgetCost: 260,
    baseScore: 72,
    baseReputation: 10,
    sponsorPotential: 220,
    isMajor: true,
  },
  {
    id: 'academic_career_talk',
    title: 'Akademisyenlerle Kariyer Söyleşisi',
    category: 'Söyleşi',
    description:
      'Fizik öğretmenliği, yüksek lisans ve yurt dışı doktora yollarını hocalarla samimi sohbetle keşfet.',
    energyCost: 24,
    budgetCost: 95,
    baseScore: 38,
    baseReputation: 6,
    sponsorPotential: 90,
    isMajor: false,
  },
  {
    id: 'scifi_movie_analysis',
    title: 'Bilim Kurgu Film Analizi',
    category: 'Seminer',
    description:
      'Interstellar ve Tenet sahnelerini tahtada kara delik denklemleriyle masaya yatırıyoruz!',
    energyCost: 22,
    budgetCost: 80,
    baseScore: 35,
    baseReputation: 5,
    sponsorPotential: 80,
    isMajor: false,
  },
  {
    id: 'olympiad_workshop',
    title: 'Fizik Olimpiyatı Hazırlık Atölyesi',
    category: 'Atölye',
    description:
      'Lise öğrencileri ve öğretmen adaylarıyla bol makaralı, sürtünmesiz düzlemli problem maratonu.',
    energyCost: 26,
    budgetCost: 110,
    baseScore: 44,
    baseReputation: 6,
    sponsorPotential: 110,
    isMajor: false,
  },
  {
    id: 'cern_live_seminar',
    title: 'CERN Parçacık Fiziği Canlı Bağlantısı',
    category: 'Seminer',
    description:
      'Cenevre’deki Türk araştırmacıyla canlı yayın bağlantısı ve Büyük Hadron Çarpıştırıcısı soru-cevap oturumu.',
    energyCost: 34,
    budgetCost: 220,
    baseScore: 68,
    baseReputation: 10,
    sponsorPotential: 210,
    isMajor: true,
  },
  {
    id: 'tesla_coil_demo',
    title: 'Tesla Bobini & Müzikli Kıvılcım Gösterisi',
    category: 'Deney',
    description:
      'Müzik ritmine göre kıvılcım çakan mini Tesla bobiniyle elektromanyetizmayı unutulmaz kıl!',
    energyCost: 34,
    budgetCost: 240,
    baseScore: 66,
    baseReputation: 9,
    sponsorPotential: 200,
    isMajor: true,
  },
  {
    id: 'optics_sundial_workshop',
    title: 'Optik & Güneş Saati Yapım Atölyesi',
    category: 'Atölye',
    description:
      'Mercekler, prizmalar ve karton gölge çubuklarıyla kendi taşınabilir güneş saatini tasarla.',
    energyCost: 22,
    budgetCost: 100,
    baseScore: 36,
    baseReputation: 5,
    sponsorPotential: 95,
    isMajor: false,
  },
  {
    id: 'black_holes_panel',
    title: 'Kara Delikler ve Görelilik Paneli',
    category: 'Seminer',
    description:
      'Zaman genişlemesi, olay ufku ve kütleçekim dalgaları üzerine dopdolu bir amfi buluşması.',
    energyCost: 28,
    budgetCost: 150,
    baseScore: 50,
    baseReputation: 7,
    sponsorPotential: 145,
    isMajor: true,
  },
  {
    id: 'stem_teaching_lab',
    title: 'STEM & Eğlenceli Fizik Öğretimi Çalıştayı',
    category: 'Atölye',
    description:
      'Ev malzemeleriyle sınıf içi deney seti tasarlayıp öğretmenlik pratiğine renk kat!',
    energyCost: 25,
    budgetCost: 120,
    baseScore: 42,
    baseReputation: 6,
    sponsorPotential: 120,
    isMajor: false,
  },
  {
    id: 'campus_physics_quiz',
    title: 'Kampüs Bilim & Fizik Quiz Gecesi',
    category: 'Yarışma',
    description:
      '4’erli takımlarla hızlı butonlu, bol kahkahalı ve kitap ödüllü genel bilim yarışması.',
    energyCost: 26,
    budgetCost: 135,
    baseScore: 48,
    baseReputation: 7,
    sponsorPotential: 150,
    isMajor: false,
  },
];

export const CLUB_EVENT_BY_ID: Record<string, ClubEventDef> = Object.fromEntries(
  CLUB_EVENTS.map((ev) => [ev.id, ev])
);

export const STUDENT_COMMENTS_BY_TIER: Record<
  EventRatingTier,
  Array<{ author: string; text: string }>
> = {
  legendary: [
    {
      author: 'Zeynep (Fizik Öğrt. 3. Sınıf)',
      text: 'Çaylar sıcaktı, kara delikleri sonunda anladım! Amfide yer kalmadı, efsaneydi!',
    },
    {
      author: 'Kerem (Bilgisayar Müh. 2. Sınıf)',
      text: 'Başka fakülteden geldim, bu kadar keyifli bilim etkinliği görmedim. Seneye üyenizim!',
    },
    {
      author: 'Selin (Matematik 4. Sınıf)',
      text: 'Deney anında bütün salon alkışladı, hikâyem 400 izlenme aldı. Elinize sağlık!',
    },
    {
      author: 'Barış (Fizik 2. Sınıf)',
      text: 'Hoca bile çıkışta “Ben bu konuyu böyle anlatamıyorum” dedi, efsane organizasyon!',
    },
  ],
  loved: [
    {
      author: 'Ece (Fen Bilgisi 2. Sınıf)',
      text: 'Hem bilgilendirici hem çok samimiydi, çıkışta kurabiye bile yakaladım!',
    },
    {
      author: 'Emre (Makine Müh. 3. Sınıf)',
      text: 'Soru-cevap kısmı harika geçti, bir sonraki etkinlik ne zaman şimdiden yazın beni.',
    },
    {
      author: 'Derya (Fizik Öğrt. 1. Sınıf)',
      text: 'Kulübün enerjisi süper, ilk kez amfide sıkılmadan 90 dakika fizik dinledim!',
    },
  ],
  decent: [
    {
      author: 'Kaan (İktisat 2. Sınıf)',
      text: 'Konu güzeldi ama projeksiyon biraz soluktu; yine de fena geçmedi, çay kurtardı.',
    },
    {
      author: 'İrem (Kimya 3. Sınıf)',
      text: 'Biraz kısa sürdü ama ortam sıcak, gelecek sefere arkadaşları da getiririm.',
    },
    {
      author: 'Mertcan (Fizik 1. Sınıf)',
      text: 'Vize stresi arasında iyi kafa dağıttık, en azından birkaç formül aklımda kaldı.',
    },
  ],
  underwhelming: [
    {
      author: 'Tuna (Sosyoloji 2. Sınıf)',
      text: 'Herkes kütüphanede sınav çalışıyordu galiba, 11 kişiydik ama semaver bayağı iyiydi.',
    },
    {
      author: 'Nisa (Fizik Öğrt. 4. Sınıf)',
      text: 'Duyuruyu son gün gördük, salon biraz tenhaydı ama emeklerinize sağlık yine de!',
    },
    {
      author: 'Arda (Biyoloji 3. Sınıf)',
      text: 'Mikrofon iki kere cızırdadı, kalabalık da azdı... Bir sonraki haftaya rövanş isteriz!',
    },
  ],
};

/**
 * 12 joint event proposals from other Marmara Üniversitesi student clubs.
 */
export const PARTNER_CLUB_PROPOSALS: PartnerProposalDef[] = [
  {
    id: 'prop_astronomy_eclipse',
    partnerClub: 'Marmara Astronomi Kulübü',
    title: 'Ortak Yıldız Haritası & Gökyüzü Gecesi',
    description:
      'Teleskoplar onlardan, optik anlatım ve sıcak çay bizden! Kampüs tepesinde ortak gözlem yapalım.',
    energyCost: 24,
    budgetCost: 110,
    rewardScore: 54,
    rewardReputation: 7,
    rewardBudget: 70,
    acceptNote: 'İki kulübün üyeleri çimlerde birleşti; gökyüzü ve dostluk şahaneydi!',
    rejectNote: 'Nazikçe teşekkür edip başka bir aya sözleştiniz.',
  },
  {
    id: 'prop_robotics_arduino',
    partnerClub: 'Robotik ve Yapay Zeka Kulübü',
    title: 'Sensörlerle Fizik Deneyi Hackathonu',
    description:
      'Arduino ivmeölçer ve mesafe sensörleriyle serbest düşme verisi toplayan takımlar yarışsın.',
    energyCost: 28,
    budgetCost: 130,
    rewardScore: 62,
    rewardReputation: 8,
    rewardBudget: 120,
    acceptNote: 'Mühendislik ve fizikçiler harika uyum yakaladı, jüriden tam not aldınız!',
    rejectNote: 'Bu hafta program dolu olduğu için teklifi kibarca ertelediniz.',
  },
  {
    id: 'prop_cinema_scifi',
    partnerClub: 'Marmara Sinema Kulübü',
    title: 'Açık Hava Bilim Kurgu Gösterimi',
    description:
      'Onlar perde ve ses sistemini kuruyor; film sonunda biz “Bu sahne fiziksel olarak mümkün mü?” söyleşisi yapıyoruz.',
    energyCost: 20,
    budgetCost: 75,
    rewardScore: 44,
    rewardReputation: 6,
    rewardBudget: 50,
    acceptNote: 'Mısır kokusu eşliğinde görelilik tartıştınız; salon kahkahalarla doldu!',
    rejectNote: 'Sinema ekibine iyi gösterimler dileyip pas geçtiniz.',
  },
  {
    id: 'prop_photo_light',
    partnerClub: 'Fotoğrafçılık Kulübü',
    title: 'Işık, Prizma & Uzun Pozlama Sergisi',
    description:
      'Karanlık odada lazer kırınımı ve prizma renklerini fotoğraflayıp fakülte koridorunda sergileyelim.',
    energyCost: 22,
    budgetCost: 90,
    rewardScore: 48,
    rewardReputation: 7,
    acceptNote: 'Gökkuşağı kırınım kareleri koridorda herkesin dikkatini çekti!',
    rejectNote: 'Sergi fikrini not alıp bir sonraki döneme bıraktınız.',
  },
  {
    id: 'prop_theater_galileo',
    partnerClub: 'Marmara Tiyatro Kulübü',
    title: '“Galileo’nun Mahkemesi” Mini Sahne',
    description:
      'Bilim tarihinden esprili bir 20 dakikalık skeç sahneleyelim; fizik danışmanlığı sizden olsun!',
    energyCost: 22,
    budgetCost: 60,
    rewardScore: 46,
    rewardReputation: 7,
    acceptNote: '“Yine de dönüyor!” repliğinde bütün salon ayakta alkışladı!',
    rejectNote: 'Tiyatro ekibine prömiyerde başarılar dileyip reddettiniz.',
  },
  {
    id: 'prop_music_acoustics',
    partnerClub: 'Marmara Müzik Kulübü',
    title: 'Ses Dalgaları & Akustik Konser Atölyesi',
    description:
      'Gitar telleri ve rezonans borularıyla müziğin arkasındaki frekans matematiğini canlı çalarak anlatalım.',
    energyCost: 25,
    budgetCost: 95,
    rewardScore: 52,
    rewardReputation: 7,
    rewardBudget: 60,
    acceptNote: 'Osiloskop ekranında canlı akorları gören öğrenciler bayıldı!',
    rejectNote: 'Akustik buluşmayı başka haftaya bırakıp teklifi kapattınız.',
  },
  {
    id: 'prop_eco_solar',
    partnerClub: 'Çevre ve Sürdürülebilirlik Kulübü',
    title: 'Güneş Enerjili Mini Araba Yarışı',
    description:
      'Atık karton ve güneş panelleriyle en hızlı mini aracı tasarlayan takımlara ödül verelim.',
    energyCost: 26,
    budgetCost: 115,
    rewardScore: 56,
    rewardReputation: 8,
    rewardBudget: 100,
    acceptNote: 'Güneşli havada mini araçlar kampüs yolunda kapıştı, yerel basına bile çıktınız!',
    rejectNote: 'Çevre kulübüne bol şans dileyip bu hafta pas geçtiniz.',
  },
  {
    id: 'prop_math_pi_day',
    partnerClub: 'Matematik Kulübü',
    title: 'Büyük Denklem & Mantık Düellosu',
    description:
      '“Fizikçiler mi pi’yi 3 alır, matematikçiler mi fazla teorik?” dostluk temalı eğlenceli bilgi yarışı.',
    energyCost: 20,
    budgetCost: 70,
    rewardScore: 45,
    rewardReputation: 6,
    acceptNote: 'Pi = 3 şakaları havada uçuştu, iki bölüm yıllar sonra kenetlendi!',
    rejectNote: 'Matematikçilere selam gönderip düelloyu ertelediniz.',
  },
  {
    id: 'prop_chess_strategy',
    partnerClub: 'Marmara Satranç Kulübü',
    title: 'Kuantum Satranç & Çay Turnuvası',
    description:
      'Taşların süperpozisyon kurallarıyla oynandığı eğlenceli bir hızlı satranç akşamı düzenleyelim.',
    energyCost: 18,
    budgetCost: 55,
    rewardScore: 40,
    rewardReputation: 5,
    acceptNote: 'Hem at hem fil olan taşlar herkesin beynini yaktı ama kahkaha hiç dinmedi!',
    rejectNote: 'Bu hafta turnuva için vakit bulamadığınızı ilettiniz.',
  },
  {
    id: 'prop_entrepreneur_edtech',
    partnerClub: 'Girişimcilik Kulübü',
    title: 'Eğitim Teknolojileri Fikir Kampı',
    description:
      'Fizik deneylerini telefona taşıyacak girişim fikirleri için ortak mentorluk masası kuralım.',
    energyCost: 26,
    budgetCost: 100,
    rewardScore: 55,
    rewardReputation: 6,
    rewardBudget: 160,
    acceptNote: 'Sponsor melek yatırımcılar kulüp kasanıza güzel bir etkinlik katkısı bıraktı!',
    rejectNote: 'Pitch maratonunu şimdilik pas geçtiniz.',
  },
  {
    id: 'prop_outdoor_barometer',
    partnerClub: 'Doğa Sporları Kulübü',
    title: 'Aydos Tepesi Basınç & Yükseklik Yürüyüşü',
    description:
      'Doğa yürüyüşünde barometreyle irtifa ölçüp termodinamik pikniği yapalım!',
    energyCost: 28,
    budgetCost: 85,
    rewardScore: 50,
    rewardReputation: 7,
    acceptNote: 'Zirvede açık hava basıncını ölçtükten sonra sucuk-ekmek gibi giden sandviçler harikaydı!',
    rejectNote: 'Yürüyüş ekibine iyi parkurlar dileyip odada kaldınız.',
  },
  {
    id: 'prop_lit_asimov',
    partnerClub: 'Edebiyat ve Bilim Kurgu Kulübü',
    title: 'Isaac Asimov & Robot Yasaları Söyleşisi',
    description:
      'Bilim kurgu klasikleri üzerinden fizik yasaları, yapay zekâ ve etik üzerine keyifli bir okuma grubu.',
    energyCost: 18,
    budgetCost: 50,
    rewardScore: 39,
    rewardReputation: 6,
    acceptNote: 'Çay bardakları tükenene kadar Vakıf serisi ve termodinamik konuşuldu!',
    rejectNote: 'Okuma listesini kaydedip bu haftaki buluşmaya katılmadınız.',
  },
];

export const PARTNER_PROPOSAL_BY_ID: Record<string, PartnerProposalDef> = Object.fromEntries(
  PARTNER_CLUB_PROPOSALS.map((p) => [p.id, p])
);
