import { ClubEventDef, EventRatingTier, PartnerProposalDef } from '../types/game';

/**
 * 12 club-hosted seminars, experiments, and workshops for Fizik Eğitim Kulübü.
 * Balanced investment loop: Major events require meaningful upfront club budget,
 * successful events earn a healthy sponsor profit to fund shop upgrades, while
 * failed events still lose significant cash and reputation.
 */
export const CLUB_EVENTS: ClubEventDef[] = [
  {
    id: 'quantum_talk',
    title: 'Kuantum Fiziği Söyleşisi',
    category: 'Söyleşi',
    description:
      '“Hem buradayım hem değilim” temalı, günlük hayattan örneklerle süslü yüksek enerjili kuantum akşamı.',
    energyCost: 32,
    budgetCost: 350,
    baseScore: 36,
    baseReputation: 4,
    sponsorPotential: 620,
    isMajor: true,
  },
  {
    id: 'telescope_night',
    title: 'Kampüste Teleskopla Gözlem Gecesi',
    category: 'Gözlem',
    description:
      'Göztepe çimlerinde termosta çay eşliğinde Ay kraterleri ve Jüpiter uyduları gözlemi.',
    energyCost: 34,
    budgetCost: 400,
    baseScore: 40,
    baseReputation: 5,
    sponsorPotential: 700,
    isMajor: true,
  },
  {
    id: 'liquid_nitrogen_show',
    title: 'Sıvı Azotlu Fizik Deneyleri',
    category: 'Deney',
    description:
      'Dondurulmuş güller, süperiletken mıknatıs havalanması ve kampüsü saran duman bulutları!',
    energyCost: 38,
    budgetCost: 540,
    baseScore: 52,
    baseReputation: 6,
    sponsorPotential: 940,
    isMajor: true,
  },
  {
    id: 'academic_career_talk',
    title: 'Akademisyenlerle Kariyer Söyleşisi',
    category: 'Söyleşi',
    description:
      'Fizik öğretmenliği, yüksek lisans ve yurt dışı doktora yollarını hocalarla samimi sohbetle keşfet.',
    energyCost: 24,
    budgetCost: 160,
    baseScore: 22,
    baseReputation: 3,
    sponsorPotential: 310,
    isMajor: false,
  },
  {
    id: 'scifi_movie_analysis',
    title: 'Bilim Kurgu Film Analizi',
    category: 'Seminer',
    description:
      'Interstellar ve Tenet sahnelerini tahtada kara delik denklemleriyle masaya yatırıyoruz!',
    energyCost: 22,
    budgetCost: 140,
    baseScore: 20,
    baseReputation: 2,
    sponsorPotential: 280,
    isMajor: false,
  },
  {
    id: 'olympiad_workshop',
    title: 'Fizik Olimpiyatı Hazırlık Atölyesi',
    category: 'Atölye',
    description:
      'Lise öğrencileri ve öğretmen adaylarıyla bol makaralı, sürtünmesiz düzlemli problem maratonu.',
    energyCost: 26,
    budgetCost: 190,
    baseScore: 26,
    baseReputation: 3,
    sponsorPotential: 360,
    isMajor: false,
  },
  {
    id: 'cern_live_seminar',
    title: 'CERN Parçacık Fiziği Canlı Bağlantısı',
    category: 'Seminer',
    description:
      'Cenevre’deki Türk araştırmacıyla canlı yayın bağlantısı ve Büyük Hadron Çarpıştırıcısı soru-cevap oturumu.',
    energyCost: 36,
    budgetCost: 460,
    baseScore: 48,
    baseReputation: 6,
    sponsorPotential: 820,
    isMajor: true,
  },
  {
    id: 'tesla_coil_demo',
    title: 'Tesla Bobini & Müzikli Kıvılcım Gösterisi',
    category: 'Deney',
    description:
      'Müzik ritmine göre kıvılcım çakan mini Tesla bobiniyle elektromanyetizmayı unutulmaz kıl!',
    energyCost: 36,
    budgetCost: 500,
    baseScore: 46,
    baseReputation: 5,
    sponsorPotential: 880,
    isMajor: true,
  },
  {
    id: 'optics_sundial_workshop',
    title: 'Optik & Güneş Saati Yapım Atölyesi',
    category: 'Atölye',
    description:
      'Mercekler, prizmalar ve karton gölge çubuklarıyla kendi taşınabilir güneş saatini tasarla.',
    energyCost: 22,
    budgetCost: 170,
    baseScore: 21,
    baseReputation: 3,
    sponsorPotential: 325,
    isMajor: false,
  },
  {
    id: 'black_holes_panel',
    title: 'Kara Delikler ve Görelilik Paneli',
    category: 'Seminer',
    description:
      'Zaman genişlemesi, olay ufku ve kütleçekim dalgaları üzerine dopdolu bir amfi buluşması.',
    energyCost: 30,
    budgetCost: 320,
    baseScore: 34,
    baseReputation: 4,
    sponsorPotential: 580,
    isMajor: true,
  },
  {
    id: 'stem_teaching_lab',
    title: 'STEM & Eğlenceli Fizik Öğretimi Çalıştayı',
    category: 'Atölye',
    description:
      'Ev malzemeleriyle sınıf içi deney seti tasarlayıp öğretmenlik pratiğine renk kat!',
    energyCost: 24,
    budgetCost: 200,
    baseScore: 25,
    baseReputation: 3,
    sponsorPotential: 375,
    isMajor: false,
  },
  {
    id: 'campus_physics_quiz',
    title: 'Kampüs Bilim & Fizik Quiz Gecesi',
    category: 'Yarışma',
    description:
      '4’erli takımlarla hızlı butonlu, bol kahkahalı ve kitap ödüllü genel bilim yarışması.',
    energyCost: 26,
    budgetCost: 230,
    baseScore: 29,
    baseReputation: 4,
    sponsorPotential: 430,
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
      text: 'Salon bomboştu ve mikrofon sürekli koptu; bu organizasyon kulübün adına pek yakışmadı.',
    },
    {
      author: 'Nisa (Fizik Öğrt. 4. Sınıf)',
      text: 'Duyuru zayıftı, bütçe boşa gitmiş gibi duruyordu. Daha iyi hazırlanmak şart!',
    },
    {
      author: 'Arda (Biyoloji 3. Sınıf)',
      text: 'Beklentimiz büyüktü ama yarım saat geç başladı ve salon dağıldı — kötü geçti.',
    },
  ],
};

/**
 * 12 joint event proposals from other Marmara Üniversitesi student clubs.
 * Shared expenses + joint sponsors make partnerships genuinely worthwhile for growing the club treasury.
 */
export const PARTNER_CLUB_PROPOSALS: PartnerProposalDef[] = [
  {
    id: 'prop_astronomy_eclipse',
    partnerClub: 'Marmara Astronomi Kulübü',
    title: 'Ortak Yıldız Haritası & Gökyüzü Gecesi',
    description:
      'Teleskoplar onlardan, optik anlatım ve sıcak çay bizden! Kampüs tepesinde ortak gözlem yapalım.',
    energyCost: 24,
    budgetCost: 130,
    rewardScore: 30,
    rewardReputation: 3,
    rewardBudget: 240,
    acceptNote: 'İki kulübün üyeleri çimlerde birleşti; ortak sponsor katkısı kasayı sevindirdi!',
    rejectNote: 'Nazikçe teşekkür edip başka bir aya sözleştiniz.',
  },
  {
    id: 'prop_robotics_arduino',
    partnerClub: 'Robotik ve Yapay Zeka Kulübü',
    title: 'Sensörlerle Fizik Deneyi Hackathonu',
    description:
      'Arduino ivmeölçer ve mesafe sensörleriyle serbest düşme verisi toplayan takımlar yarışsın.',
    energyCost: 28,
    budgetCost: 170,
    rewardScore: 36,
    rewardReputation: 4,
    rewardBudget: 330,
    acceptNote: 'Mühendislik ve fizikçiler harika uyum yakaladı, teknoloji sponsoru destek bıraktı!',
    rejectNote: 'Bu hafta program dolu olduğu için teklifi kibarca ertelediniz.',
  },
  {
    id: 'prop_cinema_scifi',
    partnerClub: 'Marmara Sinema Kulübü',
    title: 'Açık Hava Bilim Kurgu Gösterimi',
    description:
      'Onlar perde ve ses sistemini kuruyor; film sonunda biz “Bu sahne fiziksel olarak mümkün mü?” söyleşisi yapıyoruz.',
    energyCost: 20,
    budgetCost: 100,
    rewardScore: 24,
    rewardReputation: 3,
    rewardBudget: 195,
    acceptNote: 'Mısır kokusu eşliğinde görelilik tartıştınız; bilet katkıları kasaya geçti!',
    rejectNote: 'Sinema ekibine iyi gösterimler dileyip pas geçtiniz.',
  },
  {
    id: 'prop_photo_light',
    partnerClub: 'Fotoğrafçılık Kulübü',
    title: 'Işık, Prizma & Uzun Pozlama Sergisi',
    description:
      'Karanlık odada lazer kırınımı ve prizma renklerini fotoğraflayıp fakülte koridorunda sergileyelim.',
    energyCost: 22,
    budgetCost: 120,
    rewardScore: 27,
    rewardReputation: 3,
    rewardBudget: 215,
    acceptNote: 'Gökkuşağı kırınım kartpostalları koridorda kapışıldı!',
    rejectNote: 'Sergi fikrini not alıp bir sonraki döneme bıraktınız.',
  },
  {
    id: 'prop_theater_galileo',
    partnerClub: 'Marmara Tiyatro Kulübü',
    title: '“Galileo’nun Mahkemesi” Mini Sahne',
    description:
      'Bilim tarihinden esprili bir 20 dakikalık skeç sahneleyelim; fizik danışmanlığı sizden olsun!',
    energyCost: 22,
    budgetCost: 90,
    rewardScore: 25,
    rewardReputation: 3,
    rewardBudget: 175,
    acceptNote: '“Yine de dönüyor!” repliğinde bütün salon ayakta alkışladı, çıkışta bağış toplandı!',
    rejectNote: 'Tiyatro ekibine prömiyerde başarılar dileyip reddettiniz.',
  },
  {
    id: 'prop_music_acoustics',
    partnerClub: 'Marmara Müzik Kulübü',
    title: 'Ses Dalgaları & Akustik Konser Atölyesi',
    description:
      'Gitar telleri ve rezonans borularıyla müziğin arkasındaki frekans matematiğini canlı çalarak anlatalım.',
    energyCost: 24,
    budgetCost: 130,
    rewardScore: 29,
    rewardReputation: 3,
    rewardBudget: 245,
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
    budgetCost: 150,
    rewardScore: 32,
    rewardReputation: 4,
    rewardBudget: 295,
    acceptNote: 'Güneşli havada mini araçlar kapıştı, sürdürülebilirlik sponsoru katkı bıraktı!',
    rejectNote: 'Çevre kulübüne bol şans dileyip bu hafta pas geçtiniz.',
  },
  {
    id: 'prop_math_pi_day',
    partnerClub: 'Matematik Kulübü',
    title: 'Büyük Denklem & Mantık Düellosu',
    description:
      '“Fizikçiler mi pi’yi 3 alır, matematikçiler mi fazla teorik?” dostluk temalı eğlenceli bilgi yarışı.',
    energyCost: 20,
    budgetCost: 95,
    rewardScore: 25,
    rewardReputation: 3,
    rewardBudget: 185,
    acceptNote: 'Pi = 3 şakaları havada uçuştu, ortak kermes kasayı rahatlattı!',
    rejectNote: 'Matematikçilere selam gönderip düelloyu ertelediniz.',
  },
  {
    id: 'prop_chess_strategy',
    partnerClub: 'Marmara Satranç Kulübü',
    title: 'Kuantum Satranç & Çay Turnuvası',
    description:
      'Taşların süperpozisyon kurallarıyla oynandığı eğlenceli bir hızlı satranç akşamı düzenleyelim.',
    energyCost: 18,
    budgetCost: 80,
    rewardScore: 22,
    rewardReputation: 2,
    rewardBudget: 165,
    acceptNote: 'Turnuva katılım destekleri iki kulübün de bütçesine ilaç gibi geldi!',
    rejectNote: 'Bu hafta turnuva için vakit bulamadığınızı ilettiniz.',
  },
  {
    id: 'prop_entrepreneur_edtech',
    partnerClub: 'Girişimcilik Kulübü',
    title: 'Eğitim Teknolojileri Fikir Kampı',
    description:
      'Fizik deneylerini telefona taşıyacak girişim fikirleri için ortak mentorluk masası kuralım.',
    energyCost: 26,
    budgetCost: 150,
    rewardScore: 31,
    rewardReputation: 3,
    rewardBudget: 350,
    acceptNote: 'Sponsor melek yatırımcılar kulüp kasanıza güçlü bir etkinlik katkısı bıraktı!',
    rejectNote: 'Pitch maratonunu şimdilik pas geçtiniz.',
  },
  {
    id: 'prop_outdoor_barometer',
    partnerClub: 'Doğa Sporları Kulübü',
    title: 'Aydos Tepesi Basınç & Yükseklik Yürüyüşü',
    description:
      'Doğa yürüyüşünde barometreyle irtifa ölçüp termodinamik pikniği yapalım!',
    energyCost: 28,
    budgetCost: 120,
    rewardScore: 28,
    rewardReputation: 3,
    rewardBudget: 220,
    acceptNote: 'Zirvede açık hava basıncını ölçtükten sonra ortak gezi geliri bütçeye aktarıldı!',
    rejectNote: 'Yürüyüş ekibine iyi parkurlar dileyip odada kaldınız.',
  },
  {
    id: 'prop_lit_asimov',
    partnerClub: 'Edebiyat ve Bilim Kurgu Kulübü',
    title: 'Isaac Asimov & Robot Yasaları Söyleşisi',
    description:
      'Bilim kurgu klasikleri üzerinden fizik yasaları, yapay zekâ ve etik üzerine keyifli bir okuma grubu.',
    energyCost: 18,
    budgetCost: 85,
    rewardScore: 22,
    rewardReputation: 3,
    rewardBudget: 170,
    acceptNote: 'Kitabevi sponsorluğuyla hem keyifli söyleşi oldu hem kasa kazandı!',
    rejectNote: 'Okuma listesini kaydedip bu haftaki buluşmaya katılmadınız.',
  },
];

export const PARTNER_PROPOSAL_BY_ID: Record<string, PartnerProposalDef> = Object.fromEntries(
  PARTNER_CLUB_PROPOSALS.map((p) => [p.id, p])
);
