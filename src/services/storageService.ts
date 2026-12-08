import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { getFirestoreDb, isCloudModeEnabled } from '../firebaseConfig';
import { createInitialGameState } from '../game/engine';
import {
  LeaderboardEntry,
  profileToLeaderboardEntry,
  RankedLeaderboardEntry,
  rankLeaderboardEntries,
} from '../game/leaderboardLogic';
import { getRoomTierConfig, normalizeRoomLevel } from '../game/roomExpansion';
import { relocateFurnitureOffBoardTable } from '../game/shopLogic';
import { createInitialCareerStats, generateWeeklyBoard } from '../game/stage4Logic';
import { CharacterAppearance, GameState, UserProfile } from '../types/game';

/**
 * Dual-mode persistence layer for Marmara Üniversitesi - Fizik Eğitim Kulübü.
 * - When `src/firebaseConfig.ts` has valid credentials, reads/writes user profiles
 *   and live rankings from Firestore collection `players` while mirroring to localStorage.
 * - When placeholders are still present (or offline/error), falls back seamlessly
 *   to localStorage ("Yerel Mod") without ever crashing.
 */

const PROFILES_STORAGE_KEY = 'marmara_fek_profiles_v1';
const FIRESTORE_PLAYERS_COLLECTION = 'players';

export interface StorageBackend {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type AuthOutcome =
  | { status: 'existing'; profile: UserProfile }
  | { status: 'new'; usernameKey: string; displayName: string; pin: string }
  | { status: 'wrong_pin'; message: string }
  | { status: 'invalid'; message: string };

export interface LeaderboardFetchResult {
  entries: RankedLeaderboardEntry[];
  source: 'cloud' | 'local';
  fallbackReason?: 'unconfigured' | 'connection_or_rules';
}

const FIRESTORE_READ_TIMEOUT_MS = 8000;

function withTimeout<T>(promise: Promise<T>, ms = FIRESTORE_READ_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Firestore request timeout')), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR');
}

export function cleanDisplayName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

export function validateCredentials(username: string, pin: string): string | null {
  const cleaned = cleanDisplayName(username);
  if (cleaned.length < 2) {
    return 'Kullanıcı adı en az 2 karakter olmalıdır.';
  }
  if (cleaned.length > 18) {
    return 'Kullanıcı adı en fazla 18 karakter olabilir.';
  }
  if (!/^\d{4}$/.test(pin.trim())) {
    return 'PIN tam olarak 4 rakamdan oluşmalıdır (örn. 1903).';
  }
  return null;
}

/**
 * Produces a Firestore-safe document ID from normalized Turkish usernames.
 */
function toFirestoreDocId(usernameKey: string): string {
  return encodeURIComponent(usernameKey).replace(/\./g, '%2E');
}

/**
 * Removes undefined nested values before writing to Firestore (Firestore rejects undefined).
 */
function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function createMemoryFallback(): StorageBackend {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

function getDefaultBackend(): StorageBackend {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Fallback when storage is blocked
  }
  return createMemoryFallback();
}

interface CloudPlayerDoc {
  usernameKey: string;
  displayName: string;
  pin: string;
  appearance: CharacterAppearance;
  score: number;
  budget: number;
  reputation: number;
  week: number;
  yearCompleted: boolean;
  stats?: GameState['stats'];
  gameState: GameState;
  createdAt: string;
  updatedAt: string;
}

export class ClubStorageService {
  private backend: StorageBackend;
  private cloudAllowed: boolean;

  constructor(backend?: StorageBackend, enableCloud?: boolean) {
    this.backend = backend ?? getDefaultBackend();
    this.cloudAllowed = enableCloud ?? backend === undefined;
  }

  public isCloudEnabled(): boolean {
    return this.cloudAllowed && isCloudModeEnabled();
  }

  private hydrateProfile(profile: UserProfile): UserProfile {
    const gs = profile.gameState;
    const roomLevel = normalizeRoomLevel(gs.roomLevel);
    const tierCfg = getRoomTierConfig(roomLevel);

    const rawFurniture = (gs.furniture ?? []).map((item, idx) => ({
      ...item,
      instanceId: item.instanceId ?? `legacy_${item.id}_${idx}`,
      editable:
        item.editable !== undefined ? item.editable : item.placement === 'floor',
    }));
    const hydratedFurniture = relocateFurnitureOffBoardTable(rawFurniture, roomLevel);

    const fallbackBoard =
      gs.weeklyBoard && Array.isArray(gs.weeklyBoard.tasks)
        ? null
        : generateWeeklyBoard(gs.week ?? 1);

    return {
      ...profile,
      gameState: {
        ...gs,
        roomLevel,
        boardMemberCount: tierCfg.boardMemberCount,
        lastEvent: gs.lastEvent ?? createInitialGameState().lastEvent,
        furniture: hydratedFurniture,
        inventory: Array.isArray(gs.inventory) ? gs.inventory : [],
        purchasedItemIds: Array.isArray(gs.purchasedItemIds) ? gs.purchasedItemIds : [],
        weeklyBoard: fallbackBoard ? fallbackBoard.board : gs.weeklyBoard,
        recentTaskIds: Array.isArray(gs.recentTaskIds)
          ? gs.recentTaskIds
          : fallbackBoard?.nextRecentTaskIds ?? [],
        recentProposalIds: Array.isArray(gs.recentProposalIds)
          ? gs.recentProposalIds
          : fallbackBoard?.nextRecentProposalIds ?? [],
        usedMeetingIds: Array.isArray(gs.usedMeetingIds)
          ? gs.usedMeetingIds
          : fallbackBoard?.nextUsedMeetingIds ?? [],
        stats: gs.stats
          ? { ...createInitialCareerStats(), ...gs.stats }
          : createInitialCareerStats(),
        photoAlbum: Array.isArray(gs.photoAlbum) ? gs.photoAlbum : [],
      },
    };
  }

  private readAll(): Record<string, UserProfile> {
    try {
      const raw = this.backend.getItem(PROFILES_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const record = parsed as Record<string, UserProfile>;
        const hydrated: Record<string, UserProfile> = {};
        for (const [k, v] of Object.entries(record)) {
          hydrated[k] = this.hydrateProfile(v);
        }
        return hydrated;
      }
      return {};
    } catch {
      return {};
    }
  }

  private writeAll(map: Record<string, UserProfile>): void {
    try {
      this.backend.setItem(PROFILES_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  /**
   * Synchronous local authentication (used by unit tests & offline fallback).
   */
  public authenticate(rawUsername: string, rawPin: string): AuthOutcome {
    const error = validateCredentials(rawUsername, rawPin);
    if (error) {
      return { status: 'invalid', message: error };
    }

    const displayName = cleanDisplayName(rawUsername);
    const usernameKey = normalizeUsername(displayName);
    const pin = rawPin.trim();
    const profiles = this.readAll();
    const existing = profiles[usernameKey];

    if (!existing) {
      return {
        status: 'new',
        usernameKey,
        displayName,
        pin,
      };
    }

    if (existing.pin !== pin) {
      return {
        status: 'wrong_pin',
        message: 'Hatalı PIN! Bu kullanıcı adı farklı bir 4 haneli PIN ile kayıtlı.',
      };
    }

    return {
      status: 'existing',
      profile: existing,
    };
  }

  /**
   * Cloud-aware authentication: checks Firestore `players` collection when Firebase
   * is configured, falling back cleanly to localStorage if unconfigured or offline.
   */
  public async authenticateAsync(rawUsername: string, rawPin: string): Promise<AuthOutcome> {
    const error = validateCredentials(rawUsername, rawPin);
    if (error) {
      return { status: 'invalid', message: error };
    }

    const displayName = cleanDisplayName(rawUsername);
    const usernameKey = normalizeUsername(displayName);
    const pin = rawPin.trim();

    const db = this.cloudAllowed ? getFirestoreDb() : null;
    if (db) {
      try {
        const snap = await withTimeout(
          getDoc(doc(db, FIRESTORE_PLAYERS_COLLECTION, toFirestoreDocId(usernameKey)))
        );
        if (snap.exists()) {
          const data = snap.data() as CloudPlayerDoc;
          if (data.pin !== pin) {
            return {
              status: 'wrong_pin',
              message: 'Hatalı PIN! Bu kullanıcı adı farklı bir 4 haneli PIN ile kayıtlı.',
            };
          }
          const hydrated = this.hydrateProfile({
            usernameKey: data.usernameKey || usernameKey,
            displayName: data.displayName || displayName,
            pin: data.pin,
            appearance: data.appearance,
            gameState: data.gameState,
            createdAt: data.createdAt || new Date().toISOString(),
            updatedAt: data.updatedAt || new Date().toISOString(),
          });
          // Mirror cloud profile to local cache
          this.saveProfileLocalOnly(hydrated);
          return { status: 'existing', profile: hydrated };
        }
        // Not found in cloud -> check if exists locally and migrate up, else register new
        const localOutcome = this.authenticate(rawUsername, rawPin);
        if (localOutcome.status === 'existing') {
          void this.syncProfileToCloud(localOutcome.profile);
        }
        return localOutcome;
      } catch (err) {
        console.warn('Firestore giriş okuması başarısız, yerel kayda dönülüyor:', err);
      }
    }

    return this.authenticate(rawUsername, rawPin);
  }

  public createAndSaveProfile(
    displayName: string,
    pin: string,
    appearance: CharacterAppearance
  ): UserProfile {
    const cleaned = cleanDisplayName(displayName);
    const usernameKey = normalizeUsername(cleaned);
    const now = new Date().toISOString();

    const profile: UserProfile = {
      usernameKey,
      displayName: cleaned,
      pin: pin.trim(),
      appearance: { ...appearance },
      gameState: createInitialGameState(),
      createdAt: now,
      updatedAt: now,
    };

    this.saveProfile(profile);
    return profile;
  }

  private saveProfileLocalOnly(profile: UserProfile): void {
    const profiles = this.readAll();
    profiles[profile.usernameKey] = {
      ...profile,
      updatedAt: profile.updatedAt || new Date().toISOString(),
    };
    this.writeAll(profiles);
  }

  public saveProfile(profile: UserProfile): void {
    const stamped: UserProfile = {
      ...profile,
      updatedAt: new Date().toISOString(),
    };
    this.saveProfileLocalOnly(stamped);
    void this.syncProfileToCloud(stamped);
  }

  public loadProfile(rawUsername: string): UserProfile | null {
    const key = normalizeUsername(rawUsername);
    const profiles = this.readAll();
    return profiles[key] ?? null;
  }

  public updateGameState(usernameKey: string, gameState: GameState): void {
    const profiles = this.readAll();
    const existing = profiles[usernameKey];
    if (!existing) return;
    const updated: UserProfile = {
      ...existing,
      gameState,
      updatedAt: new Date().toISOString(),
    };
    profiles[usernameKey] = updated;
    this.writeAll(profiles);
  }

  /**
   * Silently syncs full player profile & leaderboard fields to Firestore `players` collection.
   * Safe no-op in Local Mode; swallows transient network errors cleanly.
   */
  public async syncProfileToCloud(profile: UserProfile): Promise<boolean> {
    if (!this.cloudAllowed || !profile || profile.usernameKey === 'demo') return false;
    const db = getFirestoreDb();
    if (!db) return false;

    try {
      const gs = profile.gameState;
      const payload: CloudPlayerDoc = stripUndefined({
        usernameKey: profile.usernameKey,
        displayName: profile.displayName,
        pin: profile.pin,
        appearance: profile.appearance,
        score: gs.resources.score,
        budget: gs.resources.budget,
        reputation: gs.resources.reputation,
        week: gs.week,
        yearCompleted: gs.phase === 'year_end',
        stats: gs.stats,
        gameState: gs,
        createdAt: profile.createdAt,
        updatedAt: new Date().toISOString(),
      });

      await setDoc(
        doc(db, FIRESTORE_PLAYERS_COLLECTION, toFirestoreDocId(profile.usernameKey)),
        payload,
        { merge: true }
      );
      return true;
    } catch (err) {
      console.warn('Bulut kaydı senkronize edilemedi (Yerel yedek korundu):', err);
      return false;
    }
  }

  /**
   * Fetches ranked Fizik Eğitim Kulübü leaderboard from Firestore `players` collection,
   * or cleanly builds the ranked list from localStorage when in Local Mode.
   */
  public async fetchLeaderboard(
    currentProfile?: UserProfile | null
  ): Promise<LeaderboardFetchResult> {
    const db = this.cloudAllowed ? getFirestoreDb() : null;
    let failedCloud = false;

    if (db) {
      try {
        const q = query(
          collection(db, FIRESTORE_PLAYERS_COLLECTION),
          orderBy('score', 'desc'),
          limit(100)
        );
        const snapshot = await withTimeout(getDocs(q));
        const cloudEntries: LeaderboardEntry[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Partial<CloudPlayerDoc>;
          if (!data.usernameKey || !data.displayName || !data.appearance) return;
          cloudEntries.push({
            usernameKey: data.usernameKey,
            displayName: data.displayName,
            appearance: data.appearance,
            week: data.week ?? data.gameState?.week ?? 1,
            score: data.score ?? data.gameState?.resources?.score ?? 0,
            reputation: data.reputation ?? data.gameState?.resources?.reputation ?? 45,
            budget: data.budget ?? data.gameState?.resources?.budget ?? 0,
            yearCompleted:
              Boolean(data.yearCompleted) || data.gameState?.phase === 'year_end',
            tasksCompleted: data.stats?.tasksCompleted ?? 0,
            eventsHosted: data.stats?.eventsHosted ?? 0,
            updatedAt: data.updatedAt ?? new Date().toISOString(),
          });
        });

        // Ensure current logged-in user reflects their latest in-memory score immediately
        if (currentProfile && currentProfile.usernameKey !== 'demo') {
          cloudEntries.push(profileToLeaderboardEntry(currentProfile));
        }

        return {
          entries: rankLeaderboardEntries(cloudEntries),
          source: 'cloud',
        };
      } catch (err) {
        failedCloud = true;
        console.warn('Firestore sıralama okunamadı, Yerel Mod verisi gösteriliyor:', err);
      }
    }

    const localProfiles = Object.values(this.readAll());
    const localEntries: LeaderboardEntry[] = localProfiles.map(profileToLeaderboardEntry);

    if (currentProfile) {
      localEntries.push(profileToLeaderboardEntry(currentProfile));
    }

    return {
      entries: rankLeaderboardEntries(localEntries),
      source: 'local',
      fallbackReason: failedCloud ? 'connection_or_rules' : 'unconfigured',
    };
  }

  public listSavedProfiles(): Array<{ displayName: string; week: number; score: number }> {
    const profiles = this.readAll();
    return Object.values(profiles)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map((p) => ({
        displayName: p.displayName,
        week: p.gameState.week,
        score: p.gameState.resources.score,
      }));
  }
}

export const storageService = new ClubStorageService();
