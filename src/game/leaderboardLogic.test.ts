import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CHARACTER_APPEARANCE } from '../data/characterOptions';
import { isFirebaseConfigured } from '../firebaseConfig';
import {
  buildShareScoreText,
  findPlayerRank,
  LeaderboardEntry,
  rankLeaderboardEntries,
} from './leaderboardLogic';

function makeEntry(
  usernameKey: string,
  displayName: string,
  score: number,
  reputation = 50,
  week = 5,
  yearCompleted = false
): LeaderboardEntry {
  return {
    usernameKey,
    displayName,
    appearance: { ...DEFAULT_CHARACTER_APPEARANCE },
    week,
    score,
    reputation,
    budget: 1000,
    yearCompleted,
    tasksCompleted: 4,
    eventsHosted: 2,
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

test('firebaseConfig detects active credentials and rejects placeholder values safely', () => {
  assert.equal(isFirebaseConfigured(), true);
  assert.equal(
    isFirebaseConfigured({
      apiKey: 'BURAYA_API_KEY_YAPISTIR',
      authDomain: 'BURAYA_AUTH_DOMAIN_YAPISTIR',
      projectId: 'BURAYA_PROJECT_ID_YAPISTIR',
      storageBucket: 'BURAYA_STORAGE_BUCKET_YAPISTIR',
      messagingSenderId: 'BURAYA_MESSAGING_SENDER_ID_YAPISTIR',
      appId: 'BURAYA_APP_ID_YAPISTIR',
    }),
    false
  );
});

test('rankLeaderboardEntries sorts descending by score with reputation tie-break and assigns 1-based ranks', () => {
  const ranked = rankLeaderboardEntries([
    makeEntry('mert', 'Mert', 340, 62, 7),
    makeEntry('elif', 'Elif', 620, 80, 12),
    makeEntry('can', 'Can', 340, 75, 6),
    makeEntry('zeynep', 'Zeynep', 910, 92, 30, true),
  ]);

  assert.deepEqual(
    ranked.map((r) => [r.rank, r.displayName, r.score]),
    [
      [1, 'Zeynep', 910],
      [2, 'Elif', 620],
      [3, 'Can', 340],
      [4, 'Mert', 340],
    ]
  );

  const lookup = findPlayerRank(ranked, 'can');
  assert.equal(lookup.rank, 3);
  assert.equal(lookup.total, 4);
});

test('buildShareScoreText formats both mid-season and year-completed WhatsApp messages in Turkish', () => {
  const mid = buildShareScoreText({
    displayName: 'Elif',
    week: 12,
    score: 540,
    rank: 2,
  });
  assert.ok(mid.includes('Marmara Üniversitesi Fizik Eğitim Kulübü'));
  assert.ok(mid.includes('12. haftada'));
  assert.ok(mid.includes('540 puanla'));
  assert.ok(mid.includes('#2 sıradayım'));

  const end = buildShareScoreText({
    displayName: 'Elif',
    week: 30,
    score: 1250,
    rank: 1,
    yearCompleted: true,
    archetype: 'Efsane Fizik Başkanı',
  });
  assert.ok(end.includes('Efsane Fizik Başkanı'));
  assert.ok(end.includes('30 haftalık'));
  assert.ok(end.includes('#1 sıra'));
});
