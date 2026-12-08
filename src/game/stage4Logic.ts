import {
  CLUB_EVENT_BY_ID,
  PARTNER_CLUB_PROPOSALS,
  PARTNER_PROPOSAL_BY_ID,
  STUDENT_COMMENTS_BY_TIER,
} from '../data/eventsData';
import { MEETING_SCENARIO_BY_ID, MEETING_SCENARIOS } from '../data/meetingsData';
import { getShopItemById } from '../data/shopItems';
import { SECRETARIAT_TASK_BY_ID, SECRETARIAT_TASKS } from '../data/tasksData';
import {
  ActionResultPayload,
  CareerStats,
  ClubEventDef,
  EventRatingTier,
  FurnitureItem,
  GameState,
  ResourceDelta,
  Resources,
  WeeklyBoardState,
} from '../types/game';
import { isExamWeek } from './calendar';
import { applyActivityMultipliers } from './economy';

export function createInitialCareerStats(): CareerStats {
  return {
    tasksCompleted: 0,
    urgentMissed: 0,
    eventsHosted: 0,
    proposalsAccepted: 0,
    meetingsHeld: 0,
    highRiskWins: 0,
    inactiveWeeks: 0,
  };
}

function clampResourcesLocal(res: Resources): Resources {
  return {
    score: Math.max(0, Math.round(res.score)),
    budget: Math.max(0, Math.round(res.budget)),
    reputation: Math.max(0, Math.min(100, Math.round(res.reputation))),
    energy: Math.max(0, Math.min(res.maxEnergy, Math.round(res.energy))),
    maxEnergy: res.maxEnergy,
  };
}

function applyDeltasLocal(current: Resources, deltas: ResourceDelta): Resources {
  return clampResourcesLocal({
    score: current.score + (deltas.score ?? 0),
    budget: current.budget + (deltas.budget ?? 0),
    reputation: current.reputation + (deltas.reputation ?? 0),
    energy: current.energy + (deltas.energy ?? 0),
    maxEnergy: current.maxEnergy,
  });
}

function pickUniqueItems<T extends { id: string }>(
  all: T[],
  excludeIds: string[],
  count: number,
  rng: () => number
): T[] {
  const excluded = new Set(excludeIds);
  const freshPool = all.filter((item) => !excluded.has(item.id));
  const pool = [...(freshPool.length >= count ? freshPool : all)];

  const picked: T[] = [];
  while (picked.length < count && pool.length > 0) {
    const idx = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
    picked.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return picked;
}

export interface GeneratedWeeklyBoard {
  board: WeeklyBoardState;
  nextRecentTaskIds: string[];
  nextRecentProposalIds: string[];
  nextUsedMeetingIds: string[];
}

/**
 * Generates 3-4 secretariat tasks (avoiding back-to-back repeats, guaranteeing at least 1 urgent task),
 * 1-2 partner club proposals, and 1 unique board meeting scenario for the target week.
 */
export function generateWeeklyBoard(
  week: number,
  recentTaskIds: string[] = [],
  recentProposalIds: string[] = [],
  usedMeetingIds: string[] = [],
  rng: () => number = Math.random
): GeneratedWeeklyBoard {
  const taskCount = week % 2 === 1 ? 4 : 3;
  const urgentAll = SECRETARIAT_TASKS.filter((t) => t.urgent);
  const regularAll = SECRETARIAT_TASKS.filter((t) => !t.urgent);

  const urgentPicked = pickUniqueItems(urgentAll, recentTaskIds, 1, rng);
  const regularPicked = pickUniqueItems(
    regularAll,
    recentTaskIds,
    Math.max(1, taskCount - urgentPicked.length),
    rng
  );
  const selectedTasks = [...urgentPicked, ...regularPicked];

  const proposalCount = rng() < 0.65 ? 2 : 1;
  const selectedProposals = pickUniqueItems(
    PARTNER_CLUB_PROPOSALS,
    recentProposalIds,
    proposalCount,
    rng
  );

  const remainingMeetings = MEETING_SCENARIOS.filter((m) => !usedMeetingIds.includes(m.id));
  const meetingPool = remainingMeetings.length > 0 ? remainingMeetings : MEETING_SCENARIOS;
  const meetingIdx = Math.min(meetingPool.length - 1, Math.floor(rng() * meetingPool.length));
  const selectedMeeting = meetingPool[meetingIdx];

  const nextUsedMeetingIds =
    remainingMeetings.length <= 1
      ? [selectedMeeting.id]
      : [...usedMeetingIds, selectedMeeting.id];

  return {
    board: {
      tasks: selectedTasks.map((t) => ({ taskId: t.id, completed: false })),
      hostedEventIdsThisWeek: [],
      proposals: selectedProposals.map((p) => ({ proposalId: p.id, status: 'pending' })),
      meetingScenarioId: selectedMeeting.id,
      meetingResolved: false,
      meetingChosenOptionId: null,
      meetingOutcomePositive: null,
    },
    nextRecentTaskIds: selectedTasks.map((t) => t.id),
    nextRecentProposalIds: selectedProposals.map((p) => p.id),
    nextUsedMeetingIds,
  };
}

/**
 * Counts decorated shop items placed in the room to reward club room quality during events.
 * Returns both placed count and percentage bonus (capped at +24%).
 */
export function getRoomQualityBonus(furniture: FurnitureItem[]): {
  placedShopItems: number;
  likeabilityBonus: number;
} {
  const placedShopItems = furniture.filter((f) => Boolean(getShopItemById(f.id))).length;
  const likeabilityBonus = Math.min(24, placedShopItems * 4);
  return { placedShopItems, likeabilityBonus };
}

export interface TaskActionResult {
  success: boolean;
  reason?: 'already_done' | 'not_found' | 'low_energy' | 'low_budget';
  nextState: GameState;
  deltas: ResourceDelta;
  note?: string;
}

export function completeSecretariatTask(state: GameState, taskId: string): TaskActionResult {
  const instance = state.weeklyBoard.tasks.find((t) => t.taskId === taskId);
  const def = SECRETARIAT_TASK_BY_ID[taskId];
  if (!instance || !def) {
    return { success: false, reason: 'not_found', nextState: state, deltas: {} };
  }
  if (instance.completed) {
    return { success: false, reason: 'already_done', nextState: state, deltas: {} };
  }
  if (state.resources.energy < def.energyCost) {
    return { success: false, reason: 'low_energy', nextState: state, deltas: {} };
  }
  if (state.resources.budget < def.budgetCost) {
    return { success: false, reason: 'low_budget', nextState: state, deltas: {} };
  }

  const netBudget = (def.rewards.budget ?? 0) - def.budgetCost;
  const baseDeltas: ResourceDelta = {
    score: def.rewards.score,
    budget: netBudget !== 0 ? netBudget : undefined,
    reputation: def.rewards.reputation,
    energy: -def.energyCost,
  };

  const boosted = applyActivityMultipliers(baseDeltas, state.furniture, state.roomLevel);
  const deltas = boosted.finalDeltas;
  const nextResources = applyDeltasLocal(state.resources, deltas);
  const nextTasks = state.weeklyBoard.tasks.map((t) =>
    t.taskId === taskId ? { ...t, completed: true } : t
  );

  const bonusParts: string[] = [];
  if (boosted.bonusScore > 0) bonusParts.push(`+${boosted.bonusScore} Oda Skoru`);
  if (boosted.bonusReputation > 0) bonusParts.push(`+${boosted.bonusReputation}% Oda İtibarı`);
  const noteWithBonus =
    bonusParts.length > 0
      ? `${def.completionNote} (Oda Çarpanı: ${bonusParts.join(', ')})`
      : def.completionNote;

  return {
    success: true,
    nextState: {
      ...state,
      resources: nextResources,
      weeklyBoard: {
        ...state.weeklyBoard,
        tasks: nextTasks,
      },
      stats: {
        ...state.stats,
        tasksCompleted: state.stats.tasksCompleted + 1,
      },
    },
    deltas,
    note: noteWithBonus,
  };
}

export interface EventRatingComputation {
  likeScore: number;
  tier: EventRatingTier;
  tierLabel: string;
  badgeTone: ActionResultPayload['badgeTone'];
  scoreGain: number;
  repGain: number;
  sponsorIncome: number;
}

export function computeEventOutcome(
  event: ClubEventDef,
  reputation: number,
  furniture: FurnitureItem[],
  week: number,
  rng: () => number = Math.random
): EventRatingComputation {
  const { likeabilityBonus } = getRoomQualityBonus(furniture);
  const examPenalty = isExamWeek(week) ? (event.isMajor ? 22 : 10) : 0;
  // Base 26 + up to 48 from reputation + up to 24 from room decor + luck (-10..+20) - examPenalty
  const repContribution = Math.round(reputation * 0.48);
  const luck = Math.round(rng() * 30 - 10);
  const likeScore = Math.max(
    14,
    Math.min(100, 26 + repContribution + likeabilityBonus + luck - examPenalty)
  );

  if (likeScore >= 84) {
    return {
      likeScore,
      tier: 'legendary',
      tierLabel: 'Efsane Geçti!',
      badgeTone: 'gold',
      scoreGain: Math.round(event.baseScore * 1.45),
      repGain: Math.max(3, Math.round(event.baseReputation * 1.4)),
      sponsorIncome: Math.round(event.sponsorPotential * 1.3),
    };
  }

  if (likeScore >= 66) {
    return {
      likeScore,
      tier: 'loved',
      tierLabel: 'Çok Sevildi',
      badgeTone: 'green',
      scoreGain: Math.round(event.baseScore * 1.1),
      repGain: Math.max(2, Math.round(event.baseReputation * 1.0)),
      sponsorIncome: Math.round(event.sponsorPotential * 1.0),
    };
  }

  if (likeScore >= 48) {
    return {
      likeScore,
      tier: 'decent',
      tierLabel: 'İdare Eder',
      badgeTone: 'amber',
      scoreGain: Math.round(event.baseScore * 0.75),
      repGain: Math.max(1, Math.round(event.baseReputation * 0.5)),
      sponsorIncome: Math.round(event.sponsorPotential * 0.72),
    };
  }

  // Failed / underwhelming event inflicts BOTH real cash loss (minimal sponsor return vs upfront budget)
  // AND noticeable reputation drop!
  return {
    likeScore,
    tier: 'underwhelming',
    tierLabel: 'Başarısız Geçti!',
    badgeTone: 'red',
    scoreGain: Math.round(event.baseScore * 0.25),
    repGain: -(event.isMajor ? 8 : 5),
    sponsorIncome: Math.round(event.sponsorPotential * 0.18),
  };
}

export interface HostEventResult {
  success: boolean;
  reason?: 'not_found' | 'already_hosted' | 'low_energy' | 'low_budget';
  nextState: GameState;
  deltas: ResourceDelta;
  resultModal?: ActionResultPayload;
}

export function hostClubEvent(
  state: GameState,
  eventId: string,
  rng: () => number = Math.random
): HostEventResult {
  const def = CLUB_EVENT_BY_ID[eventId];
  if (!def) {
    return { success: false, reason: 'not_found', nextState: state, deltas: {} };
  }
  if (state.weeklyBoard.hostedEventIdsThisWeek.includes(eventId)) {
    return { success: false, reason: 'already_hosted', nextState: state, deltas: {} };
  }
  if (state.resources.energy < def.energyCost) {
    return { success: false, reason: 'low_energy', nextState: state, deltas: {} };
  }
  if (state.resources.budget < def.budgetCost) {
    return { success: false, reason: 'low_budget', nextState: state, deltas: {} };
  }

  const outcome = computeEventOutcome(
    def,
    state.resources.reputation,
    state.furniture,
    state.week,
    rng
  );

  const netBudget = outcome.sponsorIncome - def.budgetCost;
  const baseDeltas: ResourceDelta = {
    score: outcome.scoreGain,
    reputation: outcome.repGain,
    budget: netBudget,
    energy: -def.energyCost,
  };
  const boosted = applyActivityMultipliers(baseDeltas, state.furniture, state.roomLevel);
  const deltas = boosted.finalDeltas;

  const quotes = STUDENT_COMMENTS_BY_TIER[outcome.tier];
  const quote = quotes[Math.min(quotes.length - 1, Math.floor(rng() * quotes.length))];

  const examNote =
    isExamWeek(state.week) && def.isMajor
      ? ' (Sınav haftası katılımı sert düşürdü!)'
      : '';
  const multiplierNote =
    boosted.bonusScore > 0 || boosted.bonusReputation > 0
      ? ` (Oda çarpanı: +${boosted.bonusScore} Skor${boosted.bonusReputation > 0 ? `, +${boosted.bonusReputation}% İtibar` : ''})`
      : '';

  const storyByTier: Record<EventRatingTier, string> = {
    legendary: `Amfi tıklım tıklım doldu! Yüksek kulüp itibarın sayesinde sponsorlar ${outcome.sponsorIncome}₺ destek bıraktı.${examNote}${multiplierNote}`,
    loved: `Etkinlik büyük beğeni topladı; katılımcılar mutlu ayrıldı ve ${outcome.sponsorIncome}₺ sponsor katkısı sağlandı.${examNote}${multiplierNote}`,
    decent: `Organizasyon tamamlandı ancak katılım orta düzeyde kaldığı için yalnızca ${outcome.sponsorIncome}₺ destek toplanabildi.${examNote}${multiplierNote}`,
    underwhelming: `Salon boş kaldı ve teknik aksaklıklar yaşandı! Ön bütçenin büyük kısmı yandı (yalnızca ${outcome.sponsorIncome}₺ geri döndü) ve kulüp itibarı ciddi zarar gördü.${examNote}`,
  };

  const resultModal: ActionResultPayload = {
    kind: 'event',
    title: def.title,
    subtitle: `${def.category} · Etkinlik Sonucu`,
    badgeText: outcome.tierLabel,
    badgeTone: outcome.badgeTone,
    story: storyByTier[outcome.tier],
    likeScore: outcome.likeScore,
    ratingTier: outcome.tier,
    studentQuote: quote,
    deltas: {
      score: deltas.score,
      reputation: deltas.reputation,
      budget: netBudget,
    },
  };

  return {
    success: true,
    nextState: {
      ...state,
      resources: applyDeltasLocal(state.resources, deltas),
      weeklyBoard: {
        ...state.weeklyBoard,
        hostedEventIdsThisWeek: [...state.weeklyBoard.hostedEventIdsThisWeek, eventId],
      },
      stats: {
        ...state.stats,
        eventsHosted: state.stats.eventsHosted + 1,
      },
    },
    deltas,
    resultModal,
  };
}

export interface ProposalActionResult {
  success: boolean;
  reason?: 'not_found' | 'already_handled' | 'low_energy' | 'low_budget';
  nextState: GameState;
  deltas: ResourceDelta;
  resultModal?: ActionResultPayload;
  note?: string;
}

export function respondToProposal(
  state: GameState,
  proposalId: string,
  action: 'accept' | 'reject'
): ProposalActionResult {
  const instance = state.weeklyBoard.proposals.find((p) => p.proposalId === proposalId);
  const def = PARTNER_PROPOSAL_BY_ID[proposalId];
  if (!instance || !def) {
    return { success: false, reason: 'not_found', nextState: state, deltas: {} };
  }
  if (instance.status !== 'pending') {
    return { success: false, reason: 'already_handled', nextState: state, deltas: {} };
  }

  if (action === 'reject') {
    const nextProposals = state.weeklyBoard.proposals.map((p) =>
      p.proposalId === proposalId ? { ...p, status: 'rejected' as const } : p
    );
    return {
      success: true,
      nextState: {
        ...state,
        weeklyBoard: {
          ...state.weeklyBoard,
          proposals: nextProposals,
        },
      },
      deltas: {},
      note: def.rejectNote,
    };
  }

  if (state.resources.energy < def.energyCost) {
    return { success: false, reason: 'low_energy', nextState: state, deltas: {} };
  }
  if (state.resources.budget < def.budgetCost) {
    return { success: false, reason: 'low_budget', nextState: state, deltas: {} };
  }

  const netBudget = (def.rewardBudget ?? 0) - def.budgetCost;
  const baseDeltas: ResourceDelta = {
    score: def.rewardScore,
    reputation: def.rewardReputation,
    budget: netBudget,
    energy: -def.energyCost,
  };
  const boosted = applyActivityMultipliers(baseDeltas, state.furniture, state.roomLevel);
  const deltas = boosted.finalDeltas;

  const nextProposals = state.weeklyBoard.proposals.map((p) =>
    p.proposalId === proposalId ? { ...p, status: 'accepted' as const } : p
  );

  const bonusNote =
    boosted.bonusScore > 0 || boosted.bonusReputation > 0
      ? ` (Oda çarpanı: +${boosted.bonusScore} Skor${boosted.bonusReputation > 0 ? `, +${boosted.bonusReputation}% İtibar` : ''})`
      : '';

  const resultModal: ActionResultPayload = {
    kind: 'proposal',
    title: def.title,
    subtitle: `${def.partnerClub} ile Ortak Etkinlik`,
    badgeText: 'Ortaklık Başarılı!',
    badgeTone: 'blue',
    story: `${def.acceptNote}${bonusNote}`,
    deltas: {
      score: deltas.score,
      reputation: deltas.reputation,
      budget: netBudget,
    },
  };

  return {
    success: true,
    nextState: {
      ...state,
      resources: applyDeltasLocal(state.resources, deltas),
      weeklyBoard: {
        ...state.weeklyBoard,
        proposals: nextProposals,
      },
      stats: {
        ...state.stats,
        proposalsAccepted: state.stats.proposalsAccepted + 1,
      },
    },
    deltas,
    resultModal,
  };
}

export interface MeetingActionResult {
  success: boolean;
  reason?: 'already_resolved' | 'not_found';
  nextState: GameState;
  positive: boolean;
  deltas: ResourceDelta;
  resultModal?: ActionResultPayload;
}

export function resolveMeetingDecision(
  state: GameState,
  optionId: string,
  rng: () => number = Math.random
): MeetingActionResult {
  if (state.weeklyBoard.meetingResolved) {
    return {
      success: false,
      reason: 'already_resolved',
      nextState: state,
      positive: false,
      deltas: {},
    };
  }

  const scenario = MEETING_SCENARIO_BY_ID[state.weeklyBoard.meetingScenarioId];
  const option = scenario?.options.find((o) => o.id === optionId);
  if (!scenario || !option) {
    return {
      success: false,
      reason: 'not_found',
      nextState: state,
      positive: false,
      deltas: {},
    };
  }

  // Risk roll: if riskPercent is 0 (safe), always succeeds; otherwise fail if roll < riskPercent
  const rollPercent = Math.floor(rng() * 100);
  const positive = option.riskPercent === 0 || rollPercent >= option.riskPercent;
  const rawDeltas = positive ? option.successDeltas : option.failDeltas;
  const boosted = applyActivityMultipliers(rawDeltas, state.furniture, state.roomLevel);
  const deltas = boosted.finalDeltas;

  const riskLabelMap = {
    high: 'Yüksek Riskli Karar',
    medium: 'Dengeli Karar',
    safe: 'Güvenli Karar',
  };

  const bonusNote =
    positive && (boosted.bonusScore > 0 || boosted.bonusReputation > 0)
      ? ` (Oda çarpanı: +${boosted.bonusScore} Skor${boosted.bonusReputation > 0 ? `, +${boosted.bonusReputation}% İtibar` : ''})`
      : '';

  const resultModal: ActionResultPayload = {
    kind: 'meeting',
    title: positive ? option.successTitle : option.failTitle,
    subtitle: `Yönetim Kurulu Kararı · ${riskLabelMap[option.riskLevel]}`,
    badgeText: positive ? 'Karar Tuttu!' : 'Risk Ters Tepti!',
    badgeTone: positive ? (option.riskLevel === 'high' ? 'gold' : 'green') : 'red',
    story: `${positive ? option.successStory : option.failStory}${bonusNote}`,
    deltas,
    riskRollSummary:
      option.riskPercent === 0
        ? 'Risk %0 · Garantili Sonuç'
        : `Risk %${option.riskPercent} · ${positive ? 'Başarılı Zar!' : 'Şanssız Zar!'}`,
  };

  return {
    success: true,
    positive,
    deltas,
    resultModal,
    nextState: {
      ...state,
      resources: applyDeltasLocal(state.resources, deltas),
      weeklyBoard: {
        ...state.weeklyBoard,
        meetingResolved: true,
        meetingChosenOptionId: option.id,
        meetingOutcomePositive: positive,
      },
      stats: {
        ...state.stats,
        meetingsHeld: state.stats.meetingsHeld + 1,
        highRiskWins:
          state.stats.highRiskWins + (positive && option.riskLevel === 'high' ? 1 : 0),
      },
    },
  };
}

/**
 * Checks unfinished urgent tasks before advancing the week and computes reputation penalty.
 */
export function getMissedUrgentTasksPenalty(board: WeeklyBoardState): {
  missedCount: number;
  reputationPenalty: number;
} {
  let missedCount = 0;
  let reputationPenalty = 0;
  for (const inst of board.tasks) {
    if (!inst.completed) {
      const def = SECRETARIAT_TASK_BY_ID[inst.taskId];
      if (def && def.urgent) {
        missedCount += 1;
        reputationPenalty += def.missedRepPenalty;
      }
    }
  }
  return { missedCount, reputationPenalty };
}

/**
 * Computes red pixel notification badge counts for BottomNav ("Görevler" and "Toplantı").
 */
export function getPendingBadges(state: GameState): {
  tasksBadge: number;
  meetingBadge: number;
  pendingSecretariat: number;
  pendingProposals: number;
} {
  if (state.phase !== 'playing') {
    return { tasksBadge: 0, meetingBadge: 0, pendingSecretariat: 0, pendingProposals: 0 };
  }
  const pendingSecretariat = state.weeklyBoard.tasks.filter((t) => !t.completed).length;
  const pendingProposals = state.weeklyBoard.proposals.filter((p) => p.status === 'pending').length;
  const meetingBadge = state.weeklyBoard.meetingResolved ? 0 : 1;

  return {
    tasksBadge: pendingSecretariat + pendingProposals,
    meetingBadge,
    pendingSecretariat,
    pendingProposals,
  };
}

/**
 * Fun President Archetype ("Başkanlık Karnesi / Unvanı") for the 30-week Year-End Report.
 */
export function computePresidentArchetype(
  resources: Resources,
  stats: CareerStats
): { title: string; description: string } {
  if (resources.score >= 950 && resources.reputation >= 75) {
    return {
      title: 'Efsane Fizik Başkanı',
      description:
        'Adın Göztepe Kampüsü’nün duvarlarına kazındı; hem bilim hem kulüp ruhunu zirveye taşıdın!',
    };
  }
  if (stats.highRiskWins >= 4) {
    return {
      title: 'Kriz Yönetimi Ustası',
      description:
        'En zorlu yönetim kurulu masalarından soğukkanlı hamlelerle zafer çıkardın!',
    };
  }
  if (stats.eventsHosted >= 6 || stats.proposalsAccepted >= 5) {
    return {
      title: 'Kampüs Etkinlik Gurusu',
      description:
        'Seminerler, teleskop geceleri ve ortak etkinliklerle Marmara’nın nabzını sen tuttun!',
    };
  }
  if (stats.tasksCompleted >= 18) {
    return {
      title: 'SKS Evrak Şampiyonu',
      description:
        'Tek bir mühür veya dilekçe bile gözünden kaçmadı; SKS memurları seni ayakta alkışlıyor!',
    };
  }
  if (resources.budget >= 2000) {
    return {
      title: 'Kasa Koruyucu Sayman Başkan',
      description:
        'Kulüp kasasını çelik gibi korudun; gelecek yönetime dev bir bütçe mirası bıraktın!',
    };
  }
  return {
    title: 'Çaycı Başkan',
    description:
      'Semaver hiç soğumadı, odada muhabbet hiç bitmedi — samimi bir kulüp dönemi geçirdin!',
  };
}
