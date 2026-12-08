import assert from 'node:assert/strict';
import test from 'node:test';
import { ClubStorageService } from '../services/storageService';
import { createInitialGameState } from './engine';
import {
  addPhotoToAlbum,
  applyActivityReportOutcome,
  applyStageSpeechOutcome,
  computeActivityReportOutcome,
  computeStageSpeechOutcome,
  createEventPhotoMemory,
  createThrowbackPhotoMemory,
  evaluateReportLineHit,
  generateReportLines,
  generateSpeechRounds,
  isAngleInTargetArc,
  isScheduledSpeechWeek,
  MAX_PHOTO_ALBUM_SIZE,
  REPORT_TOTAL_LINES,
  SPEECH_TOTAL_ROUNDS,
} from './miniGamesLogic';

function seededRng(seed = 42): () => number {
  let s = seed % 2147483647;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

test('Activity Report: generates 6 lines and evaluates hit/miss boundaries accurately', () => {
  const lines = generateReportLines(seededRng(7));
  assert.equal(lines.length, REPORT_TOTAL_LINES);
  for (const line of lines) {
    assert.ok(line.targetCenter >= 0.2 && line.targetCenter <= 0.8);
    assert.ok(evaluateReportLineHit(line.targetCenter, line.targetCenter, line.targetHalfWidth));
    assert.ok(
      evaluateReportLineHit(
        line.targetCenter + line.targetHalfWidth - 0.001,
        line.targetCenter,
        line.targetHalfWidth
      )
    );
    assert.equal(
      evaluateReportLineHit(
        line.targetCenter + line.targetHalfWidth + 0.01,
        line.targetCenter,
        line.targetHalfWidth
      ),
      false
    );
  }
});

test('Activity Report: computes Perfect, Decent, and Flawed tiers and applies room multipliers', () => {
  const baseState = createInitialGameState(seededRng(1));

  const perfect = computeActivityReportOutcome(6, 0, baseState.furniture, 1);
  assert.equal(perfect.tier, 'perfect');
  assert.equal(perfect.errorPercent, 0);
  assert.equal(perfect.tierTitle, 'Mükemmel Rapor');
  assert.ok((perfect.deltas.score ?? 0) >= 22);
  assert.ok((perfect.deltas.reputation ?? 0) >= 4);

  const boostedPerfect = computeActivityReportOutcome(6, 0, baseState.furniture, 3);
  assert.ok(
    (boostedPerfect.deltas.score ?? 0) > (perfect.deltas.score ?? 0),
    'Higher room tier should multiply active report score'
  );

  const decent = computeActivityReportOutcome(4, 2, baseState.furniture, 1);
  assert.equal(decent.tier, 'decent');
  assert.equal(decent.errorPercent, 33);
  assert.equal(decent.tierTitle, 'İdare Eder');

  const flawed = computeActivityReportOutcome(1, 5, baseState.furniture, 1);
  assert.equal(flawed.tier, 'flawed');
  assert.equal(flawed.errorPercent, 83);
  assert.equal(flawed.tierTitle, 'Hatalı Rapor');
  assert.ok((flawed.deltas.reputation ?? 0) < 0);

  const updated = applyActivityReportOutcome(baseState, perfect);
  assert.equal(
    updated.resources.score,
    baseState.resources.score + (perfect.deltas.score ?? 0)
  );
});

test('Stage Speech: handles 0°/360° wrap-around angle detection and 5-round progression', () => {
  // Target slice starts at 350° and spans 36° -> covers [350°..360°) U [0°..26°]
  assert.equal(isAngleInTargetArc(350, 350, 36), true);
  assert.equal(isAngleInTargetArc(359.5, 350, 36), true);
  assert.equal(isAngleInTargetArc(0, 350, 36), true);
  assert.equal(isAngleInTargetArc(25.9, 350, 36), true);
  assert.equal(isAngleInTargetArc(27, 350, 36), false);
  assert.equal(isAngleInTargetArc(349, 350, 36), false);

  const rounds = generateSpeechRounds(seededRng(99));
  assert.equal(rounds.length, SPEECH_TOTAL_ROUNDS);
  assert.ok(rounds[0].targetArcDeg >= rounds[rounds.length - 1].targetArcDeg);
  assert.ok(rounds[rounds.length - 1].speedDegPerSec > rounds[0].speedDegPerSec);

  assert.equal(isScheduledSpeechWeek(3), true);
  assert.equal(isScheduledSpeechWeek(15), true);
  assert.equal(isScheduledSpeechWeek(2), false);
});

test('Stage Speech: computes ovation vs awkward outcomes and applies deltas cleanly', () => {
  const state = createInitialGameState(seededRng(2));

  const ovation = computeStageSpeechOutcome(5, 5, state.furniture, 1);
  assert.equal(ovation.tier, 'ovation');
  assert.equal(ovation.accuracyPercent, 100);
  assert.ok((ovation.deltas.reputation ?? 0) >= 6);

  const awkward = computeStageSpeechOutcome(1, 5, state.furniture, 1);
  assert.equal(awkward.tier, 'awkward');
  assert.ok((awkward.deltas.reputation ?? 0) < 0);

  const after = applyStageSpeechOutcome(state, ovation);
  assert.equal(after.resources.score, state.resources.score + (ovation.deltas.score ?? 0));
  assert.equal(
    after.resources.reputation,
    Math.min(100, state.resources.reputation + (ovation.deltas.reputation ?? 0))
  );
});

test('Polaroid Memories: matches event scenes, caps album at 24, and hydrates legacy saves safely', () => {
  const rng = seededRng(13);
  let state = createInitialGameState(rng);
  assert.deepEqual(state.photoAlbum, []);

  const astroPhoto = createEventPhotoMemory(
    {
      week: 4,
      eventId: 'telescope_night',
      title: 'Kampüste Teleskopla Gözlem Gecesi',
      sourceLabel: 'Gözlem Etkinliği',
      existingAlbum: state.photoAlbum,
    },
    rng
  );
  assert.equal(astroPhoto.sceneType, 'telescope_night');

  state = addPhotoToAlbum(state, astroPhoto);
  assert.equal(state.photoAlbum?.length, 1);

  // Duplicate ID should not double-insert
  state = addPhotoToAlbum(state, astroPhoto);
  assert.equal(state.photoAlbum?.length, 1);

  // Throwback photos respect album cap
  for (let i = 0; i < 30; i += 1) {
    const tb = createThrowbackPhotoMemory(5 + (i % 20), state.photoAlbum, rng);
    state = addPhotoToAlbum(state, tb);
  }
  assert.equal(state.photoAlbum?.length, MAX_PHOTO_ALBUM_SIZE);

  // Verify legacy save without `photoAlbum` hydrates cleanly without crash
  const mem = new Map<string, string>();
  const storage = new ClubStorageService(
    {
      getItem: (k) => mem.get(k) ?? null,
      setItem: (k, v) => {
        mem.set(k, v);
      },
      removeItem: (k) => {
        mem.delete(k);
      },
    },
    false
  );
  const legacyState = createInitialGameState(rng);
  delete (legacyState as { photoAlbum?: unknown }).photoAlbum;
  mem.set(
    'marmara_fek_profiles_v1',
    JSON.stringify({
      eski: {
        usernameKey: 'eski',
        displayName: 'Eski Başkan',
        pin: '1883',
        appearance: {
          skinColor: '#F2C6A0',
          hairStyle: 'short',
          hairColor: '#2B1B17',
          outfitStyle: 'hoodie',
          outfitColor: '#245791',
          accessory: 'none',
        },
        gameState: legacyState,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    })
  );

  const hydrated = storage.loadProfile('eski');
  assert.ok(hydrated);
  assert.deepEqual(hydrated.gameState.photoAlbum, []);
});
