import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ClubStorageService,
  normalizeUsername,
  StorageBackend,
  validateCredentials,
} from './storageService';
import {
  createRandomAppearance,
  DEFAULT_CHARACTER_APPEARANCE,
  HAIR_STYLES,
  OUTFIT_STYLES,
} from '../data/characterOptions';
import { advanceWeek } from '../game/engine';

function createMockStorage(): StorageBackend {
  const store = new Map<string, string>();
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => {
      store.set(k, v);
    },
    removeItem: (k) => {
      store.delete(k);
    },
  };
}

test('validateCredentials rejects empty/short usernames and non-4-digit PINs', () => {
  assert.ok(validateCredentials('', '1234') !== null);
  assert.ok(validateCredentials('A', '1234') !== null);
  assert.ok(validateCredentials('Elif', '123') !== null);
  assert.ok(validateCredentials('Elif', 'abcd') !== null);
  assert.equal(validateCredentials('Elif', '1907'), null);
});

test('normalizeUsername handles Turkish casing consistently', () => {
  assert.equal(normalizeUsername('  İrem  '), normalizeUsername('irem'));
  assert.equal(normalizeUsername('Şule Yılmaz'), 'şule yılmaz');
});

test('storageService supports new registration, wrong PIN rejection, and week persistence', () => {
  const svc = new ClubStorageService(createMockStorage());

  // 1. New user
  const auth1 = svc.authenticate('Elif', '2026');
  assert.equal(auth1.status, 'new');

  // 2. Save customized profile
  const customAppearance = {
    ...DEFAULT_CHARACTER_APPEARANCE,
    hairStyle: 'bun' as const,
    outfitStyle: 'labcoat' as const,
    accessory: 'round_glasses' as const,
  };
  const saved = svc.createAndSaveProfile('Elif', '2026', customAppearance);
  assert.equal(saved.gameState.week, 1);

  // 3. Wrong PIN rejected
  const wrong = svc.authenticate('elif', '9999');
  assert.equal(wrong.status, 'wrong_pin');

  // 4. Advance week and persist
  const nextWeekState = advanceWeek(saved.gameState, () => 0.3).nextState;
  svc.updateGameState(saved.usernameKey, nextWeekState);

  // 5. Re-authenticate with matching PIN -> restores Week 2 & custom appearance
  const resume = svc.authenticate('ELİF', '2026');
  assert.equal(resume.status, 'existing');
  if (resume.status === 'existing') {
    assert.equal(resume.profile.gameState.week, 2);
    assert.equal(resume.profile.appearance.outfitStyle, 'labcoat');
    assert.equal(resume.profile.appearance.accessory, 'round_glasses');
  }
});

test('createRandomAppearance always picks valid hair and outfit styles', () => {
  const hairIds = new Set(HAIR_STYLES.map((h) => h.id));
  const outfitIds = new Set(OUTFIT_STYLES.map((o) => o.id));
  for (let i = 0; i < 15; i++) {
    const a = createRandomAppearance(() => (i * 0.17) % 0.99);
    assert.ok(hairIds.has(a.hairStyle));
    assert.ok(outfitIds.has(a.outfitStyle));
  }
});

test('legacy save missing roomLevel/boardMemberCount hydrates safely and relocates furniture off central board table', () => {
  const backend = createMockStorage();
  const legacyProfile = {
    usernameKey: 'eskiuye',
    displayName: 'EskiUye',
    pin: '1883',
    appearance: DEFAULT_CHARACTER_APPEARANCE,
    gameState: {
      week: 6,
      phase: 'playing',
      resources: { score: 180, budget: 920, reputation: 62, energy: 80, maxEnergy: 100 },
      furniture: [
        {
          instanceId: 'legacy_pouf',
          id: 'club_pouf',
          name: 'Kulüp Pufu',
          placement: 'floor',
          coord: { col: 2, row: 4 },
          footprint: [{ col: 2, row: 4 }],
          walkable: true,
          editable: true,
          quotes: ['Eski kayıt!'],
        },
      ],
      inventory: [],
      purchasedItemIds: ['club_pouf'],
      history: [],
      yearSummary: null,
    },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
  backend.setItem('marmara_fek_profiles_v1', JSON.stringify({ eskiuye: legacyProfile }));

  const svc = new ClubStorageService(backend);
  const auth = svc.authenticate('EskiUye', '1883');
  assert.equal(auth.status, 'existing');
  if (auth.status === 'existing') {
    assert.equal(auth.profile.gameState.roomLevel, 1);
    assert.equal(auth.profile.gameState.boardMemberCount, 2);
    const pouf = auth.profile.gameState.furniture.find((f) => f.instanceId === 'legacy_pouf');
    assert.ok(pouf, 'Legacy furniture must be preserved');
    assert.notDeepEqual(pouf.coord, { col: 2, row: 4 }, 'Furniture must relocate off board table');
  }
});
