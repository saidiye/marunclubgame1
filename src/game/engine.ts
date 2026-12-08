import { INITIAL_RESOURCES, TOTAL_ACADEMIC_WEEKS } from '../data/clubConfig';
import { STARTER_FURNITURE } from '../data/furnitureCatalog';
import {
  FINAL_EVENTS,
  MIDTERM_EVENTS,
  NORMAL_WEEKLY_EVENTS,
  OPENING_EVENT,
} from '../data/weeklyEvents';
import {
  CareerStats,
  GameState,
  ResourceDelta,
  Resources,
  WeekHistoryEntry,
  WeeklyEvent,
  YearGrade,
  YearSummary,
} from '../types/game';
import {
  FALL_FINAL_WEEK,
  FALL_MIDTERM_WEEK,
  SPRING_FINAL_WEEK,
  SPRING_MIDTERM_WEEK,
} from './calendar';
import {
  calculateWeeklyUpkeep,
  DEFAULT_BOARD_MEMBER_COUNT,
  DEFAULT_ROOM_LEVEL,
  INACTIVITY_REPUTATION_PENALTY,
  UNPAID_UPKEEP_REPUTATION_PENALTY,
  wasWeekActive,
} from './economy';
import {
  computePresidentArchetype,
  createInitialCareerStats,
  generateWeeklyBoard,
  getMissedUrgentTasksPenalty,
} from './stage4Logic';

export function clampResources(res: Resources): Resources {
  return {
    score: Math.max(0, Math.round(res.score)),
    budget: Math.max(0, Math.round(res.budget)),
    reputation: Math.max(0, Math.min(100, Math.round(res.reputation))),
    energy: Math.max(0, Math.min(res.maxEnergy, Math.round(res.energy))),
    maxEnergy: res.maxEnergy,
  };
}

export function applyResourceDeltas(
  current: Resources,
  deltas: ResourceDelta,
  refillEnergy = false
): Resources {
  const nextBudget = Math.max(0, current.budget + (deltas.budget ?? 0));
  return clampResources({
    score: current.score + (deltas.score ?? 0),
    budget: nextBudget,
    reputation: current.reputation + (deltas.reputation ?? 0),
    energy: refillEnergy ? current.maxEnergy : current.energy + (deltas.energy ?? 0),
    maxEnergy: current.maxEnergy,
  });
}

export function createInitialGameState(rng: () => number = Math.random): GameState {
  const initialBoard = generateWeeklyBoard(1, [], [], [], rng);
  return {
    phase: 'playing',
    week: 1,
    resources: { ...INITIAL_RESOURCES },
    roomLevel: DEFAULT_ROOM_LEVEL,
    boardMemberCount: DEFAULT_BOARD_MEMBER_COUNT,
    furniture: STARTER_FURNITURE.map((item) => ({
      ...item,
      coord: { ...item.coord },
      footprint: item.footprint.map((tile) => ({ ...tile })),
      quotes: [...item.quotes],
    })),
    inventory: [],
    purchasedItemIds: [],
    lastEvent: OPENING_EVENT,
    history: [],
    usedEventIds: [],
    weeklyBoard: initialBoard.board,
    recentTaskIds: initialBoard.nextRecentTaskIds,
    recentProposalIds: initialBoard.nextRecentProposalIds,
    usedMeetingIds: initialBoard.nextUsedMeetingIds,
    stats: createInitialCareerStats(),
    yearSummary: null,
    photoAlbum: [],
  };
}

export function pickWeeklyEvent(
  targetWeek: number,
  usedEventIds: string[],
  rng: () => number = Math.random
): WeeklyEvent {
  if (targetWeek === FALL_MIDTERM_WEEK) {
    return MIDTERM_EVENTS[0];
  }
  if (targetWeek === SPRING_MIDTERM_WEEK) {
    return MIDTERM_EVENTS[1];
  }
  if (targetWeek === FALL_FINAL_WEEK) {
    return FINAL_EVENTS[0];
  }
  if (targetWeek === SPRING_FINAL_WEEK) {
    return FINAL_EVENTS[1];
  }

  const unused = NORMAL_WEEKLY_EVENTS.filter((e) => !usedEventIds.includes(e.id));
  const pool = unused.length > 0 ? unused : NORMAL_WEEKLY_EVENTS;
  const idx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return pool[idx];
}

export function computeYearEndReport(
  resources: Resources,
  history: WeekHistoryEntry[],
  stats: CareerStats = createInitialCareerStats()
): YearSummary {
  const composite = resources.score + resources.reputation * 5 + Math.floor(resources.budget / 10);

  let grade: YearGrade = 'C';
  let gradeTitle = 'Azimli Başlangıç Kulübü';
  let gradeComment =
    'Odanın ışıkları hiç sönmedi, ilk yılın tecrübesi seneye daha planlı bir dönem getirecek!';

  if (composite >= 1050) {
    grade = 'S';
    gradeTitle = 'Göztepe’nin Efsane Kulübü!';
    gradeComment =
      'Rektörlükten kantin çaycısına kadar herkes Fizik Eğitim Kulübü’nü konuşuyor. Tarihi bir dönem!';
  } else if (composite >= 820) {
    grade = 'A';
    gradeTitle = 'Kampüsün Yıldız Kulübü';
    gradeComment =
      'Vize-final demeden harika işler çıkardınız; gelecek yıl üye kuyruğu kapıdan taşacak!';
  } else if (composite >= 600) {
    grade = 'B';
    gradeTitle = 'İstikrarlı & Sevilen Kulüp';
    gradeComment =
      'Kasayı dengede tutup samimi bir topluluk kurdunuz. Bir sonraki yıl zirveye oynarsınız!';
  }

  let bestWeek: WeekHistoryEntry | null = null;
  for (const entry of history) {
    const scoreGain = entry.deltas.score ?? 0;
    if (!bestWeek || scoreGain > (bestWeek.deltas.score ?? 0)) {
      bestWeek = entry;
    }
  }

  const totalBudgetChange = resources.budget - INITIAL_RESOURCES.budget;
  const archetype = computePresidentArchetype(resources, stats);

  return {
    grade,
    gradeTitle,
    gradeComment,
    presidentArchetype: archetype.title,
    presidentArchetypeDesc: archetype.description,
    finalScore: resources.score,
    finalBudget: resources.budget,
    finalReputation: resources.reputation,
    weeksCompleted: TOTAL_ACADEMIC_WEEKS,
    tasksCompleted: stats.tasksCompleted,
    eventsHosted: stats.eventsHosted,
    proposalsAccepted: stats.proposalsAccepted,
    meetingsHeld: stats.meetingsHeld,
    bestWeek,
    totalBudgetChange,
  };
}

export interface AdvanceWeekResult {
  nextState: GameState;
  triggeredEvent: WeeklyEvent;
  appliedDeltas: ResourceDelta;
  energyRefilled: number;
  missedUrgentCount: number;
  urgentRepPenalty: number;
  wasInactive: boolean;
  inactivityPenalty: number;
  upkeepCost: number;
  unpaidUpkeepPenalty: number;
  inactivityWarning: string | null;
}

/**
 * Pure transition for clicking "Haftayı Bitir / Sonraki Hafta".
 * - Grants 0 passive score and 0 passive reputation (closing the week-skip exploit).
 * - Deducts dynamic weekly fixed club room & board refreshments upkeep.
 * - Penalizes empty weeks ("Kulüp bu hafta hiç faaliyet göstermedi!") and stacks extra
 *   reputation penalties for any unfinished urgent secretariat tasks.
 * - Refills energy and refreshes the new week's tasks, partner proposals, and board meeting.
 */
export function advanceWeek(
  state: GameState,
  rng: () => number = Math.random
): AdvanceWeekResult {
  if (state.phase === 'year_end') {
    return {
      nextState: state,
      triggeredEvent: state.lastEvent,
      appliedDeltas: {},
      energyRefilled: 0,
      missedUrgentCount: 0,
      urgentRepPenalty: 0,
      wasInactive: false,
      inactivityPenalty: 0,
      upkeepCost: 0,
      unpaidUpkeepPenalty: 0,
      inactivityWarning: null,
    };
  }

  const activeThisWeek = wasWeekActive(state.weeklyBoard);
  const wasInactive = !activeThisWeek;
  const inactivityPenalty = wasInactive ? INACTIVITY_REPUTATION_PENALTY : 0;

  const urgentPenalty = getMissedUrgentTasksPenalty(state.weeklyBoard);
  const upkeep = calculateWeeklyUpkeep({
    roomLevel: state.roomLevel,
    boardMemberCount: state.boardMemberCount,
  });
  const unpaidUpkeepPenalty =
    state.resources.budget < upkeep.totalUpkeep ? UNPAID_UPKEEP_REPUTATION_PENALTY : 0;

  const totalRepPenalty =
    inactivityPenalty + urgentPenalty.reputationPenalty + unpaidUpkeepPenalty;

  const combinedDeltas: ResourceDelta = {
    score: 0,
    budget: -upkeep.totalUpkeep,
    reputation: totalRepPenalty > 0 ? -totalRepPenalty : 0,
  };

  const nextStats: CareerStats = {
    ...state.stats,
    urgentMissed: state.stats.urgentMissed + urgentPenalty.missedCount,
    inactiveWeeks: (state.stats.inactiveWeeks ?? 0) + (wasInactive ? 1 : 0),
  };

  const energyRefilled = state.resources.maxEnergy - state.resources.energy;
  const updatedResources = applyResourceDeltas(state.resources, combinedDeltas, true);

  const penaltyNotes: string[] = [];
  if (wasInactive) {
    penaltyNotes.push(`Boş hafta cezası: -${inactivityPenalty}% İtibar`);
  }
  if (urgentPenalty.missedCount > 0) {
    penaltyNotes.push(
      `${urgentPenalty.missedCount} acil görev yapılmadı: -${urgentPenalty.reputationPenalty}% İtibar`
    );
  }
  if (unpaidUpkeepPenalty > 0) {
    penaltyNotes.push(`Sabit gider karşılanamadı: -${unpaidUpkeepPenalty}% İtibar`);
  }

  const inactivityWarning = wasInactive
    ? `Kulüp bu hafta hiç faaliyet göstermedi! ${penaltyNotes.join(' · ')} · Haftalık gider: -${upkeep.totalUpkeep}₺`
    : null;

  // Completing Week 30 transitions to Year-End Report
  if (state.week >= TOTAL_ACADEMIC_WEEKS) {
    const rawFinalEvent = pickWeeklyEvent(SPRING_FINAL_WEEK, state.usedEventIds, rng);
    const finalEvent: WeeklyEvent = wasInactive
      ? {
          ...rawFinalEvent,
          tag: 'warning',
          title: 'Kulüp bu hafta hiç faaliyet göstermedi!',
          newsText: `${penaltyNotes.join(' · ')} · Haftalık gider: -${upkeep.totalUpkeep}₺. Akademik yıl tamamlandı!`,
        }
      : {
          ...rawFinalEvent,
          newsText:
            penaltyNotes.length > 0
              ? `${rawFinalEvent.newsText} (${penaltyNotes.join(' · ')} · Gider: -${upkeep.totalUpkeep}₺)`
              : `${rawFinalEvent.newsText} (Haftalık gider: -${upkeep.totalUpkeep}₺)`,
        };

    const entry: WeekHistoryEntry = {
      week: state.week,
      eventId: finalEvent.id,
      title: finalEvent.title,
      deltas: combinedDeltas,
    };
    const nextHistory = [...state.history, entry];
    const summary = computeYearEndReport(updatedResources, nextHistory, nextStats);

    return {
      nextState: {
        ...state,
        phase: 'year_end',
        resources: updatedResources,
        lastEvent: finalEvent,
        history: nextHistory,
        usedEventIds: [...state.usedEventIds, finalEvent.id],
        stats: nextStats,
        yearSummary: summary,
      },
      triggeredEvent: finalEvent,
      appliedDeltas: combinedDeltas,
      energyRefilled,
      missedUrgentCount: urgentPenalty.missedCount,
      urgentRepPenalty: urgentPenalty.reputationPenalty,
      wasInactive,
      inactivityPenalty,
      upkeepCost: upkeep.totalUpkeep,
      unpaidUpkeepPenalty,
      inactivityWarning,
    };
  }

  const nextWeek = state.week + 1;
  const rawEvent = pickWeeklyEvent(nextWeek, state.usedEventIds, rng);

  const event: WeeklyEvent = wasInactive
    ? {
        ...rawEvent,
        tag: rawEvent.tag === 'midterm' || rawEvent.tag === 'final' ? rawEvent.tag : 'warning',
        title: 'Kulüp bu hafta hiç faaliyet göstermedi!',
        newsText: `${penaltyNotes.join(' · ')} · Haftalık gider: -${upkeep.totalUpkeep}₺.`,
      }
    : {
        ...rawEvent,
        newsText:
          penaltyNotes.length > 0
            ? `${rawEvent.newsText} (${penaltyNotes.join(' · ')} · Sabit gider: -${upkeep.totalUpkeep}₺)`
            : `${rawEvent.newsText} (Haftalık oda & ikram gideri: -${upkeep.totalUpkeep}₺)`,
      };

  const historyEntry: WeekHistoryEntry = {
    week: nextWeek,
    eventId: rawEvent.id,
    title: event.title,
    deltas: combinedDeltas,
  };

  const nextUsedIds =
    rawEvent.tag === 'normal'
      ? state.usedEventIds.length >= NORMAL_WEEKLY_EVENTS.length - 1
        ? [rawEvent.id]
        : [...state.usedEventIds, rawEvent.id]
      : state.usedEventIds;

  const refreshed = generateWeeklyBoard(
    nextWeek,
    state.recentTaskIds,
    state.recentProposalIds,
    state.usedMeetingIds,
    rng
  );

  return {
    nextState: {
      ...state,
      week: nextWeek,
      resources: updatedResources,
      lastEvent: event,
      history: [...state.history, historyEntry],
      usedEventIds: nextUsedIds,
      weeklyBoard: refreshed.board,
      recentTaskIds: refreshed.nextRecentTaskIds,
      recentProposalIds: refreshed.nextRecentProposalIds,
      usedMeetingIds: refreshed.nextUsedMeetingIds,
      stats: nextStats,
    },
    triggeredEvent: event,
    appliedDeltas: combinedDeltas,
    energyRefilled,
    missedUrgentCount: urgentPenalty.missedCount,
    urgentRepPenalty: urgentPenalty.reputationPenalty,
    wasInactive,
    inactivityPenalty,
    upkeepCost: upkeep.totalUpkeep,
    unpaidUpkeepPenalty,
    inactivityWarning,
  };
}

/**
 * Light room motivation touch when tapping the club president.
 * Spends real energy for a modest score bump (no free reputation spam, does not count as official weekly activity).
 */
export function boostClubMorale(state: GameState): {
  nextState: GameState;
  deltas: ResourceDelta;
  didBoost: boolean;
} {
  const ENERGY_COST = 15;
  if (state.phase !== 'playing' || state.resources.energy < ENERGY_COST) {
    return { nextState: state, deltas: {}, didBoost: false };
  }
  const deltas: ResourceDelta = {
    score: 4,
    energy: -ENERGY_COST,
  };
  return {
    nextState: {
      ...state,
      resources: applyResourceDeltas(state.resources, deltas, false),
    },
    deltas,
    didBoost: true,
  };
}
