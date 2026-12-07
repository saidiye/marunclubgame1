import test from 'node:test';
import assert from 'node:assert/strict';
import { CLUB_EVENTS, PARTNER_CLUB_PROPOSALS } from '../data/eventsData';
import { MEETING_SCENARIOS } from '../data/meetingsData';
import { SECRETARIAT_TASKS } from '../data/tasksData';
import { advanceWeek, createInitialGameState } from './engine';
import {
  completeSecretariatTask,
  computeEventOutcome,
  computePresidentArchetype,
  generateWeeklyBoard,
  getMissedUrgentTasksPenalty,
  getPendingBadges,
  hostClubEvent,
  resolveMeetingDecision,
  respondToProposal,
} from './stage4Logic';

test('Stage 4 datasets meet minimum required counts', () => {
  assert.ok(SECRETARIAT_TASKS.length >= 16, `Expected >=16 tasks, got ${SECRETARIAT_TASKS.length}`);
  assert.ok(CLUB_EVENTS.length >= 10, `Expected >=10 events, got ${CLUB_EVENTS.length}`);
  assert.ok(
    PARTNER_CLUB_PROPOSALS.length >= 10,
    `Expected >=10 partner proposals, got ${PARTNER_CLUB_PROPOSALS.length}`
  );
  assert.ok(
    MEETING_SCENARIOS.length >= 14,
    `Expected >=14 meeting scenarios, got ${MEETING_SCENARIOS.length}`
  );
});

test('weekly board generator avoids repeating tasks across consecutive weeks and includes urgent tasks', () => {
  const w1 = generateWeeklyBoard(1, [], [], [], () => 0.25);
  assert.ok(w1.board.tasks.length >= 3 && w1.board.tasks.length <= 4);
  assert.ok(w1.board.proposals.length >= 1 && w1.board.proposals.length <= 2);

  const w2 = generateWeeklyBoard(
    2,
    w1.nextRecentTaskIds,
    w1.nextRecentProposalIds,
    w1.nextUsedMeetingIds,
    () => 0.25
  );

  const w1TaskSet = new Set(w1.board.tasks.map((t) => t.taskId));
  for (const t of w2.board.tasks) {
    assert.equal(w1TaskSet.has(t.taskId), false, `Task ${t.taskId} repeated back-to-back`);
  }
  assert.notEqual(w1.board.meetingScenarioId, w2.board.meetingScenarioId);
});

test('completing secretariat tasks deducts energy, awards score/reputation, and reduces badge count', () => {
  const initial = createInitialGameState();
  const badgesBefore = getPendingBadges(initial);
  const firstTaskId = initial.weeklyBoard.tasks[0].taskId;

  const res = completeSecretariatTask(initial, firstTaskId);
  assert.equal(res.success, true);
  assert.ok(res.nextState.resources.score > initial.resources.score);
  assert.ok(res.nextState.resources.energy < initial.resources.energy);
  assert.equal(res.nextState.stats.tasksCompleted, 1);

  const badgesAfter = getPendingBadges(res.nextState);
  assert.equal(badgesAfter.tasksBadge, badgesBefore.tasksBadge - 1);

  // Double completion is rejected
  const dup = completeSecretariatTask(res.nextState, firstTaskId);
  assert.equal(dup.success, false);
  assert.equal(dup.reason, 'already_done');
});

test('event likeability scales with reputation, room furniture quality, and exam week risk', () => {
  const majorEvent = CLUB_EVENTS.find((e) => e.isMajor)!;
  const starterState = createInitialGameState();

  const lowOutcome = computeEventOutcome(majorEvent, 30, starterState.furniture, 2, () => 0.5);
  const decoratedFurniture = [
    ...starterState.furniture,
    {
      instanceId: 's1',
      id: 'tea_samovar' as const,
      name: 'Semaver',
      placement: 'floor' as const,
      coord: { col: 2, row: 2 },
      footprint: [{ col: 2, row: 2 }],
      walkable: false,
      editable: true,
      quotes: [],
    },
    {
      instanceId: 's2',
      id: 'smart_board' as const,
      name: 'Akıllı Tahta',
      placement: 'floor' as const,
      coord: { col: 3, row: 2 },
      footprint: [{ col: 3, row: 2 }],
      walkable: false,
      editable: true,
      quotes: [],
    },
  ];
  const highOutcome = computeEventOutcome(majorEvent, 85, decoratedFurniture, 2, () => 0.5);
  const examOutcome = computeEventOutcome(majorEvent, 85, decoratedFurniture, 8, () => 0.5);

  assert.ok(highOutcome.likeScore > lowOutcome.likeScore);
  assert.ok(examOutcome.likeScore < highOutcome.likeScore);

  const hostRes = hostClubEvent(starterState, majorEvent.id, () => 0.9);
  assert.equal(hostRes.success, true);
  assert.ok(hostRes.resultModal?.studentQuote?.text);
  assert.equal(hostRes.nextState.stats.eventsHosted, 1);
});

test('partner club proposals can be accepted or rejected and update pending badges', () => {
  const state = createInitialGameState(() => 0.2);
  const propId = state.weeklyBoard.proposals[0].proposalId;
  const acceptRes = respondToProposal(state, propId, 'accept');
  assert.equal(acceptRes.success, true);
  assert.equal(acceptRes.nextState.stats.proposalsAccepted, 1);
  assert.ok(acceptRes.resultModal);

  const rejectState = createInitialGameState(() => 0.2);
  const rejectPropId = rejectState.weeklyBoard.proposals[0].proposalId;
  const rejectRes = respondToProposal(rejectState, rejectPropId, 'reject');
  assert.equal(rejectRes.success, true);
  assert.equal(rejectRes.nextState.stats.proposalsAccepted, 0);
  assert.equal(
    getPendingBadges(rejectRes.nextState).pendingProposals,
    getPendingBadges(rejectState).pendingProposals - 1
  );
});

test('board meeting risk roll supports success, failure, and guaranteed safe decisions', () => {
  const state = createInitialGameState();
  assert.equal(getPendingBadges(state).meetingBadge, 1);

  // High risk option wins when roll >= riskPercent (0.95 -> 95)
  const winRes = resolveMeetingDecision(state, 'opt_high', () => 0.95);
  assert.equal(winRes.success, true);
  assert.equal(winRes.positive, true);
  assert.equal(winRes.nextState.stats.meetingsHeld, 1);
  assert.equal(winRes.nextState.stats.highRiskWins, 1);
  assert.equal(getPendingBadges(winRes.nextState).meetingBadge, 0);

  // High risk option fails when roll < riskPercent (0.05 -> 5)
  const failRes = resolveMeetingDecision(state, 'opt_high', () => 0.05);
  assert.equal(failRes.success, true);
  assert.equal(failRes.positive, false);
  assert.equal(failRes.nextState.stats.highRiskWins, 0);

  // Safe option always succeeds even on roll 0
  const safeRes = resolveMeetingDecision(state, 'opt_safe', () => 0.0);
  assert.equal(safeRes.success, true);
  assert.equal(safeRes.positive, true);
});

test('unfinished urgent tasks trigger reputation penalty on week advance and refresh weekly board', () => {
  const state = createInitialGameState();
  const penaltyInfo = getMissedUrgentTasksPenalty(state.weeklyBoard);
  assert.ok(penaltyInfo.missedCount >= 1);
  assert.ok(penaltyInfo.reputationPenalty > 0);

  const adv = advanceWeek(state, () => 0.4);
  assert.equal(adv.nextState.week, 2);
  assert.equal(adv.nextState.stats.urgentMissed, penaltyInfo.missedCount);
  assert.equal(adv.nextState.weeklyBoard.meetingResolved, false);
  assert.notEqual(
    adv.nextState.weeklyBoard.meetingScenarioId,
    state.weeklyBoard.meetingScenarioId
  );
});

test('Year-End President archetype reflects play style accurately', () => {
  const legend = computePresidentArchetype(
    { score: 1350, budget: 900, reputation: 88, energy: 100, maxEnergy: 100 },
    {
      tasksCompleted: 12,
      urgentMissed: 0,
      eventsHosted: 5,
      proposalsAccepted: 3,
      meetingsHeld: 10,
      highRiskWins: 2,
    }
  );
  assert.equal(legend.title, 'Efsane Fizik Başkanı');

  const crisisMaster = computePresidentArchetype(
    { score: 900, budget: 800, reputation: 65, energy: 100, maxEnergy: 100 },
    {
      tasksCompleted: 8,
      urgentMissed: 1,
      eventsHosted: 2,
      proposalsAccepted: 1,
      meetingsHeld: 10,
      highRiskWins: 5,
    }
  );
  assert.equal(crisisMaster.title, 'Kriz Yönetimi Ustası');
});
