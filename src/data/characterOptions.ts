import {
  AccessoryId,
  CharacterAppearance,
  HairStyleId,
  OutfitStyleId,
} from '../types/game';

export interface SwatchOption {
  id: string;
  label: string;
  hex: string;
  shade: string;
}

export interface StyleOption<T extends string> {
  id: T;
  label: string;
}

export const SKIN_TONES: SwatchOption[] = [
  { id: 'porcelain', label: 'Açık', hex: '#FCE0C8', shade: '#E6BC9A' },
  { id: 'fair', label: 'Buğday', hex: '#F3C59F', shade: '#D6A178' },
  { id: 'warm', label: 'Sıcak Bej', hex: '#E1A97E', shade: '#C0865B' },
  { id: 'tan', label: 'Bronz', hex: '#C68658', shade: '#A1673D' },
  { id: 'deep', label: 'Esmer', hex: '#9A603B', shade: '#784627' },
  { id: 'espresso', label: 'Koyu', hex: '#6E4026', shade: '#4E2B18' },
];

export const HAIR_STYLES: StyleOption<HairStyleId>[] = [
  { id: 'short', label: 'Kısa' },
  { id: 'long', label: 'Uzun' },
  { id: 'curly', label: 'Kıvırcık' },
  { id: 'bun', label: 'Topuz' },
  { id: 'messy', label: 'Dağınık' },
  { id: 'beanie', label: 'Bere' },
];

export const HAIR_COLORS: SwatchOption[] = [
  { id: 'black', label: 'Siyah', hex: '#231B1A', shade: '#3D302E' },
  { id: 'brown', label: 'Kahve', hex: '#4B2E1E', shade: '#6A442E' },
  { id: 'chestnut', label: 'Kumral', hex: '#7C4E2D', shade: '#9E683E' },
  { id: 'blonde', label: 'Sarı', hex: '#D9A74A', shade: '#F0C76E' },
  { id: 'ginger', label: 'Kızıl', hex: '#B44728', shade: '#D46442' },
  { id: 'navy', label: 'Lacivert', hex: '#203C66', shade: '#365D94' },
  { id: 'silver', label: 'Gümüş', hex: '#A7B1BC', shade: '#CFD8E3' },
];

export const OUTFIT_STYLES: StyleOption<OutfitStyleId>[] = [
  { id: 'hoodie', label: 'Hoodie' },
  { id: 'shirt', label: 'Gömlek' },
  { id: 'sweater', label: 'Kazak' },
  { id: 'jacket', label: 'Ceket' },
  { id: 'tshirt', label: 'Tişört' },
  { id: 'labcoat', label: 'Lab Önlüğü' },
];

export const OUTFIT_COLORS: SwatchOption[] = [
  { id: 'marmara_navy', label: 'Lacivert', hex: '#1D4E89', shade: '#2A67AD' },
  { id: 'bordeaux', label: 'Bordo', hex: '#8F2D3A', shade: '#B3404F' },
  { id: 'emerald', label: 'Zümrüt', hex: '#2D6E4E', shade: '#409168' },
  { id: 'mustard', label: 'Hardal', hex: '#C78A1B', shade: '#E4A832' },
  { id: 'charcoal', label: 'Antrasit', hex: '#3D424A', shade: '#58606B' },
  { id: 'plum', label: 'Mor', hex: '#5D3B7A', shade: '#7B529E' },
  { id: 'teal', label: 'Turkuaz', hex: '#1F7A8C', shade: '#329CB0' },
];

export const ACCESSORY_OPTIONS: StyleOption<AccessoryId>[] = [
  { id: 'none', label: 'Yok' },
  { id: 'round_glasses', label: 'Yuvarlak Gözlük' },
  { id: 'square_glasses', label: 'Kare Gözlük' },
  { id: 'sunglasses', label: 'Güneş Gözlüğü' },
  { id: 'headphones', label: 'Kulaklık' },
];

export const DEFAULT_CHARACTER_APPEARANCE: CharacterAppearance = {
  skinColor: SKIN_TONES[1].hex,
  hairStyle: 'short',
  hairColor: HAIR_COLORS[1].hex,
  outfitStyle: 'hoodie',
  outfitColor: OUTFIT_COLORS[0].hex,
  accessory: 'none',
};

export function createRandomAppearance(rng: () => number = Math.random): CharacterAppearance {
  const pick = <T,>(arr: T[]): T => arr[Math.min(arr.length - 1, Math.floor(rng() * arr.length))];
  return {
    skinColor: pick(SKIN_TONES).hex,
    hairStyle: pick(HAIR_STYLES).id,
    hairColor: pick(HAIR_COLORS).hex,
    outfitStyle: pick(OUTFIT_STYLES).id,
    outfitColor: pick(OUTFIT_COLORS).hex,
    accessory: pick(ACCESSORY_OPTIONS).id,
  };
}
