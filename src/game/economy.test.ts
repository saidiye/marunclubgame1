import test from 'node:test';
import assert from 'node:assert/strict';
import { CLUB_EVENTS } from '../data/eventsData';
import { MEETING_SCENARIOS } from '../data/meetingsData';
import { SHOP_ITEMS, getShopItemById } from '../data/shopItems';
import {
  applyActivityMultipliers,
  calculateWeeklyUpkeep,
  computeRoomMultipliers,
  INACTIVITY_REPUTATION_PENALTY,
  wasWeekActive,
} from './economy';
import { advanceWeek, createInitialGameState } from './engine';
import { placeInventoryItem, purchaseShopItem } from './shopLogic';
import { ShopItemId } from '../types/game';
import {
  completeSecretariatTask,
  computeEventOutcome,
  getMissedUrgentTasksPenalty,
  hostClubEvent,
  resolveMeetingDecision,
  respondToProposal,
} from './stage4Logic';

test('weekly fixed upkeep scales dynamically with roomLevel and boardMemberCount', () => {
  const level1 = calculateWeeklyUpkeep({ roomLevel: 1, boardMemberCount: 2 });
  assert.equal(level1.totalUpkeep, 75);

  const level2 = calculateWeeklyUpkeep({ roomLevel: 2, boardMemberCount: 4 });
  assert.equal(level2.roomLevelCost, 35);
  assert.equal(level2.boardRefreshmentsCost, 40);
  assert.equal(level2.totalUpkeep, 130);

  const level3 = calculateWeeklyUpkeep({ roomLevel: 3, boardMemberCount: 6 });
  assert.ok(level3.totalUpkeep > level2.totalUpkeep);
  assert.equal(level3.roomLevelCost, 70);
  assert.equal(level3.boardRefreshmentsCost, 60);
  assert.equal(level3.totalUpkeep, 185);
});

test('skipping an empty week gives 0 passive score/reputation, deducts upkeep, and stacks inactivity + urgent penalties', () => {
  const initial = createInitialGameState(() => 0.3);
  assert.equal(wasWeekActive(initial.weeklyBoard), false);

  const urgentInfo = getMissedUrgentTasksPenalty(initial.weeklyBoard);
  assert.ok(urgentInfo.missedCount >= 1);

  const adv = advanceWeek(initial, () => 0.3);
  assert.equal(adv.appliedDeltas.score, 0, 'Week skip must grant 0 passive score');
  assert.equal(adv.nextState.resources.score, initial.resources.score);
  assert.equal(adv.wasInactive, true);
  assert.equal(adv.inactivityPenalty, INACTIVITY_REPUTATION_PENALTY);
  assert.ok(
    adv.inactivityWarning?.includes('Kulüp bu hafta hiç faaliyet göstermedi!'),
    'Inactivity warning must show required Turkish alert'
  );
  assert.equal(
    adv.nextState.resources.reputation,
    Math.max(0, initial.resources.reputation - INACTIVITY_REPUTATION_PENALTY - urgentInfo.reputationPenalty)
  );
  assert.equal(adv.nextState.resources.budget, initial.resources.budget - adv.upkeepCost);
});

test('active week avoids inactivity penalty while still granting 0 passive score and deducting upkeep', () => {
  const initial = createInitialGameState(() => 0.3);
  // Complete all urgent tasks (at least 1 task makes week active and avoids urgent penalty)
  let state = initial;
  for (const t of state.weeklyBoard.tasks) {
    const res = completeSecretariatTask(state, t.taskId);
    if (res.success) state = res.nextState;
  }

  assert.equal(wasWeekActive(state.weeklyBoard), true);
  const scoreBeforeAdvance = state.resources.score;
  const repBeforeAdvance = state.resources.reputation;
  const budgetBeforeAdvance = state.resources.budget;

  const adv = advanceWeek(state, () => 0.3);
  assert.equal(adv.wasInactive, false);
  assert.equal(adv.inactivityPenalty, 0);
  assert.equal(adv.appliedDeltas.score, 0);
  assert.equal(adv.nextState.resources.score, scoreBeforeAdvance);
  assert.equal(adv.nextState.resources.reputation, repBeforeAdvance);
  assert.equal(adv.nextState.resources.budget, Math.max(0, budgetBeforeAdvance - adv.upkeepCost));
  assert.equal(adv.nextState.resources.energy, adv.nextState.resources.maxEnergy);
});

test('placed room furniture multiplies active task/meeting/event score & reputation instead of giving passive weekly points', () => {
  const baseState = createInitialGameState(() => 0.25);
  assert.deepEqual(computeRoomMultipliers(baseState.furniture), {
    scoreMultiplierPct: 0,
    reputationMultiplierPct: 0,
    uniqueBoostItemCount: 0,
    roomTierScoreBonusPct: 0,
    roomTierReputationBonusPct: 0,
  });

  // Buy office_chair (420₺, +5% score, +3% rep) and corner_cactus (220₺, +3% score, +2% rep)
  const b1 = purchaseShopItem(baseState, 'office_chair', () => 'inst_chair');
  assert.equal(b1.success, true);
  assert.equal(b1.nextState.resources.score, baseState.resources.score, 'Buying does not give free instant score');
  const p1 = placeInventoryItem(b1.nextState, 'inst_chair', { col: 3, row: 2 });
  assert.equal(p1.success, true);

  const b2 = purchaseShopItem(p1.nextState, 'corner_cactus', () => 'inst_cactus');
  assert.equal(b2.success, true);
  const p2 = placeInventoryItem(b2.nextState, 'inst_cactus', { col: 4, row: 2 });
  assert.equal(p2.success, true);

  const mult = computeRoomMultipliers(p2.nextState.furniture);
  assert.equal(mult.scoreMultiplierPct, 8);
  assert.equal(mult.reputationMultiplierPct, 5);

  const boosted = applyActivityMultipliers({ score: 50, reputation: 10, budget: -100 }, p2.nextState.furniture);
  assert.equal(boosted.finalDeltas.score, 54);
  assert.equal(boosted.finalDeltas.reputation, 11);
  assert.equal(boosted.finalDeltas.budget, -100);

  // Penalties must NEVER be reduced or inverted by multipliers
  const penaltyCheck = applyActivityMultipliers({ score: -30, reputation: -12, budget: -200 }, p2.nextState.furniture);
  assert.equal(penaltyCheck.finalDeltas.score, -30);
  assert.equal(penaltyCheck.finalDeltas.reputation, -12);
});

test('major events require sufficient upfront budget and failed events hurt both cash and reputation', () => {
  const state = createInitialGameState(() => 0.2);
  const majorEvent = CLUB_EVENTS.find((e) => e.id === 'liquid_nitrogen_show')!;
  assert.ok(majorEvent.budgetCost >= 500);

  // Player with low budget cannot start major event
  const brokeState = {
    ...state,
    resources: { ...state.resources, budget: majorEvent.budgetCost - 50 },
  };
  const blocked = hostClubEvent(brokeState, majorEvent.id, () => 0.5);
  assert.equal(blocked.success, false);
  assert.equal(blocked.reason, 'low_budget');

  // Underwhelming outcome hurts BOTH reputation and cash
  const failedOutcome = computeEventOutcome(majorEvent, 20, state.furniture, 8, () => 0.05);
  assert.equal(failedOutcome.tier, 'underwhelming');
  assert.ok(failedOutcome.repGain < 0, 'Failed event must reduce reputation');
  assert.ok(
    failedOutcome.sponsorIncome < majorEvent.budgetCost,
    'Failed event must lose significant upfront cash'
  );
});

test('wrong high-risk meeting decisions inflict both cash loss and significant reputation damage', () => {
  for (const scenario of MEETING_SCENARIOS) {
    const highOpt = scenario.options[0];
    assert.ok(
      (highOpt.failDeltas.budget ?? 0) < 0,
      `${scenario.id} high-risk fail must lose budget`
    );
    assert.ok(
      (highOpt.failDeltas.reputation ?? 0) <= -10,
      `${scenario.id} high-risk fail must lose at least 10% reputation`
    );
  }

  const state = createInitialGameState(() => 0.2);
  const failRes = resolveMeetingDecision(state, 'opt_high', () => 0.01);
  assert.equal(failRes.success, true);
  assert.equal(failRes.positive, false);
  assert.ok((failRes.deltas.budget ?? 0) < 0);
  assert.ok((failRes.deltas.reputation ?? 0) <= -10);
});

test('shop items follow progressive pricing tiers from affordable starter decor to multi-week prestige goals', () => {
  const prices = SHOP_ITEMS.map((i) => i.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  assert.ok(minPrice <= 200, 'Starter decor should be reachable right away');
  assert.ok(maxPrice >= 2000, 'Flagship items should still require multi-week saving');

  const dualMonitor = getShopItemById('dual_monitor')!;
  assert.ok(dualMonitor.price >= 2000);
  assert.ok(dualMonitor.scoreMultiplierPct >= 10);
});

test('active player across 5 weeks reliably pays upkeep, profits from tasks/events/proposals, and affords multiple shop items', () => {
  // Deterministic mid-high rng simulating steady active play
  let seed = 1;
  const rng = () => {
    seed = (seed * 16807) % 2147483647;
    return 0.45 + ((seed % 1000) / 1000) * 0.35; // 0.45..0.80
  };

  let state = createInitialGameState(rng);
  let itemsPurchased = 0;
  const targetPurchases: ShopItemId[] = ['corner_cactus', 'office_chair', 'club_pouf', 'mini_fridge'];

  for (let w = 0; w < 5; w += 1) {
    // Complete secretariat tasks while energy lasts
    for (const task of state.weeklyBoard.tasks) {
      if (state.resources.energy < 20) break;
      const res = completeSecretariatTask(state, task.taskId);
      if (res.success) state = res.nextState;
    }

    // Accept first pending partner proposal if affordable & energy allows
    const pendingProposal = state.weeklyBoard.proposals.find((p) => p.status === 'pending');
    if (pendingProposal) {
      const propRes = respondToProposal(state, pendingProposal.proposalId, 'accept');
      if (propRes.success) state = propRes.nextState;
    }

    // Host an affordable event if energy & budget allow
    const affordableEvent = CLUB_EVENTS.find(
      (e) =>
        !state.weeklyBoard.hostedEventIdsThisWeek.includes(e.id) &&
        state.resources.energy >= e.energyCost &&
        state.resources.budget >= e.budgetCost + 120
    );
    if (affordableEvent) {
      const evRes = hostClubEvent(state, affordableEvent.id, rng);
      if (evRes.success) state = evRes.nextState;
    }

    // Try purchasing next planned shop item whenever budget has comfortable cushion
    const nextItemId = targetPurchases[itemsPurchased];
    if (nextItemId) {
      const itemDef = getShopItemById(nextItemId)!;
      if (
        state.resources.score >= itemDef.minScore &&
        state.resources.budget >= itemDef.price + 150
      ) {
        const buyRes = purchaseShopItem(state, nextItemId, () => `sim_item_${itemsPurchased}`);
        if (buyRes.success) {
          state = buyRes.nextState;
          itemsPurchased += 1;
        }
      }
    }

    const adv = advanceWeek(state, rng);
    assert.equal(adv.wasInactive, false, `Week ${w + 1} should count as active`);
    state = adv.nextState;
  }

  assert.ok(
    itemsPurchased >= 3,
    `Active player should comfortably afford at least 3 shop items in 5 weeks (bought ${itemsPurchased}, remaining budget ${state.resources.budget}₺)`
  );
  assert.ok(
    state.resources.budget >= 200,
    `Player should retain healthy working cash reserve (got ${state.resources.budget}₺)`
  );
});
