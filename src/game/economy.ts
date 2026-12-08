import { getShopItemById } from '../data/shopItems';
import { FurnitureItem, ResourceDelta, WeeklyBoardState } from '../types/game';
import { getRoomTierConfig } from './roomExpansion';

/**
 * Central economy, active room multiplier, inactivity penalty, and dynamic weekly upkeep rules
 * for Marmara Üniversitesi - Fizik Eğitim Kulübü.
 */

export const DEFAULT_ROOM_LEVEL = 1;
export const DEFAULT_BOARD_MEMBER_COUNT = 2;

export const BASE_WEEKLY_OPERATING_COST = 55; // Temel kulüp odası işletme & kırtasiye
export const COST_PER_EXTRA_ROOM_LEVEL = 35; // Oda genişletme seviyesi başına ek gider
export const COST_PER_BOARD_MEMBER = 10; // Masadaki YK üyesi başına haftalık çay/ikram gideri

export const INACTIVITY_REPUTATION_PENALTY = 8; // Boş hafta cezası (-%8 İtibar)
export const UNPAID_UPKEEP_REPUTATION_PENALTY = 3; // Sabit gider ödenemezse ek itibar kaybı

export const MAX_SCORE_MULTIPLIER_PCT = 140;
export const MAX_REPUTATION_MULTIPLIER_PCT = 110;

export interface WeeklyUpkeepBreakdown {
  roomLevel: number;
  boardMemberCount: number;
  baseOperatingCost: number;
  roomLevelCost: number;
  boardRefreshmentsCost: number;
  totalUpkeep: number;
}

/**
 * Dynamically calculates weekly fixed club room operating & refreshments expenses.
 * - Level 1 (6x6, 2 YK): 55 + 0 + 20 = 75₺/hafta
 * - Level 2 (8x8, 4 YK): 55 + 35 + 40 = 130₺/hafta
 * - Level 3 (10x10, 6 YK): 55 + 70 + 60 = 185₺/hafta
 */
export function calculateWeeklyUpkeep(params?: {
  roomLevel?: number;
  boardMemberCount?: number;
}): WeeklyUpkeepBreakdown {
  const roomLevel = Math.max(1, Math.floor(params?.roomLevel ?? DEFAULT_ROOM_LEVEL));
  const tierDefaultBoard = getRoomTierConfig(roomLevel).boardMemberCount;
  const boardMemberCount = Math.max(
    1,
    Math.floor(params?.boardMemberCount ?? tierDefaultBoard)
  );

  const baseOperatingCost = BASE_WEEKLY_OPERATING_COST;
  const roomLevelCost = (roomLevel - 1) * COST_PER_EXTRA_ROOM_LEVEL;
  const boardRefreshmentsCost = boardMemberCount * COST_PER_BOARD_MEMBER;
  const totalUpkeep = baseOperatingCost + roomLevelCost + boardRefreshmentsCost;

  return {
    roomLevel,
    boardMemberCount,
    baseOperatingCost,
    roomLevelCost,
    boardRefreshmentsCost,
    totalUpkeep,
  };
}

export interface RoomMultipliers {
  scoreMultiplierPct: number;
  reputationMultiplierPct: number;
  uniqueBoostItemCount: number;
  roomTierScoreBonusPct: number;
  roomTierReputationBonusPct: number;
}

/**
 * Computes active-action percentage multipliers from unique shop items placed in the room
 * (floor OR wall) PLUS permanent tier bonuses unlocked by expanding the club room!
 * Placed furniture NEVER produces passive weekly score; it multiplies active score & reputation
 * earned from secretariat tasks, board meetings, club events, and partner proposals.
 */
export function computeRoomMultipliers(
  furniture: FurnitureItem[],
  roomLevel?: number
): RoomMultipliers {
  const seenShopIds = new Set<string>();
  let scorePct = 0;
  let repPct = 0;

  for (const item of furniture) {
    if (seenShopIds.has(item.id)) continue;
    const def = getShopItemById(item.id);
    if (!def) continue;
    seenShopIds.add(item.id);
    scorePct += def.scoreMultiplierPct;
    repPct += def.reputationMultiplierPct;
  }

  const tierCfg = getRoomTierConfig(roomLevel);
  const roomTierScoreBonusPct = tierCfg.bonusScoreMultiplierPct;
  const roomTierReputationBonusPct = tierCfg.bonusReputationMultiplierPct;

  return {
    scoreMultiplierPct: Math.min(MAX_SCORE_MULTIPLIER_PCT, scorePct + roomTierScoreBonusPct),
    reputationMultiplierPct: Math.min(
      MAX_REPUTATION_MULTIPLIER_PCT,
      repPct + roomTierReputationBonusPct
    ),
    uniqueBoostItemCount: seenShopIds.size,
    roomTierScoreBonusPct,
    roomTierReputationBonusPct,
  };
}

export interface MultipliedDeltaResult {
  finalDeltas: ResourceDelta;
  bonusScore: number;
  bonusReputation: number;
  multipliers: RoomMultipliers;
}

/**
 * Applies room furniture & room-tier percentage multipliers ONLY to positive active score
 * and reputation gains. Penalties (negative deltas), zero values, budget, and energy are never inflated.
 */
export function applyActivityMultipliers(
  baseDeltas: ResourceDelta,
  furniture: FurnitureItem[],
  roomLevel?: number
): MultipliedDeltaResult {
  const multipliers = computeRoomMultipliers(furniture, roomLevel);
  const finalDeltas: ResourceDelta = { ...baseDeltas };
  let bonusScore = 0;
  let bonusReputation = 0;

  if (typeof baseDeltas.score === 'number' && baseDeltas.score > 0 && multipliers.scoreMultiplierPct > 0) {
    const rawBonus = (baseDeltas.score * multipliers.scoreMultiplierPct) / 100;
    bonusScore = Math.max(1, Math.round(rawBonus));
    finalDeltas.score = baseDeltas.score + bonusScore;
  }

  if (
    typeof baseDeltas.reputation === 'number' &&
    baseDeltas.reputation > 0 &&
    multipliers.reputationMultiplierPct > 0
  ) {
    const rawBonus = (baseDeltas.reputation * multipliers.reputationMultiplierPct) / 100;
    bonusReputation = rawBonus >= 0.35 ? Math.max(1, Math.round(rawBonus)) : 0;
    finalDeltas.reputation = baseDeltas.reputation + bonusReputation;
  }

  return {
    finalDeltas,
    bonusScore,
    bonusReputation,
    multipliers,
  };
}

/**
 * Returns true if the player actively completed at least one secretariat task,
 * hosted a club event, accepted a partner club proposal, or resolved the board meeting this week.
 */
export function wasWeekActive(board: WeeklyBoardState): boolean {
  const didTask = board.tasks.some((t) => t.completed);
  const didEvent = board.hostedEventIdsThisWeek.length > 0;
  const didProposal = board.proposals.some((p) => p.status === 'accepted');
  const didMeeting = board.meetingResolved;
  return didTask || didEvent || didProposal || didMeeting;
}
