import { CharacterAppearance, UserProfile } from '../types/game';

export interface LeaderboardEntry {
  usernameKey: string;
  displayName: string;
  appearance: CharacterAppearance;
  week: number;
  score: number;
  reputation: number;
  budget: number;
  yearCompleted: boolean;
  tasksCompleted: number;
  eventsHosted: number;
  updatedAt: string;
}

export interface RankedLeaderboardEntry extends LeaderboardEntry {
  rank: number;
}

export function profileToLeaderboardEntry(profile: UserProfile): LeaderboardEntry {
  const gs = profile.gameState;
  return {
    usernameKey: profile.usernameKey,
    displayName: profile.displayName,
    appearance: profile.appearance,
    week: gs.week,
    score: gs.resources.score,
    reputation: gs.resources.reputation,
    budget: gs.resources.budget,
    yearCompleted: gs.phase === 'year_end',
    tasksCompleted: gs.stats?.tasksCompleted ?? 0,
    eventsHosted: gs.stats?.eventsHosted ?? 0,
    updatedAt: profile.updatedAt,
  };
}

/**
 * Pure descending rank sort by Club Score (tie-break: Reputation desc, Week desc, Name asc).
 */
export function rankLeaderboardEntries(entries: LeaderboardEntry[]): RankedLeaderboardEntry[] {
  const deduped = new Map<string, LeaderboardEntry>();
  for (const item of entries) {
    const existing = deduped.get(item.usernameKey);
    if (!existing || item.score >= existing.score) {
      deduped.set(item.usernameKey, item);
    }
  }

  return Array.from(deduped.values())
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.reputation !== a.reputation) return b.reputation - a.reputation;
      if (b.week !== a.week) return b.week - a.week;
      return a.displayName.localeCompare(b.displayName, 'tr-TR');
    })
    .map((entry, idx) => ({
      ...entry,
      rank: idx + 1,
    }));
}

export function findPlayerRank(
  ranked: RankedLeaderboardEntry[],
  usernameKey: string
): {
  rank: number | null;
  total: number;
  entry: RankedLeaderboardEntry | null;
} {
  const entry = ranked.find((e) => e.usernameKey === usernameKey) ?? null;
  return {
    rank: entry ? entry.rank : null,
    total: ranked.length,
    entry,
  };
}

export interface ShareScoreParams {
  displayName: string;
  week: number;
  score: number;
  rank: number | null;
  totalPlayers?: number;
  yearCompleted?: boolean;
  archetype?: string;
}

/**
 * Builds a witty WhatsApp-ready Turkish score sharing message.
 */
export function buildShareScoreText(params: ShareScoreParams): string {
  const scoreFormatted = params.score.toLocaleString('tr-TR');
  const rankSnippet = params.rank ? `#${params.rank} sıradayım` : 'yarıştayım';

  if (params.yearCompleted) {
    const titlePart = params.archetype ? ` "${params.archetype}" unvanıyla` : '';
    const rankTail = params.rank ? ` (#${params.rank} sıra)` : '';
    return `Marmara Üniversitesi Fizik Eğitim Kulübü'nde 30 haftalık akademik yılı${titlePart} ${scoreFormatted} puanla tamamladım${rankTail}! Sen daha iyi yönetebilir misin?`;
  }

  return `Marmara Üniversitesi Fizik Eğitim Kulübü'nde ${params.week}. haftada ${scoreFormatted} puanla ${rankSnippet}! Sen daha iyi yönetebilir misin?`;
}

/**
 * Reliable cross-browser clipboard copy helper (works on mobile Safari, Android Chrome, and iframes).
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    if (typeof document !== 'undefined') {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(ta);
      return copied;
    }
  } catch {
    return false;
  }
  return false;
}
