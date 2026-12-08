import React, { useEffect } from 'react';
import { PolaroidPhotoCanvas } from '../pixel/PolaroidPhotoCanvas';
import { CharacterAppearance, PhotoMemory } from '../types/game';
import { soundFX } from '../utils/sound';

interface PolaroidModalProps {
  photo: PhotoMemory | null;
  appearance: CharacterAppearance;
  onClose: () => void;
}

export const PolaroidModal: React.FC<PolaroidModalProps> = ({
  photo,
  appearance,
  onClose,
}) => {
  useEffect(() => {
    if (!photo) return;
    soundFX.playCameraShutter();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [photo, onClose]);

  if (!photo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="polaroid-modal-title"
      data-testid="polaroid-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#120B09]/85 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm my-auto flex flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#245791] text-[#FFFDF5] border-2 border-[#140D0B] px-3 py-1 text-xs font-bold shadow-[3px_3px_0_#140D0B]">
          ★ Yeni Kulüp Hatıra Fotoğrafı!
        </div>

        {/* Authentic Tilted Pixel Polaroid Frame */}
        <div className="w-full bg-[#FAF6EC] text-[#1F1714] border-[3px] border-[#140D0B] shadow-[6px_6px_0_#140D0B] p-3 pb-4 -rotate-1 flex flex-col gap-2.5">
          {/* Pixel Photo Print */}
          <div className="border-2 border-[#1A110F] bg-[#140D0B] overflow-hidden">
            <PolaroidPhotoCanvas sceneType={photo.sceneType} appearance={appearance} />
          </div>

          {/* Polaroid Bottom Margin Notes */}
          <div className="px-1 flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[#6E5444]">
              <span className="truncate">{photo.sourceLabel}</span>
              <span className="shrink-0 font-pixel">{photo.termLabel}</span>
            </div>
            <h2
              id="polaroid-modal-title"
              className="text-sm sm:text-base font-bold text-[#14294A] leading-tight"
            >
              {photo.title}
            </h2>
            <p className="text-xs text-[#3C2C24] leading-snug italic">
              “{photo.caption}”
            </p>
          </div>
        </div>

        <button
          type="button"
          data-testid="polaroid-close-btn"
          onClick={onClose}
          className="pixel-btn w-full min-h-[46px] bg-[#46964B] text-[#FFFDF5] font-bold text-sm sm:text-base cursor-pointer"
        >
          Albüme Kaydet & Devam Et
        </button>
      </div>
    </div>
  );
};
