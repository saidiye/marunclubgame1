import { CharacterAppearance, GameState, GridCoord } from '../types/game';

/**
 * Tiered Club Room Expansion definitions (6x6 -> 8x8 -> 10x10),
 * central Executive Board Table geometry, animated board members, and wall mounting slots.
 */

export type RoomLevel = 1 | 2 | 3;

export interface BoardMemberSpec {
  id: string;
  name: string;
  role: string;
  /** Offset relative to central table origin (fractional grid coords) */
  col: number;
  row: number;
  facing: 'se' | 'sw' | 'ne' | 'nw';
  laptopOffsetCol: number;
  laptopOffsetRow: number;
  appearance: CharacterAppearance;
  quotes: string[];
}

export interface WallSlotSpec {
  id: string;
  wall: 'wall-left' | 'wall-right';
  coord: GridCoord;
  label: string;
}

export interface RoomTierConfig {
  level: RoomLevel;
  title: string;
  subtitle: string;
  gridSize: number;
  /** Logical canvas projection metrics for 320x240 room stage */
  tileW: number;
  tileH: number;
  originX: number;
  originY: number;
  wallHeight: number;
  spriteScale: number;
  price: number;
  minScore: number;
  boardMemberCount: number;
  /** Bonus active Score & Reputation multiplier unlocked by this room tier */
  bonusScoreMultiplierPct: number;
  bonusReputationMultiplierPct: number;
  /** Central Club Board Table occupied floor footprint */
  boardTableOrigin: GridCoord;
  boardTableCols: number;
  boardTableRows: number;
  boardMembers: BoardMemberSpec[];
  features: string[];
}

const BOARD_ROSTER: Omit<BoardMemberSpec, 'col' | 'row' | 'facing' | 'laptopOffsetCol' | 'laptopOffsetRow'>[] = [
  {
    id: 'yk_elif',
    name: 'Elif (Genel Sekreter)',
    role: 'Genel Sekreter',
    appearance: {
      skinColor: '#F3C6A5',
      hairStyle: 'bun',
      hairColor: '#3B2314',
      outfitStyle: 'sweater',
      outfitColor: '#1D4E89',
      accessory: 'round_glasses',
    },
    quotes: [
      'SKS dilekçelerinin hepsini PDF yapıp yedekledim Başkan!',
      'Yeni dönem etkinlik takvimi tıkır tıkır işliyor.',
    ],
  },
  {
    id: 'yk_kerem',
    name: 'Kerem (Sayman)',
    role: 'Sayman',
    appearance: {
      skinColor: '#E8B490',
      hairStyle: 'short',
      hairColor: '#1E1B18',
      outfitStyle: 'hoodie',
      outfitColor: '#2E6F40',
      accessory: 'none',
    },
    quotes: [
      'Kasa tablosu kuruşu kuruşuna tutuyor, çay fişleri dahil!',
      'Sponsorluk dosyasını güncelledim, bu dönem rekor kırarız.',
    ],
  },
  {
    id: 'yk_zeynep',
    name: 'Zeynep (Etkinlik Koord.)',
    role: 'Etkinlik Koordinatörü',
    appearance: {
      skinColor: '#FAD7BE',
      hairStyle: 'long',
      hairColor: '#6B3A1E',
      outfitStyle: 'jacket',
      outfitColor: '#B83B28',
      accessory: 'headphones',
    },
    quotes: [
      'Kuantum söyleşisi için hocalardan dönüş geldi, salon dolacak!',
      'Afiş tasarımlarına Marmara logosunu da ekledim.',
    ],
  },
  {
    id: 'yk_mert',
    name: 'Mert (Sosyal Medya)',
    role: 'Sosyal Medya',
    appearance: {
      skinColor: '#D69A72',
      hairStyle: 'curly',
      hairColor: '#261C15',
      outfitStyle: 'tshirt',
      outfitColor: '#D99404',
      accessory: 'square_glasses',
    },
    quotes: [
      'Instagram reels videosu Göztepe’de 4 bin izlenmeyi geçti!',
      'Yeni yıl kulüp odası turu için çekim planı hazır.',
    ],
  },
  {
    id: 'yk_selin',
    name: 'Selin (Deney & Lab)',
    role: 'Deney Sorumlusu',
    appearance: {
      skinColor: '#F3C6A5',
      hairStyle: 'messy',
      hairColor: '#A64B2A',
      outfitStyle: 'labcoat',
      outfitColor: '#E8EEF2',
      accessory: 'round_glasses',
    },
    quotes: [
      'Sıvı azot ve Tesla bobini güvenlik listesini çift kontrol ettim!',
      'Optik atölyesi için mercek seti kutuda hazır.',
    ],
  },
  {
    id: 'yk_arda',
    name: 'Arda (Sponsorluk)',
    role: 'Sponsorluk & Dış İlişkiler',
    appearance: {
      skinColor: '#E2AC86',
      hairStyle: 'beanie',
      hairColor: '#1E1B18',
      outfitStyle: 'shirt',
      outfitColor: '#5B3E96',
      accessory: 'none',
    },
    quotes: [
      'Diğer fakülte kulüpleri ortak seminer için sırada bekliyor!',
      'Teknopark sponsor görüşmesinden sıcak haberler var!',
    ],
  },
];

export const ROOM_TIERS: Record<RoomLevel, RoomTierConfig> = {
  1: {
    level: 1,
    title: 'Seviye 1 · Başlangıç Kulüp Odası',
    subtitle: '6x6 Klasik Göztepe Odası · Küçük YK Masası',
    gridSize: 6,
    tileW: 40,
    tileH: 20,
    originX: 160,
    originY: 92,
    wallHeight: 66,
    spriteScale: 1,
    price: 0,
    minScore: 0,
    boardMemberCount: 2,
    bonusScoreMultiplierPct: 0,
    bonusReputationMultiplierPct: 0,
    boardTableOrigin: { col: 2, row: 4 },
    boardTableCols: 2,
    boardTableRows: 1,
    boardMembers: [
      {
        ...BOARD_ROSTER[0],
        col: 2.35,
        row: 3.62,
        facing: 'sw',
        laptopOffsetCol: 2.45,
        laptopOffsetRow: 4.18,
      },
      {
        ...BOARD_ROSTER[1],
        col: 3.35,
        row: 3.62,
        facing: 'sw',
        laptopOffsetCol: 3.45,
        laptopOffsetRow: 4.18,
      },
    ],
    features: [
      '6x6 zemin alanı ve 6 duvar dekor slotu',
      '2 Yönetim Kurulu üyesi (ortak kulüp masası)',
      'Taban sabit gider: 75₺/hafta',
    ],
  },
  2: {
    level: 2,
    title: 'Seviye 2 · Geniş Kulüp Ofisi',
    subtitle: '8x8 Genişletilmiş Oda · 4 Kişilik YK Masası',
    gridSize: 8,
    tileW: 32,
    tileH: 16,
    originX: 160,
    originY: 86,
    wallHeight: 62,
    spriteScale: 0.88,
    price: 1800,
    minScore: 220,
    boardMemberCount: 4,
    bonusScoreMultiplierPct: 8,
    bonusReputationMultiplierPct: 6,
    boardTableOrigin: { col: 3, row: 3 },
    boardTableCols: 2,
    boardTableRows: 2,
    boardMembers: [
      {
        ...BOARD_ROSTER[0],
        col: 3.3,
        row: 2.75,
        facing: 'sw',
        laptopOffsetCol: 3.4,
        laptopOffsetRow: 3.25,
      },
      {
        ...BOARD_ROSTER[1],
        col: 4.35,
        row: 2.75,
        facing: 'sw',
        laptopOffsetCol: 4.4,
        laptopOffsetRow: 3.25,
      },
      {
        ...BOARD_ROSTER[2],
        col: 2.75,
        row: 4.15,
        facing: 'se',
        laptopOffsetCol: 3.25,
        laptopOffsetRow: 4.25,
      },
      {
        ...BOARD_ROSTER[3],
        col: 5.05,
        row: 4.1,
        facing: 'nw',
        laptopOffsetCol: 4.55,
        laptopOffsetRow: 4.25,
      },
    ],
    features: [
      '8x8 geniş zemin (64 kare) + 10 duvar dekor slotu',
      '4 Yönetim Kurulu üyesi dizüstü bilgisayar başında aktif çalışır',
      'Tüm etkinlik ve görevlere kalıcı +%8 Skor · +%6 İtibar çarpanı',
    ],
  },
  3: {
    level: 3,
    title: 'Seviye 3 · Büyük Merkez Konferans Odası',
    subtitle: '10x10 Kampüs Merkezi · 6 Kişilik Büyük YK Masası',
    gridSize: 10,
    tileW: 26,
    tileH: 13,
    originX: 160,
    originY: 82,
    wallHeight: 58,
    spriteScale: 0.78,
    price: 3400,
    minScore: 500,
    boardMemberCount: 6,
    bonusScoreMultiplierPct: 18,
    bonusReputationMultiplierPct: 12,
    boardTableOrigin: { col: 3, row: 4 },
    boardTableCols: 3,
    boardTableRows: 2,
    boardMembers: [
      {
        ...BOARD_ROSTER[0],
        col: 3.35,
        row: 3.7,
        facing: 'sw',
        laptopOffsetCol: 3.4,
        laptopOffsetRow: 4.2,
      },
      {
        ...BOARD_ROSTER[1],
        col: 4.45,
        row: 3.7,
        facing: 'sw',
        laptopOffsetCol: 4.5,
        laptopOffsetRow: 4.2,
      },
      {
        ...BOARD_ROSTER[2],
        col: 5.55,
        row: 3.7,
        facing: 'sw',
        laptopOffsetCol: 5.6,
        laptopOffsetRow: 4.2,
      },
      {
        ...BOARD_ROSTER[3],
        col: 2.75,
        row: 5.05,
        facing: 'se',
        laptopOffsetCol: 3.35,
        laptopOffsetRow: 5.2,
      },
      {
        ...BOARD_ROSTER[4],
        col: 4.5,
        row: 5.95,
        facing: 'ne',
        laptopOffsetCol: 4.55,
        laptopOffsetRow: 5.3,
      },
      {
        ...BOARD_ROSTER[5],
        col: 6.1,
        row: 5.05,
        facing: 'nw',
        laptopOffsetCol: 5.6,
        laptopOffsetRow: 5.2,
      },
    ],
    features: [
      '10x10 dev kulüp merkezi (100 kare) + 14 duvar dekor slotu',
      '6 Yönetim Kurulu üyesi tam kadro büyük masada çalışır',
      'Tüm etkinlik ve görevlere kalıcı +%18 Skor · +%12 İtibar çarpanı',
    ],
  },
};

export function normalizeRoomLevel(level?: number): RoomLevel {
  if (level === 3 || (typeof level === 'number' && level >= 3)) return 3;
  if (level === 2) return 2;
  return 1;
}

export function getRoomTierConfig(level?: number): RoomTierConfig {
  return ROOM_TIERS[normalizeRoomLevel(level)];
}

export function getRoomGridSize(level?: number): number {
  return getRoomTierConfig(level).gridSize;
}

/**
 * Returns all floor tiles occupied by the central Executive Board Table for a given room level.
 */
export function getBoardTableFootprint(level?: number): GridCoord[] {
  const cfg = getRoomTierConfig(level);
  const tiles: GridCoord[] = [];
  for (let dc = 0; dc < cfg.boardTableCols; dc++) {
    for (let dr = 0; dr < cfg.boardTableRows; dr++) {
      tiles.push({
        col: cfg.boardTableOrigin.col + dc,
        row: cfg.boardTableOrigin.row + dr,
      });
    }
  }
  return tiles;
}

/**
 * Returns all mountable Wall Decor slots on both back walls for the given room level.
 * Avoids fixed architectural elements:
 * - Left wall: Campus Window occupies rows 1..3
 * - Right wall: Marmara University Wall Plaque (col 1) & Corkboard (cols 2..3)
 */
export function getAvailableWallSlots(level?: number): WallSlotSpec[] {
  const gridSize = getRoomGridSize(level);
  const slots: WallSlotSpec[] = [];

  // Left back wall (col = 0, row = 0 and row = 4..gridSize-1)
  slots.push({
    id: 'wall-left_0_0',
    wall: 'wall-left',
    coord: { col: 0, row: 0 },
    label: 'Sol Duvar #1',
  });
  let leftIdx = 2;
  for (let row = 4; row < gridSize; row++) {
    slots.push({
      id: `wall-left_0_${row}`,
      wall: 'wall-left',
      coord: { col: 0, row },
      label: `Sol Duvar #${leftIdx}`,
    });
    leftIdx++;
  }

  // Right back wall (row = 0, col = 0 and col = 4..gridSize-1)
  slots.push({
    id: 'wall-right_0_0',
    wall: 'wall-right',
    coord: { col: 0, row: 0 },
    label: 'Sağ Duvar #1',
  });
  let rightIdx = 2;
  for (let col = 4; col < gridSize; col++) {
    slots.push({
      id: `wall-right_${col}_0`,
      wall: 'wall-right',
      coord: { col, row: 0 },
      label: `Sağ Duvar #${rightIdx}`,
    });
    rightIdx++;
  }

  return slots;
}

export interface RoomUpgradeEligibility {
  canUpgrade: boolean;
  reason: 'already_owned' | 'requires_previous' | 'locked_score' | 'insufficient_budget' | null;
}

export function getRoomUpgradeEligibility(
  state: GameState,
  targetLevel: RoomLevel
): RoomUpgradeEligibility {
  const current = normalizeRoomLevel(state.roomLevel);
  if (targetLevel <= current) {
    return { canUpgrade: false, reason: 'already_owned' };
  }
  if (targetLevel > current + 1) {
    return { canUpgrade: false, reason: 'requires_previous' };
  }
  const cfg = ROOM_TIERS[targetLevel];
  if (state.resources.score < cfg.minScore) {
    return { canUpgrade: false, reason: 'locked_score' };
  }
  if (state.resources.budget < cfg.price) {
    return { canUpgrade: false, reason: 'insufficient_budget' };
  }
  return { canUpgrade: true, reason: null };
}
