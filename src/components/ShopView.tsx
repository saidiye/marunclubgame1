import React, { useMemo, useState } from 'react';
import {
  getItemDisplayMeta,
  getShopItemById,
  SHOP_CATEGORY_LABELS,
  SHOP_ITEMS,
} from '../data/shopItems';
import { calculateWeeklyUpkeep, computeRoomMultipliers } from '../game/economy';
import {
  getRoomUpgradeEligibility,
  normalizeRoomLevel,
  ROOM_TIERS,
  RoomLevel,
} from '../game/roomExpansion';
import { getPurchaseEligibility } from '../game/shopLogic';
import { FurnitureSpritePreview } from '../pixel/FurnitureSprites';
import { PixelLockIcon } from '../pixel/HudIcons';
import {
  FloatingTextItem,
  GameState,
  InventoryEntry,
  ShopCategory,
  ShopItemId,
} from '../types/game';
import { soundFX } from '../utils/sound';

interface ShopViewProps {
  game: GameState;
  floatingTexts: FloatingTextItem[];
  recentlyPurchased: { entry: InventoryEntry; name: string } | null;
  onBuyItem: (itemId: ShopItemId) => void;
  onUpgradeRoom: (targetLevel: RoomLevel) => void;
  onPlaceFromInventory: (instanceId: string) => void;
  onDismissRecent: () => void;
}

type FilterTab = 'all' | ShopCategory | 'expansion' | 'inventory';

const EXPANSION_LEVELS: RoomLevel[] = [1, 2, 3];

export const ShopView: React.FC<ShopViewProps> = ({
  game,
  floatingTexts,
  recentlyPurchased,
  onBuyItem,
  onUpgradeRoom,
  onPlaceFromInventory,
  onDismissRecent,
}) => {
  const [filter, setFilter] = useState<FilterTab>('all');
  const currentRoomLevel = normalizeRoomLevel(game.roomLevel);
  const roomMultipliers = useMemo(
    () => computeRoomMultipliers(game.furniture, currentRoomLevel),
    [game.furniture, currentRoomLevel]
  );

  const filteredItems = useMemo(() => {
    if (filter === 'all') return SHOP_ITEMS;
    if (filter === 'inventory' || filter === 'expansion') return [];
    return SHOP_ITEMS.filter((item) => item.category === filter);
  }, [filter]);

  const filterTabs: Array<{ id: FilterTab; label: string }> = [
    { id: 'all', label: 'Tümü' },
    { id: 'floor', label: SHOP_CATEGORY_LABELS.floor },
    { id: 'wall_lamps', label: SHOP_CATEGORY_LABELS.wall_lamps },
    { id: 'marmara', label: SHOP_CATEGORY_LABELS.marmara },
    { id: 'newyear', label: SHOP_CATEGORY_LABELS.newyear },
    { id: 'expansion', label: `Oda Genişletme (Sv.${currentRoomLevel})` },
    { id: 'inventory', label: `Envanterim (${game.inventory.length})` },
  ];

  return (
    <section
      aria-label="Oda Mağazası ve Envanter"
      data-testid="shop-view"
      className="relative flex-1 min-h-0 flex flex-col overflow-hidden bg-[#231917]"
    >
      {/* Floating Resource Delta Feedback over Shop */}
      <div
        aria-live="polite"
        className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      >
        {floatingTexts.map((ft) => (
          <div
            key={ft.id}
            style={{
              left: `${ft.xPercent}%`,
              top: `${ft.yPercent}%`,
              color: ft.color,
            }}
            className="absolute animate-pixel-float font-pixel text-base sm:text-xl font-bold whitespace-nowrap pixel-text-shadow"
          >
            {ft.text}
          </div>
        ))}
      </div>

      {/* Header & Category Filter Strip */}
      <div className="shrink-0 bg-[#2C1E19] border-b-2 border-[#140D0B] px-2.5 sm:px-4 py-2">
        <div className="max-w-5xl mx-auto flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#FFF8E7]">
                Fizik Eğitim Kulübü Mağazası
              </h2>
              <p className="text-[11px] sm:text-xs text-[#C8B294]">
                Zemin, duvar ve oda genişletmeleri aktif görev, etkinlik ve toplantı kazançlarını çarpar
              </p>
            </div>
            <div
              data-testid="shop-active-multiplier"
              className="bg-[#231917] border-2 border-[#140D0B] px-2.5 py-1 text-[11px] sm:text-xs font-bold tabular-nums"
            >
              <span className="text-[#C8B294]">Oda Çarpanı: </span>
              <span className="text-[#F2B705]">+{roomMultipliers.scoreMultiplierPct}% Skor</span>
              <span className="text-[#785C4B]"> · </span>
              <span className="text-[#7DD3FC]">+{roomMultipliers.reputationMultiplierPct}% İtibar</span>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Mağaza kategorileri"
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              const isInventory = tab.id === 'inventory';
              const isExpansion = tab.id === 'expansion';
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  data-testid={`shop-tab-${tab.id}`}
                  aria-selected={active}
                  onClick={() => {
                    soundFX.playClick();
                    setFilter(tab.id);
                  }}
                  className={`pixel-btn min-h-[38px] px-2.5 py-1 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? isInventory
                        ? 'bg-[#D99404] text-[#1A110F]'
                        : isExpansion
                          ? 'bg-[#2E6F40] text-[#FFFDF5]'
                          : 'bg-[#245791] text-[#FFFDF5]'
                      : isInventory && game.inventory.length > 0
                        ? 'bg-[#543A22] text-[#FFE680]'
                        : isExpansion
                          ? 'bg-[#2B4333] text-[#CFEFD9]'
                          : 'bg-[#422D26] text-[#DFC8A6]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick Post-Purchase Action Bar ("Hemen Odaya Yerleştir") */}
      {recentlyPurchased && (
        <div
          role="status"
          data-testid="post-purchase-banner"
          className="shrink-0 bg-[#254A2A] border-b-2 border-[#140D0B] px-3 py-2"
        >
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs sm:text-sm font-bold text-[#E6FFE9]">
              {recentlyPurchased.name} envanterine eklendi!
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="quick-place-btn"
                onClick={() => onPlaceFromInventory(recentlyPurchased.entry.instanceId)}
                className="pixel-btn bg-[#F2B705] text-[#1A110F] px-3 py-1.5 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
              >
                Odaya Yerleştir
              </button>
              <button
                type="button"
                onClick={onDismissRecent}
                aria-label="Bildirimi kapat"
                className="text-xs font-bold text-[#B8E6BE] hover:text-white px-1.5 cursor-pointer"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scrollable Catalog, Room Expansion, or Inventory Grid */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2.5 sm:px-4 py-3">
        <div className="max-w-5xl mx-auto">
          {filter === 'expansion' ? (
            <div className="flex flex-col gap-3 pb-3" data-testid="room-expansion-panel">
              <div className="pixel-box bg-[#2C1E19] px-3.5 py-2.5 flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#F2B705]">
                    Kademeli Oda Genişletme ve Yönetim Kurulu Masası
                  </h3>
                  <p className="text-xs text-[#DFC8A6] mt-0.5">
                    Oda büyüdükçe orta kulüp masası genişler, dizüstü bilgisayar başında çalışan
                    Yönetim Kurulu üyesi sayısı artar ve duvar/zemin kapasitesi büyür.
                  </p>
                </div>
                <span className="bg-[#1D4E89] border-2 border-[#140D0B] px-2.5 py-1 text-xs font-bold text-[#FFFDF5] whitespace-nowrap">
                  Mevcut: Seviye {currentRoomLevel} ({ROOM_TIERS[currentRoomLevel].gridSize}x
                  {ROOM_TIERS[currentRoomLevel].gridSize})
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {EXPANSION_LEVELS.map((level) => {
                  const cfg = ROOM_TIERS[level];
                  const eligibility = getRoomUpgradeEligibility(game, level);
                  const isCurrent = currentRoomLevel === level;
                  const isOwned = currentRoomLevel >= level;
                  const upkeep = calculateWeeklyUpkeep({
                    roomLevel: level,
                    boardMemberCount: cfg.boardMemberCount,
                  });

                  return (
                    <article
                      key={level}
                      data-testid={`room-tier-card-${level}`}
                      className={`pixel-box p-3.5 flex flex-col justify-between gap-3 ${
                        isCurrent
                          ? 'bg-[#283B2E] ring-2 ring-[#6FD17D]'
                          : isOwned
                            ? 'bg-[#2B2420] opacity-85'
                            : 'bg-[#362520]'
                      }`}
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="bg-[#1D4E89] border-2 border-[#140D0B] px-2 py-0.5 text-[11px] font-bold text-[#FFFDF5]">
                            {cfg.gridSize}x{cfg.gridSize} Oda
                          </span>
                          <span className="text-xs font-bold text-[#F2B705]">
                            {cfg.boardMemberCount} YK Üyesi
                          </span>
                        </div>

                        <div>
                          <h4 className="text-sm sm:text-base font-bold text-[#FFF8E7]">
                            {cfg.title}
                          </h4>
                          <p className="text-xs text-[#C8B294] mt-0.5">{cfg.subtitle}</p>
                        </div>

                        <ul className="space-y-1 text-xs text-[#F4E6D0] border-t-2 border-[#231713] pt-2">
                          {cfg.features.map((feat, idx) => (
                            <li key={idx} className="leading-snug">
                              • {feat}
                            </li>
                          ))}
                        </ul>

                        <div className="bg-[#231917] border-2 border-[#140D0B] px-2.5 py-1.5 text-[11px] flex flex-col gap-0.5 tabular-nums">
                          <span className="text-[#F2B705] font-bold">
                            Kalıcı Oda Çarpanı: +%{cfg.bonusScoreMultiplierPct} Skor · +%
                            {cfg.bonusReputationMultiplierPct} İtibar
                          </span>
                          <span className="text-[#D5BE9E]">
                            Haftalık Sabit Gider: {upkeep.totalUpkeep}₺/hafta
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t-2 border-[#231713]">
                        <div className="text-xs font-bold tabular-nums">
                          {cfg.price === 0 ? (
                            <span className="text-[#6FD17D]">Başlangıç</span>
                          ) : (
                            <span className="text-[#6FD17D]">
                              {cfg.price.toLocaleString('tr-TR')}₺
                            </span>
                          )}
                        </div>

                        {isCurrent ? (
                          <span className="px-2.5 py-1 bg-[#254A2A] border-2 border-[#140D0B] text-xs font-bold text-[#E6FFE9]">
                            Mevcut Oda
                          </span>
                        ) : isOwned ? (
                          <span className="px-2.5 py-1 bg-[#231917] border-2 border-[#140D0B] text-xs font-bold text-[#C8B294]">
                            Tamamlandı
                          </span>
                        ) : eligibility.reason === 'requires_previous' ? (
                          <div className="flex items-center gap-1 px-2.5 py-1.5 bg-[#231917] border-2 border-[#140D0B] text-xs font-bold text-[#D5BE9E]">
                            <PixelLockIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>Önce Seviye {level - 1}</span>
                          </div>
                        ) : eligibility.reason === 'locked_score' ? (
                          <div className="flex items-center gap-1 px-2.5 py-1.5 bg-[#231917] border-2 border-[#140D0B] text-xs font-bold text-[#D5BE9E]">
                            <PixelLockIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{cfg.minScore} Skor Gerekir</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={!eligibility.canUpgrade}
                            data-testid={`upgrade-room-btn-${level}`}
                            onClick={() => onUpgradeRoom(level)}
                            className={`pixel-btn min-h-[38px] px-3 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                              eligibility.canUpgrade
                                ? 'bg-[#46964B] text-[#FFFDF5]'
                                : 'bg-[#4A332B] text-[#B89F84]'
                            }`}
                          >
                            {eligibility.reason === 'insufficient_budget'
                              ? 'Bütçe Yetersiz'
                              : 'Odayı Genişlet'}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : filter === 'inventory' ? (
            game.inventory.length === 0 ? (
              <div className="pixel-box bg-[#362520] p-6 text-center max-w-md mx-auto my-6">
                <p className="text-base font-bold text-[#F2B705]">Depon şu an boş!</p>
                <p className="text-xs sm:text-sm text-[#D5BE9E] mt-1.5">
                  Mağazadan yeni zemin veya duvar eşyaları satın alabilir ya da oda düzenleme
                  modundan mevcut eşyalarını depoya kaldırabilirsin.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setFilter('all');
                  }}
                  className="pixel-btn mt-4 bg-[#245791] text-[#FFFDF5] px-4 py-2 text-sm font-bold cursor-pointer"
                >
                  Mağazaya Göz At
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {game.inventory.map((entry) => {
                  const meta = getItemDisplayMeta(entry.itemId);
                  const shopDef = getShopItemById(entry.itemId);
                  const isWall = meta.placementKind === 'wall';
                  return (
                    <article
                      key={entry.instanceId}
                      data-testid={`inventory-card-${entry.itemId}`}
                      className="pixel-box bg-[#362520] p-3 flex items-center gap-3"
                    >
                      <div className="bg-[#261915] border-2 border-[#140D0B] p-1 shrink-0">
                        <FurnitureSpritePreview itemId={entry.itemId} className="w-14 h-14" />
                      </div>
                      <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <h3 className="text-sm font-bold text-[#FFF8E7] truncate">{meta.name}</h3>
                          <span
                            className={`text-[10px] font-bold shrink-0 px-1.5 py-0.5 border border-[#140D0B] ${
                              isWall
                                ? 'bg-[#1D4E89] text-[#E6F4FF]'
                                : 'bg-[#452F27] text-[#DFC8A6]'
                            }`}
                          >
                            {isWall ? 'Duvar' : 'Zemin'}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#F2B705] font-bold">
                          {shopDef
                            ? `Odaya koy: +%${shopDef.scoreMultiplierPct} Skor · +%${shopDef.reputationMultiplierPct} İtibar`
                            : 'Depoda hazır bekliyor'}
                        </p>
                        <button
                          type="button"
                          onClick={() => onPlaceFromInventory(entry.instanceId)}
                          className="pixel-btn bg-[#46964B] text-[#FFFDF5] px-3 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap self-start"
                        >
                          {isWall ? 'Duvara As' : 'Odaya Yerleştir'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pb-2">
              {filteredItems.map((item) => {
                const eligibility = getPurchaseEligibility(game, item);
                const isScoreLocked = eligibility.reason === 'locked_score';
                const isTooExpensive = eligibility.reason === 'insufficient_budget';
                const ownedCount =
                  game.inventory.filter((e) => e.itemId === item.id).length +
                  game.furniture.filter((f) => f.id === item.id).length;
                const isWall = item.placementKind === 'wall';

                return (
                  <article
                    key={item.id}
                    data-testid={`shop-item-${item.id}`}
                    className={`pixel-box p-3 flex flex-col justify-between gap-2.5 ${
                      isScoreLocked ? 'bg-[#2B1F1B] opacity-85' : 'bg-[#362520]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative bg-[#261915] border-2 border-[#140D0B] p-1 shrink-0">
                        <FurnitureSpritePreview
                          itemId={item.id}
                          className={`w-14 h-14 ${isScoreLocked ? 'grayscale opacity-60' : ''}`}
                        />
                        {isScoreLocked && (
                          <div className="absolute inset-0 flex items-center justify-center bg-[#140D0B]/45">
                            <PixelLockIcon className="w-6 h-6" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1 flex-wrap">
                          <span className="text-[11px] text-[#C8B294]">
                            {SHOP_CATEGORY_LABELS[item.category]}
                            {ownedCount > 0 ? ` · Sahip: ${ownedCount}` : ''}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.5 border border-[#140D0B] ${
                              isWall
                                ? 'bg-[#1D4E89] text-[#E6F4FF]'
                                : 'bg-[#452F27] text-[#DFC8A6]'
                            }`}
                          >
                            {isWall ? 'Duvar' : 'Zemin'}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#FFF8E7] leading-snug mt-0.5">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#DFC8A6] leading-snug mt-1">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {/* Active Multiplier Metrics + Buy / Locked CTA */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t-2 border-[#231713]">
                      <div className="text-[11px] sm:text-xs font-bold tabular-nums flex flex-col leading-tight">
                        <span className="text-[#F2B705]">
                          +%{item.scoreMultiplierPct} Skor · +%{item.reputationMultiplierPct} İtibar
                        </span>
                        <span className="text-[#6FD17D]">{item.price.toLocaleString('tr-TR')}₺</span>
                      </div>

                      {isScoreLocked ? (
                        <div className="flex items-center gap-1 px-2.5 py-1.5 bg-[#231917] border-2 border-[#140D0B] text-xs font-bold text-[#D5BE9E] whitespace-nowrap">
                          <PixelLockIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.minScore} Skor Gerekir</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={isTooExpensive}
                          data-testid={`buy-btn-${item.id}`}
                          onClick={() => onBuyItem(item.id)}
                          className={`pixel-btn min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                            isTooExpensive
                              ? 'bg-[#4A332B] text-[#B89F84]'
                              : 'bg-[#46964B] text-[#FFFDF5]'
                          }`}
                        >
                          {isTooExpensive ? 'Bütçe Yetersiz' : 'Satın Al'}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
