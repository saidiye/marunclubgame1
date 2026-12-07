import React, { useCallback, useEffect, useState } from 'react';
import {
  buildShareScoreText,
  copyTextToClipboard,
  findPlayerRank,
  RankedLeaderboardEntry,
} from '../game/leaderboardLogic';
import {
  PixelMedalIcon,
  PixelRefreshIcon,
  PixelReputationIcon,
  PixelShareIcon,
  PixelTrophyIcon,
} from '../pixel/HudIcons';
import { storageService } from '../services/storageService';
import { UserProfile } from '../types/game';
import { soundFX } from '../utils/sound';
import { CharacterPortraitCanvas } from './CharacterPortraitCanvas';

interface LeaderboardPanelProps {
  currentProfile: UserProfile;
}

export const LeaderboardPanel: React.FC<LeaderboardPanelProps> = ({ currentProfile }) => {
  const [entries, setEntries] = useState<RankedLeaderboardEntry[]>([]);
  const [source, setSource] = useState<'cloud' | 'local'>(() =>
    storageService.isCloudEnabled() ? 'cloud' : 'local'
  );
  const [fallbackReason, setFallbackReason] = useState<
    'unconfigured' | 'connection_or_rules' | undefined
  >(undefined);
  const [loading, setLoading] = useState<boolean>(true);
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);

  const loadRankings = useCallback(
    async (withSound = false) => {
      if (withSound) soundFX.playClick();
      setLoading(true);
      try {
        if (currentProfile.usernameKey !== 'demo') {
          await storageService.syncProfileToCloud(currentProfile);
        }
        const res = await storageService.fetchLeaderboard(currentProfile);
        setEntries(res.entries);
        setSource(res.source);
        setFallbackReason(res.fallbackReason);
      } finally {
        setLoading(false);
      }
    },
    [currentProfile]
  );

  useEffect(() => {
    void loadRankings(false);
  }, [loadRankings]);

  const myRanking = findPlayerRank(entries, currentProfile.usernameKey);

  const handleShareScore = async () => {
    soundFX.playBoost();
    const shareText = buildShareScoreText({
      displayName: currentProfile.displayName,
      week: currentProfile.gameState.week,
      score: currentProfile.gameState.resources.score,
      rank: myRanking.rank,
      totalPlayers: myRanking.total,
      yearCompleted: currentProfile.gameState.phase === 'year_end',
      archetype: currentProfile.gameState.yearSummary?.presidentArchetype,
    });
    const ok = await copyTextToClipboard(shareText);
    if (ok) {
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2600);
    }
  };

  return (
    <section
      aria-label="Fizik Eğitim Kulübü Liderlik Tablosu"
      data-testid="leaderboard-panel"
      className="relative flex-1 min-h-0 flex flex-col overflow-hidden bg-[#231917]"
    >
      {/* Top Info Strip: Cloud vs Local Mode + Sticky Player Summary Card */}
      <div className="shrink-0 bg-[#2C1E19] border-b-2 border-[#140D0B] px-2.5 sm:px-4 py-2.5">
        <div className="max-w-4xl mx-auto flex flex-col gap-2">
          {/* Header Row + Refresh Button */}
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-[#FFF8E7] truncate">
                Fizik Eğitim Kulübü Sıralaması
              </h2>
              <p className="text-[11px] sm:text-xs text-[#C8B294] truncate">
                Marmara Üniversitesi başkanları toplam Kulüp Skoru’na göre sıralanır
              </p>
            </div>

            <button
              type="button"
              disabled={loading}
              data-testid="leaderboard-refresh-btn"
              onClick={() => void loadRankings(true)}
              className="pixel-btn min-h-[38px] px-2.5 sm:px-3 py-1.5 bg-[#4A332B] text-[#FFF8E7] text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <PixelRefreshIcon className={`w-4 h-4 shrink-0 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Yükleniyor' : 'Yenile'}</span>
            </button>
          </div>

          {/* Local Mode / Cloud Status Info Strip */}
          {source === 'local' ? (
            <div
              role="status"
              data-testid="leaderboard-local-banner"
              className="bg-[#543A18] border-2 border-[#140D0B] px-2.5 py-1.5 text-[11px] sm:text-xs font-bold text-[#FFE8A3] flex items-center justify-between gap-2 flex-wrap"
            >
              <span>
                {fallbackReason === 'connection_or_rules'
                  ? 'Bulut bağlantısı kurulamadı (Yerel yedek aktif — Firestore kurallarını kontrol edin)'
                  : 'Yerel Mod: Canlı sıralama için Firebase bilgilerini ekleyin'}
              </span>
              <span className="text-[10px] text-[#F2D184]">Bu cihazdaki kayıtlar gösteriliyor</span>
            </div>
          ) : (
            <div
              role="status"
              data-testid="leaderboard-cloud-banner"
              className="bg-[#234A2B] border-2 border-[#140D0B] px-2.5 py-1 text-[11px] font-bold text-[#D9FFE0]"
            >
              Canlı Bulut Sıralaması · Firebase Firestore Bağlı
            </div>
          )}

          {/* Fixed Player Summary Card ("Senin Sıran: #X / Toplam Y Üye") */}
          <div
            data-testid="leaderboard-my-summary"
            className="pixel-box bg-[#1F3554] p-2.5 sm:p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CharacterPortraitCanvas
                appearance={currentProfile.appearance}
                className="w-11 h-11 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#FFE680] leading-tight">
                  Senin Sıran:{' '}
                  <span className="font-pixel text-sm sm:text-base text-[#FFFDF5] tabular-nums">
                    {myRanking.rank ? `#${myRanking.rank}` : '—'}
                  </span>{' '}
                  / Toplam {myRanking.total} Üye
                </p>
                <div className="flex items-center gap-2.5 flex-wrap text-xs text-[#DFEEFF] mt-0.5 tabular-nums">
                  <span className="font-bold text-[#FFFDF5] truncate">
                    {currentProfile.displayName}
                  </span>
                  <span className="font-pixel text-[#F2B705] font-bold">
                    {currentProfile.gameState.resources.score.toLocaleString('tr-TR')} Skor
                  </span>
                  <span className="text-[#93C5FD]">
                    H.{currentProfile.gameState.week}/30
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              data-testid="leaderboard-share-btn"
              onClick={() => void handleShareScore()}
              className={`pixel-btn min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                copiedNotice
                  ? 'bg-[#46964B] text-[#FFFDF5]'
                  : 'bg-[#F2B705] text-[#1A110F]'
              }`}
            >
              <PixelShareIcon className="w-4 h-4 shrink-0" />
              <span>{copiedNotice ? 'Panoya Kopyalandı!' : 'Skorunu Paylaş'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable Ranked Leaderboard Rows */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2.5 sm:px-4 py-3">
        <div className="max-w-4xl mx-auto flex flex-col gap-2 pb-2" data-testid="leaderboard-list">
          {loading && entries.length === 0 ? (
            <div className="pixel-box bg-[#362520] p-6 text-center text-sm text-[#DFC8A6]">
              Sıralama yükleniyor...
            </div>
          ) : entries.length === 0 ? (
            <div className="pixel-box bg-[#362520] p-6 text-center text-sm text-[#DFC8A6]">
              Henüz sıralamada üye görünmüyor.
            </div>
          ) : (
            entries.map((entry) => {
              const isMe = entry.usernameKey === currentProfile.usernameKey;
              const isTopThree = entry.rank === 1 || entry.rank === 2 || entry.rank === 3;

              return (
                <article
                  key={entry.usernameKey}
                  data-testid={`leaderboard-row-${entry.usernameKey}`}
                  data-is-current-user={isMe ? 'true' : 'false'}
                  className={`pixel-box p-2.5 sm:p-3 flex items-center justify-between gap-2 sm:gap-3 ${
                    isMe
                      ? 'bg-[#203859] ring-2 ring-[#F2B705]'
                      : isTopThree
                        ? 'bg-[#3B2922]'
                        : 'bg-[#33221D]'
                  }`}
                >
                  {/* Left: Rank Badge + Pixel Avatar + Name & Week */}
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 shrink-0 bg-[#231917] border-2 border-[#140D0B] flex items-center justify-center">
                      {entry.rank === 1 || entry.rank === 2 || entry.rank === 3 ? (
                        <PixelMedalIcon rank={entry.rank} className="w-6 h-6" />
                      ) : (
                        <span className="font-pixel text-xs sm:text-sm font-bold text-[#DFC8A6] tabular-nums">
                          #{entry.rank}
                        </span>
                      )}
                    </div>

                    <CharacterPortraitCanvas
                      appearance={entry.appearance}
                      className="w-10 h-10 shrink-0"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-[#FFF8E7] truncate">
                          {entry.displayName}
                        </h3>
                        {isMe && (
                          <span className="shrink-0 px-1.5 py-0.5 bg-[#F2B705] border border-[#140D0B] text-[10px] font-bold text-[#1A110F] leading-none">
                            Sen
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap mt-0.5">
                        {entry.yearCompleted ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#6E4A06] border border-[#140D0B] text-[10px] sm:text-[11px] font-bold text-[#FFE680]">
                            <PixelTrophyIcon className="w-3 h-3 shrink-0" />
                            <span>Yılı Tamamladı</span>
                          </span>
                        ) : (
                          <span className="text-[11px] sm:text-xs text-[#C8B294] tabular-nums">
                            Hafta {entry.week}/30
                          </span>
                        )}
                        <span className="inline-flex items-center gap-0.5 text-[11px] sm:text-xs font-bold text-[#FF8A7A] tabular-nums">
                          <PixelReputationIcon className="w-3 h-3 shrink-0" />
                          %{entry.reputation}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Total Club Score */}
                  <div className="shrink-0 text-right bg-[#231917] border-2 border-[#140D0B] px-2.5 py-1.5 min-w-[74px] sm:min-w-[90px]">
                    <span className="block text-[10px] text-[#C8B294] leading-none">Skor</span>
                    <span className="font-pixel text-sm sm:text-base font-bold text-[#F2B705] tabular-nums">
                      {entry.score.toLocaleString('tr-TR')}
                    </span>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
