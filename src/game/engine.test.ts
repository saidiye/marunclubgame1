import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FALL_FINAL_WEEK,
  FALL_MIDTERM_WEEK,
  SPRING_FINAL_WEEK,
  SPRING_MIDTERM_WEEK,
  getAcademicProgressPercent,
  getWeekInfo,
  isExamWeek,
} from './calendar';
import {
  buildBlockedTileSet,
  findGridPath,
  getWalkableTiles,
  gridToIso,
  isoToGrid,
} from './grid';
import {
  advanceWeek,
  applyResourceDeltas,
  boostClubMorale,
  computeYearEndReport,
  createInitialGameState,
} from './engine';
import { STARTER_FURNITURE } from '../data/furnitureCatalog';
import { GRID_SIZE, TOTAL_ACADEMIC_WEEKS } from '../data/clubConfig';

test('30-week academic calendar maps Güz, Bahar, Vize, and Final weeks accurately', () => {
  const w1 = getWeekInfo(1);
  assert.equal(w1.term, 'Güz Dönemi');
  assert.equal(w1.termWeek, 1);
  assert.equal(w1.specialType, 'opening');

  const w8 = getWeekInfo(FALL_MIDTERM_WEEK);
  assert.equal(w8.term, 'Güz Dönemi');
  assert.equal(w8.specialType, 'midterm');
  assert.equal(w8.specialLabel, 'Güz Vizeleri');
  assert.equal(isExamWeek(8), true);

  const w15 = getWeekInfo(FALL_FINAL_WEEK);
  assert.equal(w15.term, 'Güz Dönemi');
  assert.equal(w15.specialType, 'final');
  assert.equal(w15.season, 'winter');

  const w16 = getWeekInfo(16);
  assert.equal(w16.term, 'Bahar Dönemi');
  assert.equal(w16.termWeek, 1);
  assert.equal(isExamWeek(16), false);

  const w23 = getWeekInfo(SPRING_MIDTERM_WEEK);
  assert.equal(w23.term, 'Bahar Dönemi');
  assert.equal(w23.specialType, 'midterm');
  assert.equal(w23.season, 'spring');

  const w30 = getWeekInfo(SPRING_FINAL_WEEK);
  assert.equal(w30.term, 'Bahar Dönemi');
  assert.equal(w30.specialType, 'final');
  assert.equal(getAcademicProgressPercent(30), 100);
});

test('isometric projection round-trips cleanly for all 6x6 tile centers', () => {
  const originX = 160;
  const originY = 92;
  for (let col = 0; col < GRID_SIZE; col++) {
    for (let row = 0; row < GRID_SIZE; row++) {
      const topVertex = gridToIso(col, row, originX, originY);
      const centerX = topVertex.x;
      const centerY = topVertex.y + 9;
      const resolved = isoToGrid(centerX, centerY, originX, originY);
      assert.deepEqual(resolved, { col, row });
    }
  }
});

test('6x6 grid occupancy blocks desk, plant & central board table while allowing walking to wooden chair', () => {
  const blocked = buildBlockedTileSet(STARTER_FURNITURE);
  assert.equal(blocked.has('1,1'), true);
  assert.equal(blocked.has('2,1'), true);
  assert.equal(blocked.has('4,1'), true);
  assert.equal(blocked.has('2,4'), true); // central board table
  assert.equal(blocked.has('3,4'), true); // central board table
  assert.equal(blocked.has('1,2'), false); // wooden chair is walkable/sittable

  const walkable = getWalkableTiles(STARTER_FURNITURE);
  assert.equal(walkable.length, 36 - 5);

  const path = findGridPath({ col: 0, row: 0 }, { col: 1, row: 2 }, blocked);
  assert.ok(path.length > 0);
  assert.deepEqual(path[path.length - 1], { col: 1, row: 2 });
  for (const step of path) {
    assert.equal(blocked.has(`${step.col},${step.row}`), false);
  }
});

test('resource deltas clamp reputation to [0, 100], budget >= 0, and refill energy on week advance', () => {
  const state = createInitialGameState();
  const drained = applyResourceDeltas(
    state.resources,
    { score: -500, budget: -9999, reputation: 120, energy: -40 },
    false
  );
  assert.equal(drained.score, 0);
  assert.equal(drained.budget, 0);
  assert.equal(drained.reputation, 100);
  assert.equal(drained.energy, 60);

  const refilled = applyResourceDeltas(drained, { score: 15 }, true);
  assert.equal(refilled.energy, refilled.maxEnergy);
});

test('boosting club morale spends energy and gives modest active score without free reputation spam', () => {
  const state = createInitialGameState();
  const res = boostClubMorale(state);
  assert.equal(res.didBoost, true);
  assert.equal(res.nextState.resources.energy, 85);
  assert.equal(res.nextState.resources.score, state.resources.score + 4);
  assert.equal(res.nextState.resources.reputation, state.resources.reputation);
});

test('advancing 30 weeks triggers midterm/final events and finishes with Year-End Report', () => {
  let state = createInitialGameState();
  const deterministicRng = () => 0.25;

  for (let i = 1; i < TOTAL_ACADEMIC_WEEKS; i++) {
    const result = advanceWeek(state, deterministicRng);
    state = result.nextState;
    assert.equal(state.phase, 'playing');
    assert.equal(state.week, i + 1);
    assert.equal(state.resources.energy, state.resources.maxEnergy);

    if (state.week === FALL_MIDTERM_WEEK) {
      assert.equal(result.triggeredEvent.tag, 'midterm');
    }
    if (state.week === FALL_FINAL_WEEK) {
      assert.equal(result.triggeredEvent.tag, 'final');
    }
  }

  assert.equal(state.week, 30);
  const finalResult = advanceWeek(state, deterministicRng);
  assert.equal(finalResult.nextState.phase, 'year_end');
  assert.ok(finalResult.nextState.yearSummary !== null);
  assert.equal(finalResult.nextState.yearSummary?.weeksCompleted, 30);
  assert.ok(['S', 'A', 'B', 'C'].includes(finalResult.nextState.yearSummary!.grade));

  const highReport = computeYearEndReport(
    { score: 850, budget: 1500, reputation: 85, energy: 100, maxEnergy: 100 },
    finalResult.nextState.history
  );
  assert.equal(highReport.grade, 'S');
});
