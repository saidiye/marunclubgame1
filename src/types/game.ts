export type AcademicTerm = 'Güz Dönemi' | 'Bahar Dönemi';

export type WeekSpecialType = 'normal' | 'opening' | 'midterm' | 'final';

export type CampusSeason = 'autumn' | 'winter' | 'spring';

export interface WeekInfo {
  week: number;
  totalWeeks: number;
  term: AcademicTerm;
  termWeek: number;
  specialType: WeekSpecialType;
  specialLabel: string | null;
  season: CampusSeason;
}

export interface Resources {
  score: number;
  budget: number; // TL
  reputation: number; // 0 - 100 (%)
  energy: number; // 0 - 100
  maxEnergy: number;
}

export interface ResourceDelta {
  score?: number;
  budget?: number;
  reputation?: number;
  energy?: number;
}

export interface GridCoord {
  col: number; // 0..5 (left-back to right-front axis)
  row: number; // 0..5 (right-back to left-front axis)
}

export type FurniturePlacementType = 'floor' | 'wall-left' | 'wall-right';

export type StarterFurnitureId =
  | 'old_desk'
  | 'wooden_chair'
  | 'corkboard'
  | 'campus_window'
  | 'potted_plant';

export type ShopItemId =
  // Zemin Eşyaları (classic floor items)
  | 'office_chair'
  | 'gaming_chair'
  | 'meeting_table'
  | 'club_pouf'
  | 'desktop_pc'
  | 'dual_monitor'
  | 'smart_board'
  | 'grumpy_printer'
  | 'water_dispenser'
  | 'coffee_machine'
  | 'tea_samovar'
  | 'mini_fridge'
  | 'newton_cradle'
  | 'schrodinger_box'
  | 'einstein_bust'
  | 'corner_cactus'
  | 'disco_ball'
  // Duvar Dekorları & Lambalar
  | 'physics_chalkboard'
  | 'einstein_portrait'
  | 'newton_portrait'
  | 'solar_system_poster'
  | 'wall_sconce_lamp'
  | 'corner_floor_lamp'
  | 'desk_lamp_stand'
  // Marmara Özel
  | 'marmara_wall_banner'
  | 'marmara_desk_flag'
  | 'marmara_club_rug'
  | 'marmara_mug_shelf'
  | 'marmara_tshirt_stand'
  // Yeni Yıl Temalı
  | 'newyear_tree'
  | 'newyear_string_lights'
  | 'newyear_wreath'
  | 'newyear_snowglobe'
  | 'newyear_gift_boxes';

export type FurnitureId = StarterFurnitureId | ShopItemId;

export type ShopCategory = 'floor' | 'wall_lamps' | 'marmara' | 'newyear';

export type ItemPlacementKind = 'floor' | 'wall';

export interface ShopItemDefinition {
  id: ShopItemId;
  name: string;
  category: ShopCategory;
  /** Whether this item mounts on the back walls or sits on the floor grid */
  placementKind?: ItemPlacementKind;
  price: number;
  minScore: number;
  /** Instant purchase bonus (0 under active-multiplier economy) */
  scoreBonus: number;
  reputationBonus: number;
  /** Percentage bonus added to actively earned score when placed in the club room */
  scoreMultiplierPct: number;
  /** Percentage bonus added to actively earned reputation when placed in the club room */
  reputationMultiplierPct: number;
  description: string;
  walkable?: boolean;
  isSeat?: boolean;
  isRug?: boolean;
  emitsWarmGlow?: boolean;
  quotes: string[];
}

export interface InventoryEntry {
  instanceId: string;
  itemId: FurnitureId;
}

export interface FurnitureItem {
  /** Unique instance ID for moving/storing items cleanly */
  instanceId: string;
  id: FurnitureId;
  name: string;
  placement: FurniturePlacementType;
  coord: GridCoord;
  /** Tiles occupied on the 6x6 floor grid (empty for wall-mounted items) */
  footprint: GridCoord[];
  /** Whether the president can sit/stand on this tile */
  walkable: boolean;
  /** Whether this is the seat target for sitting animation */
  isSeat?: boolean;
  /** Whether the item can be moved/stored in Edit Mode (false for fixed architectural walls/window) */
  editable?: boolean;
  quotes: string[];
}

export interface WeeklyEvent {
  id: string;
  title: string;
  newsText: string;
  deltas: ResourceDelta;
  tag: 'normal' | 'midterm' | 'final' | 'opening' | 'warning';
}

export interface WeekHistoryEntry {
  week: number;
  eventId: string;
  title: string;
  deltas: ResourceDelta;
}

export interface FloatingTextItem {
  id: string;
  text: string;
  color: string;
  xPercent: number;
  yPercent: number;
}

export interface ActiveSpeechBubble {
  id: string;
  speaker: string;
  text: string;
  /** Normalized 0..100 coordinates inside the canvas container */
  xPercent: number;
  yPercent: number;
}

export type NavTabId = 'room' | 'tasks' | 'meeting' | 'shop' | 'leaderboard';

export type YearGrade = 'S' | 'A' | 'B' | 'C';

export interface YearSummary {
  grade: YearGrade;
  gradeTitle: string;
  gradeComment: string;
  presidentArchetype: string;
  presidentArchetypeDesc: string;
  finalScore: number;
  finalBudget: number;
  finalReputation: number;
  weeksCompleted: number;
  tasksCompleted: number;
  eventsHosted: number;
  proposalsAccepted: number;
  meetingsHeld: number;
  bestWeek: WeekHistoryEntry | null;
  totalBudgetChange: number;
}

export interface ClubIdentity {
  university: string;
  campus: string;
  clubName: string;
  presidentTitle: string;
  presidentName: string;
}

export type HairStyleId = 'short' | 'long' | 'curly' | 'bun' | 'messy' | 'beanie';

export type OutfitStyleId = 'hoodie' | 'shirt' | 'sweater' | 'jacket' | 'tshirt' | 'labcoat';

export type AccessoryId =
  | 'none'
  | 'round_glasses'
  | 'square_glasses'
  | 'sunglasses'
  | 'headphones';

export interface CharacterAppearance {
  skinColor: string;
  hairStyle: HairStyleId;
  hairColor: string;
  outfitStyle: OutfitStyleId;
  outfitColor: string;
  accessory: AccessoryId;
}

export interface UserProfile {
  usernameKey: string;
  displayName: string;
  pin: string;
  appearance: CharacterAppearance;
  gameState: GameState;
  createdAt: string;
  updatedAt: string;
}

export type AppScreen = 'login' | 'customize' | 'room';

/* --- STAGE 4: TASKS, EVENTS, PROPOSALS & BOARD MEETINGS --- */

export interface SecretariatTaskDef {
  id: string;
  title: string;
  description: string;
  energyCost: number;
  budgetCost: number;
  urgent: boolean;
  missedRepPenalty: number;
  rewards: {
    score: number;
    budget?: number;
    reputation?: number;
  };
  completionNote: string;
}

export interface WeeklyTaskInstance {
  taskId: string;
  completed: boolean;
}

export type EventCategoryLabel = 'Seminer' | 'Deney' | 'Gözlem' | 'Atölye' | 'Söyleşi' | 'Yarışma';

export interface ClubEventDef {
  id: string;
  title: string;
  category: EventCategoryLabel;
  description: string;
  energyCost: number;
  budgetCost: number;
  baseScore: number;
  baseReputation: number;
  sponsorPotential: number;
  isMajor: boolean;
}

export type EventRatingTier = 'legendary' | 'loved' | 'decent' | 'underwhelming';

export interface PartnerProposalDef {
  id: string;
  partnerClub: string;
  title: string;
  description: string;
  energyCost: number;
  budgetCost: number;
  rewardScore: number;
  rewardReputation: number;
  rewardBudget?: number;
  acceptNote: string;
  rejectNote: string;
}

export interface WeeklyProposalInstance {
  proposalId: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export type MeetingRiskLevel = 'high' | 'medium' | 'safe';

export interface MeetingOptionDef {
  id: string;
  riskLevel: MeetingRiskLevel;
  label: string;
  summary: string;
  /** Failure probability 0..100 (0 means guaranteed safe outcome) */
  riskPercent: number;
  successTitle: string;
  successStory: string;
  successDeltas: ResourceDelta;
  failTitle: string;
  failStory: string;
  failDeltas: ResourceDelta;
}

export interface MeetingScenarioDef {
  id: string;
  title: string;
  presenter: string;
  context: string;
  options: [MeetingOptionDef, MeetingOptionDef, MeetingOptionDef];
}

export interface WeeklyBoardState {
  tasks: WeeklyTaskInstance[];
  hostedEventIdsThisWeek: string[];
  proposals: WeeklyProposalInstance[];
  meetingScenarioId: string;
  meetingResolved: boolean;
  meetingChosenOptionId: string | null;
  meetingOutcomePositive: boolean | null;
}

export interface CareerStats {
  tasksCompleted: number;
  urgentMissed: number;
  eventsHosted: number;
  proposalsAccepted: number;
  meetingsHeld: number;
  highRiskWins: number;
  inactiveWeeks?: number;
}

export interface ActionResultPayload {
  kind: 'event' | 'meeting' | 'proposal';
  title: string;
  subtitle: string;
  badgeText: string;
  badgeTone: 'gold' | 'green' | 'amber' | 'red' | 'blue';
  story: string;
  deltas: ResourceDelta;
  likeScore?: number;
  ratingTier?: EventRatingTier;
  studentQuote?: {
    author: string;
    text: string;
  };
  riskRollSummary?: string;
}

export type PhotoSceneType =
  | 'selfie_club'
  | 'conference_hall'
  | 'garden_campus'
  | 'marmara_sign'
  | 'newyear_tree'
  | 'telescope_night';

export interface PhotoMemory {
  id: string;
  sceneType: PhotoSceneType;
  title: string;
  caption: string;
  week: number;
  termLabel: string;
  sourceLabel: string;
}

export type ActivityReportTier = 'perfect' | 'decent' | 'flawed';

export interface ActivityReportOutcome {
  hits: number;
  misses: number;
  totalLines: number;
  errorPercent: number;
  tier: ActivityReportTier;
  tierTitle: string;
  stampText: string;
  advisorComment: string;
  deltas: ResourceDelta;
  bonusScore: number;
  bonusReputation: number;
}

export type StageSpeechTier = 'ovation' | 'applause' | 'mixed' | 'awkward';

export interface StageSpeechOutcome {
  hits: number;
  totalRounds: number;
  accuracyPercent: number;
  tier: StageSpeechTier;
  tierTitle: string;
  audienceVerdict: string;
  deltas: ResourceDelta;
  bonusScore: number;
  bonusReputation: number;
}

export interface GameState {
  phase: 'playing' | 'year_end';
  week: number;
  resources: Resources;
  /** Scales weekly fixed room operating upkeep as future room upgrades unlock */
  roomLevel?: number;
  /** Scales weekly board refreshments upkeep as future executive board expands */
  boardMemberCount?: number;
  furniture: FurnitureItem[];
  inventory: InventoryEntry[];
  purchasedItemIds: string[];
  lastEvent: WeeklyEvent;
  history: WeekHistoryEntry[];
  usedEventIds: string[];
  weeklyBoard: WeeklyBoardState;
  recentTaskIds: string[];
  recentProposalIds: string[];
  usedMeetingIds: string[];
  stats: CareerStats;
  yearSummary: YearSummary | null;
  /** Saved pixel-art Polaroid memories from club social events (defaults to [] for older saves) */
  photoAlbum?: PhotoMemory[];
}

