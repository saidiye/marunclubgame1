import React from 'react';
import { getItemDisplayMeta } from '../data/shopItems';
import { FurnitureSpritePreview } from '../pixel/FurnitureSprites';
import { InventoryEntry } from '../types/game';
import { soundFX } from '../utils/sound';

interface RoomEditBarProps {
  inventory: InventoryEntry[];
  selectedInventoryId: string | null;
  movingItemName: string | null;
  onSelectInventoryItem: (instanceId: string | null) => void;
  onCancelMove: () => void;
  onOpenShop: () => void;
  onFinishEdit: () => void;
}

/**
 * Mobile-friendly "Tap to Select, Tap Empty Green Tile to Place" dock shown in Room Edit Mode.
 */
export const RoomEditBar: React.FC<RoomEditBarProps> = ({
  inventory,
  selectedInventoryId,
  movingItemName,
  onSelectInventoryItem,
  onCancelMove,
  onOpenShop,
  onFinishEdit,
}) => {
  const selectedEntry = inventory.find((e) => e.instanceId === selectedInventoryId) ?? null;
  const selectedName = selectedEntry ? getItemDisplayMeta(selectedEntry.itemId).name : null;

  let statusHint = 'Depodan eşya seç veya odadaki eşyaya dokunup taşı/kaldır';
  if (movingItemName) {
    statusHint = `“${movingItemName}” taşınıyor — boş yeşil bir kareye dokun!`;
  } else if (selectedName) {
    statusHint = `“${selectedName}” seçili — yerleştirmek için yeşil bir kareye dokun!`;
  }

  return (
    <section
      aria-label="Oda düzenleme envanter çubuğu"
      data-testid="room-edit-bar"
      className="w-full shrink-0 px-2.5 sm:px-4 pb-1.5 z-20"
    >
      <div className="max-w-5xl mx-auto pixel-box bg-[#362520] px-3 py-2 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="min-w-0 flex-1">
            <span className="text-xs font-bold text-[#F2B705]">Oda Düzenleme Modu</span>
            <p className="text-xs text-[#FBF4E4] leading-snug truncate">{statusHint}</p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {movingItemName && (
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  onCancelMove();
                }}
                className="pixel-btn bg-[#6E2A22] text-[#FFF4ED] px-2.5 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Taşımayı İptal Et
              </button>
            )}
            <button
              type="button"
              data-testid="finish-edit-btn"
              onClick={onFinishEdit}
              className="pixel-btn bg-[#46964B] text-[#FFFDF5] px-3 py-1.5 text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              Düzenlemeyi Bitir
            </button>
          </div>
        </div>

        {/* Horizontal scrollable Inventory Tray */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {inventory.length === 0 ? (
            <div className="w-full flex items-center justify-between gap-2 py-1">
              <span className="text-xs text-[#C8B294]">
                Depoda bekleyen eşya yok. Odadaki eşyaları taşıyabilir veya mağazadan yenisini
                alabilirsin.
              </span>
              <button
                type="button"
                onClick={onOpenShop}
                className="pixel-btn bg-[#245791] text-[#FFFDF5] px-2.5 py-1 text-xs font-bold whitespace-nowrap cursor-pointer shrink-0"
              >
                Mağazaya Git
              </button>
            </div>
          ) : (
            inventory.map((entry) => {
              const meta = getItemDisplayMeta(entry.itemId);
              const isSelected = entry.instanceId === selectedInventoryId;
              return (
                <button
                  key={entry.instanceId}
                  type="button"
                  data-testid={`edit-inv-${entry.itemId}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    soundFX.playClick();
                    onSelectInventoryItem(isSelected ? null : entry.instanceId);
                  }}
                  className={`pixel-btn shrink-0 px-2 py-1 flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#245791] text-[#FFFDF5] ring-2 ring-[#F2B705]'
                      : 'bg-[#261915] text-[#DFC8A6]'
                  }`}
                >
                  <FurnitureSpritePreview itemId={entry.itemId} className="w-9 h-9" />
                  <span className="text-xs font-bold whitespace-nowrap max-w-[175px] truncate">
                    {meta.name}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
