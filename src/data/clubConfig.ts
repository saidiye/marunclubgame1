import { ClubIdentity, Resources } from '../types/game';

/**
 * Central club configuration.
 * Stage 2 (Login & Character Customization) will hydrate these values dynamically.
 */
export const DEFAULT_CLUB_IDENTITY: ClubIdentity = {
  university: 'Marmara Üniversitesi',
  campus: 'Göztepe Kampüsü',
  clubName: 'Fizik Eğitim Kulübü',
  presidentTitle: 'Kulüp Başkanı',
  presidentName: 'Başkan',
};

export const INITIAL_RESOURCES: Resources = {
  score: 120,
  budget: 1250,
  reputation: 45,
  energy: 100,
  maxEnergy: 100,
};

export const GRID_SIZE = 6;
export const TOTAL_ACADEMIC_WEEKS = 30;

export const PRESIDENT_QUOTES: string[] = [
  'Başkan olmak zor iş, hele çay soğuyunca termodinamik çöker!',
  'Fizik Eğitim Kulübü bu dönem Göztepe’de ışık hızında büyüyecek!',
  'SKS’ye dilekçe verirken ıslak imza şart, unutma.',
  'Bu oda küçük ama enerjimiz parçacık hızlandırıcıdan büyük!',
  'Yeni üyeler gelmeden şu masayı biraz toparlasak iyi olur.',
  'Vize haftası yaklaşırken kulüp çay ocağı tam kapasite çalışır.',
  'Tıkla bakalım, kulüp başkanının kinetik enerjisi artıyor!',
];
