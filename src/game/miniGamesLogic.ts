import {
  ActivityReportOutcome,
  ActivityReportTier,
  CampusSeason,
  FurnitureItem,
  GameState,
  PhotoMemory,
  PhotoSceneType,
  ResourceDelta,
  StageSpeechOutcome,
  StageSpeechTier,
} from '../types/game';
import { getWeekInfo } from './calendar';
import { applyActivityMultipliers } from './economy';
import { applyResourceDeltas } from './engine';

/* =========================================================================
 * 1. FAALİYET RAPORU MİNİ-OYUNU (Post-Meeting Official Report to Advisor)
 * ========================================================================= */

export const REPORT_TOTAL_LINES = 6;

export interface ReportLineSpec {
  id: string;
  sectionLabel: string;
  cleanText: string;
  scribbleText: string;
  /** Target center normalized in [0.18, 0.82] */
  targetCenter: number;
  /** Half-width of the green timing window normalized [0..1] */
  targetHalfWidth: number;
  /** Sweep speed in normalized units per second (oscillates 0 -> 1 -> 0) */
  speed: number;
}

const REPORT_LINE_TEMPLATES: Array<{
  sectionLabel: string;
  cleanText: string;
  scribbleText: string;
}> = [
  {
    sectionLabel: '1. Oturum Açılışı',
    cleanText: 'Yönetim kurulu salt çoğunlukla Göztepe kulüp odasında toplandı.',
    scribbleText: 'Yönetim kurulu salt çoğunluk... (mürekkep dağıldı!)',
  },
  {
    sectionLabel: '2. Gündem Özeti',
    cleanText: 'Haftalık kulüp kararları ve üye önerileri tek tek oylandı.',
    scribbleText: 'Haftalık gündem maddesi... (satır kaydı!)',
  },
  {
    sectionLabel: '3. Bütçe & Kasa',
    cleanText: 'Kulüp kasa dengesi ve sponsorluk kalemleri kayıt altına alındı.',
    scribbleText: 'Kasa fişleri karıştı... (üzeri çizildi!)',
  },
  {
    sectionLabel: '4. Akademik Uyum',
    cleanText: 'Fizik Eğitim Kulübü etkinlik takvimi ders programına göre düzenlendi.',
    scribbleText: 'Takvim tarihi yanlış yazıldı... (karalandı!)',
  },
  {
    sectionLabel: '5. Görev Dağılımı',
    cleanText: 'Kurul üyelerinin saha, afiş ve sekreterlik sorumlulukları onaylandı.',
    scribbleText: 'Görev listesi eksik kaldı... (çizik atıldı!)',
  },
  {
    sectionLabel: '6. Başkan İmzası',
    cleanText: 'Rapor danışman öğretim üyesinin onayına saygıyla arz olunur.',
    scribbleText: 'İmza mührü yamuk basıldı... (leke oldu!)',
  },
];

export function generateReportLines(rng: () => number = Math.random): ReportLineSpec[] {
  return REPORT_LINE_TEMPLATES.map((tpl, idx) => {
    const center = 0.24 + rng() * 0.52;
    // Slightly tighter & faster on later lines while remaining very fair on touch screens
    const targetHalfWidth = Math.max(0.11, 0.155 - idx * 0.008);
    const speed = 0.72 + idx * 0.095;
    return {
      id: `report_line_${idx + 1}`,
      sectionLabel: tpl.sectionLabel,
      cleanText: tpl.cleanText,
      scribbleText: tpl.scribbleText,
      targetCenter: Number(center.toFixed(3)),
      targetHalfWidth: Number(targetHalfWidth.toFixed(3)),
      speed: Number(speed.toFixed(3)),
    };
  });
}

export function evaluateReportLineHit(
  cursorPos: number,
  targetCenter: number,
  targetHalfWidth: number
): boolean {
  return Math.abs(cursorPos - targetCenter) <= targetHalfWidth;
}

export function computeActivityReportOutcome(
  hits: number,
  misses: number,
  furniture: FurnitureItem[],
  roomLevel?: number
): ActivityReportOutcome {
  const totalLines = Math.max(1, hits + misses);
  const clampedHits = Math.max(0, Math.min(totalLines, hits));
  const clampedMisses = totalLines - clampedHits;
  const errorPercent = Math.round((clampedMisses / totalLines) * 100);

  let tier: ActivityReportTier = 'flawed';
  let tierTitle = 'Hatalı Rapor';
  let stampText = 'DÜZELTME GEREKİR';
  let advisorComment =
    'Danışman Hoca kağıttaki karalamalara bakıp iç geçirdi: “Bir dahaki sefere daha özenli yazalım Başkan.”';
  let baseDeltas: ResourceDelta = { score: 4, reputation: -1 };

  if (errorPercent <= 17) {
    // 5/6 or 6/6 clean lines
    tier = 'perfect';
    tierTitle = 'Mükemmel Rapor';
    stampText = 'TAM ONAY · MÜKEMMEL';
    advisorComment =
      'Danışman Hoca raporu gülümseyerek imzaladı: “İmla tertemiz, mühür yerli yerinde! Örnek bir kulüp evrakı.”';
    baseDeltas = {
      score: errorPercent === 0 ? 22 : 17,
      reputation: errorPercent === 0 ? 4 : 3,
    };
  } else if (errorPercent <= 50) {
    // 3/6 or 4/6 clean lines
    tier = 'decent';
    tierTitle = 'İdare Eder';
    stampText = 'KABUL EDİLDİ';
    advisorComment =
      'Danışman Hoca birkaç çizik satırı düzeltti: “Ana noktalar anlaşılıyor, kabul ediyorum ama bir dahakine daha dikkatli!”';
    baseDeltas = {
      score: 11,
      reputation: 1,
    };
  }

  const multiplied = applyActivityMultipliers(baseDeltas, furniture, roomLevel);

  return {
    hits: clampedHits,
    misses: clampedMisses,
    totalLines,
    errorPercent,
    tier,
    tierTitle,
    stampText,
    advisorComment,
    deltas: multiplied.finalDeltas,
    bonusScore: multiplied.bonusScore,
    bonusReputation: multiplied.bonusReputation,
  };
}

export function applyActivityReportOutcome(
  state: GameState,
  outcome: ActivityReportOutcome
): GameState {
  return {
    ...state,
    resources: applyResourceDeltas(state.resources, outcome.deltas, false),
  };
}

/* =========================================================================
 * 2. SAHNE KONUŞMASI MİNİ-OYUNU (Podium Speech with Circular Timing Wheel)
 * ========================================================================= */

export const SPEECH_TOTAL_ROUNDS = 5;
export const SCHEDULED_SPEECH_WEEKS = [3, 9, 15, 21, 27] as const;

export function isScheduledSpeechWeek(week: number): boolean {
  return (SCHEDULED_SPEECH_WEEKS as readonly number[]).includes(week);
}

export interface SpeechRoundSpec {
  roundIndex: number;
  /** Start angle in degrees [0, 360) clockwise from 12 o'clock */
  targetStartDeg: number;
  /** Width of green target arc slice in degrees */
  targetArcDeg: number;
  /** Angular rotation speed in degrees/sec */
  speedDegPerSec: number;
  /** Speech cue line displayed while aiming */
  promptLine: string;
}

const SPEECH_PROMPT_LINES: string[] = [
  '“Hoş geldiniz Marmara Fizik ailesi! Bugün bilimin heyecanını paylaşıyoruz!”',
  '“Kuantumdan astronomiye her sorunun peşinden hep birlikte gidiyoruz!”',
  '“Göztepe Kampüsü’nde merak eden her öğrenciye kapımız sonuna kadar açık!”',
  '“Sıradaki deney ve projelerimizde hepinizin imzası olacak!”',
  '“Alkışlarınız ve enerjiniz için sonsuz teşekkürler — yaşasın Fizik Eğitim Kulübü!”',
];

export function normalizeAngleDeg(deg: number): number {
  const mod = deg % 360;
  return mod < 0 ? mod + 360 : mod;
}

export function isAngleInTargetArc(
  angleDeg: number,
  targetStartDeg: number,
  targetArcDeg: number
): boolean {
  const a = normalizeAngleDeg(angleDeg);
  const start = normalizeAngleDeg(targetStartDeg);
  const diff = normalizeAngleDeg(a - start);
  return diff <= targetArcDeg;
}

export function generateSpeechRounds(rng: () => number = Math.random): SpeechRoundSpec[] {
  return Array.from({ length: SPEECH_TOTAL_ROUNDS }, (_, idx) => {
    // Keep target slice clearly visible and slightly narrower each round (40° -> 30°)
    const targetArcDeg = Math.max(30, 42 - idx * 3);
    const targetStartDeg = Math.round(rng() * 360) % 360;
    const speedDegPerSec = 148 + idx * 20;
    return {
      roundIndex: idx,
      targetStartDeg,
      targetArcDeg,
      speedDegPerSec,
      promptLine: SPEECH_PROMPT_LINES[idx % SPEECH_PROMPT_LINES.length],
    };
  });
}

export function computeStageSpeechOutcome(
  hits: number,
  totalRounds: number,
  furniture: FurnitureItem[],
  roomLevel?: number
): StageSpeechOutcome {
  const safeTotal = Math.max(1, totalRounds);
  const clampedHits = Math.max(0, Math.min(safeTotal, hits));
  const accuracyPercent = Math.round((clampedHits / safeTotal) * 100);

  let tier: StageSpeechTier = 'awkward';
  let tierTitle = 'Kem Küm & Sessizlik...';
  let audienceVerdict =
    'Mikrofon hafifçe öttü, birkaç öksürük duyuldu ama ön sıradaki arkadaşların yine de moral alkışı yaptı.';
  let baseDeltas: ResourceDelta = { score: 4, reputation: -2 };

  if (clampedHits >= safeTotal) {
    tier = 'ovation';
    tierTitle = 'Ayakta Alkış & Kalpler!';
    audienceVerdict =
      'Bütün amfi ayağa kalkıp dakikalarca alkışladı! Öğrenciler telefonlarıyla konuşmanı kaydetti, kulübe yeni üye akını başladı!';
    baseDeltas = { score: 30, reputation: 6 };
  } else if (clampedHits >= safeTotal - 1) {
    tier = 'applause';
    tierTitle = 'Coşkulu Alkış!';
    audienceVerdict =
      'Vurguların tam yerindeydi! Salon büyük bir coşkuyla alkışladı ve üyeler kulüple gurur duydu.';
    baseDeltas = { score: 22, reputation: 4 };
  } else if (clampedHits >= Math.ceil(safeTotal / 2)) {
    tier = 'mixed';
    tierTitle = 'Samimi Bir Konuşma';
    audienceVerdict =
      'Birkaç yerde nefesin kesilse de esprilerinle toparladın; salondan sıcak alkışlar yükseldi.';
    baseDeltas = { score: 13, reputation: 2 };
  }

  const multiplied = applyActivityMultipliers(baseDeltas, furniture, roomLevel);

  return {
    hits: clampedHits,
    totalRounds: safeTotal,
    accuracyPercent,
    tier,
    tierTitle,
    audienceVerdict,
    deltas: multiplied.finalDeltas,
    bonusScore: multiplied.bonusScore,
    bonusReputation: multiplied.bonusReputation,
  };
}

export function applyStageSpeechOutcome(
  state: GameState,
  outcome: StageSpeechOutcome
): GameState {
  return {
    ...state,
    resources: applyResourceDeltas(state.resources, outcome.deltas, false),
  };
}

/* =========================================================================
 * 3. SOSYAL ETKİNLİKLERDEN PİXEL-ART HATIRA FOTOĞRAFLARI (POLAROID ALBUM)
 * ========================================================================= */

export const MAX_PHOTO_ALBUM_SIZE = 24;

export const PHOTO_SCENE_TYPES: readonly PhotoSceneType[] = [
  'selfie_club',
  'conference_hall',
  'garden_campus',
  'marmara_sign',
  'newyear_tree',
  'telescope_night',
] as const;

const CAPTION_BY_SCENE: Record<PhotoSceneType, string[]> = {
  selfie_club: [
    'Kulüp odasında etkinlik sonrası sıcacık bir yönetim kurulu özçekimi!',
    'Çaylar demlendi, kamera açıldı: Fizik Eğitim Kulübü gülümsüyor!',
  ],
  conference_hall: [
    'Amfi tıklım tıklım! Konuşma sonrası sahne önünden unutulmaz kare.',
    'Tahtada formüller, salonda alkışlar — harika bir akademik akşam!',
  ],
  garden_campus: [
    'Göztepe Kampüsü çimlerinde güneşli bir buluşma ve kampüs kedisi misafirimiz!',
    'Fakülte bahçesinde kahkahalarla dolu keyifli kulüp hatırası.',
  ],
  marmara_sign: [
    'Marmara Üniversitesi 1883 tabelası önünde gururlu kulüp fotoğrafımız!',
    '“Göztepe’de bilim bizden sorulur!” — kapı önünde toplu poz.',
  ],
  newyear_tree: [
    'Kış dönemi sürprizi: Işıl ışıl yılbaşı ağacı etrafında sıcacık kulüp gecesi!',
    'Yeni yıl dilekleri, hediye paketleri ve parlayan ışıklarla dolu harika anı!',
  ],
  telescope_night: [
    'Yıldızlı Göztepe gecesinde teleskop başında Ay kraterlerini izlerken!',
    'Termosta çay, gökyüzünde takımyıldızlar — büyüleyici bir gözlem gecesi!',
  ],
};

export function pickSceneForEvent(params: {
  eventId?: string;
  title?: string;
  season: CampusSeason;
  lastScene?: PhotoSceneType;
  rng?: () => number;
}): PhotoSceneType {
  const rng = params.rng ?? Math.random;
  const text = `${params.eventId ?? ''} ${params.title ?? ''}`.toLocaleLowerCase('tr-TR');

  if (text.includes('telescope') || text.includes('gözlem') || text.includes('yıldız') || text.includes('astronomi')) {
    return 'telescope_night';
  }
  if (params.season === 'winter' && rng() < 0.42 && params.lastScene !== 'newyear_tree') {
    return 'newyear_tree';
  }
  if (
    text.includes('seminer') ||
    text.includes('panel') ||
    text.includes('söyleşi') ||
    text.includes('cern') ||
    text.includes('kuantum')
  ) {
    return params.lastScene === 'conference_hall' ? 'marmara_sign' : 'conference_hall';
  }
  if (text.includes('bahçe') || text.includes('yürüyüş') || text.includes('güneş') || text.includes('açık hava')) {
    return 'garden_campus';
  }

  const candidates = PHOTO_SCENE_TYPES.filter((s) => s !== params.lastScene);
  const idx = Math.min(candidates.length - 1, Math.floor(rng() * candidates.length));
  return candidates[idx];
}

export function createEventPhotoMemory(
  params: {
    week: number;
    eventId?: string;
    title: string;
    sourceLabel: string;
    existingAlbum?: PhotoMemory[];
  },
  rng: () => number = Math.random
): PhotoMemory {
  const info = getWeekInfo(params.week);
  const lastScene = params.existingAlbum?.[0]?.sceneType;
  const sceneType = pickSceneForEvent({
    eventId: params.eventId,
    title: params.title,
    season: info.season,
    lastScene,
    rng,
  });
  const captions = CAPTION_BY_SCENE[sceneType];
  const caption = captions[Math.min(captions.length - 1, Math.floor(rng() * captions.length))];

  return {
    id: `photo_w${params.week}_${Math.floor(rng() * 1_000_000)}`,
    sceneType,
    title: params.title,
    caption,
    week: params.week,
    termLabel: `Hafta ${params.week} · ${info.term}`,
    sourceLabel: params.sourceLabel,
  };
}

export function createThrowbackPhotoMemory(
  week: number,
  existingAlbum: PhotoMemory[] = [],
  rng: () => number = Math.random
): PhotoMemory {
  const info = getWeekInfo(week);
  const lastScene = existingAlbum[0]?.sceneType;
  const candidates = PHOTO_SCENE_TYPES.filter((s) => s !== lastScene);
  const sceneType =
    info.season === 'winter' && lastScene !== 'newyear_tree' && rng() < 0.4
      ? 'newyear_tree'
      : candidates[Math.min(candidates.length - 1, Math.floor(rng() * candidates.length))];

  const titlesByScene: Record<PhotoSceneType, string> = {
    selfie_club: 'Kulüp Odasında Çay & Özçekim Molası',
    conference_hall: 'Haftanın Amfi Buluşmasından Kare',
    garden_campus: 'Göztepe Bahçesinde Kulüp Sohbeti',
    marmara_sign: 'Marmara 1883 Tabelası Önünde Hatıra',
    newyear_tree: 'Kış Şenliği & Yılbaşı Ağacı Hatırası',
    telescope_night: 'Kampüs Gökyüzü Gözlem Gecesi',
  };

  const captions = CAPTION_BY_SCENE[sceneType];
  const caption = captions[Math.min(captions.length - 1, Math.floor(rng() * captions.length))];

  return {
    id: `photo_tb_w${week}_${Math.floor(rng() * 1_000_000)}`,
    sceneType,
    title: titlesByScene[sceneType],
    caption,
    week,
    termLabel: `Hafta ${week} · ${info.term}`,
    sourceLabel: 'Üyelerden Gelen Hatıra',
  };
}

export function addPhotoToAlbum(state: GameState, photo: PhotoMemory): GameState {
  const existing = Array.isArray(state.photoAlbum) ? state.photoAlbum : [];
  if (existing.some((p) => p.id === photo.id)) {
    return state;
  }
  return {
    ...state,
    photoAlbum: [photo, ...existing].slice(0, MAX_PHOTO_ALBUM_SIZE),
  };
}
