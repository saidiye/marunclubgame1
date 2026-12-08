import React, { useEffect, useState } from 'react';
import { PolaroidPhotoCanvas } from '../pixel/PolaroidPhotoCanvas';
import { CharacterAppearance, PhotoMemory } from '../types/game';

interface PhotoAlbumModalProps {
  open: boolean;
  photos: PhotoMemory[];
  appearance: CharacterAppearance;
  onClose: () => void;
}

export const PhotoAlbumModal: React.FC<PhotoAlbumModalProps> = ({
  open,
  photos,
  appearance,
  onClose,
}) => {
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoMemory | null>(null);

  useEffect(() => {
    if (!open) {
      setSelectedPhoto(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedPhoto) {
          setSelectedPhoto(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, selectedPhoto]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-album-title"
      data-testid="photo-album-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#120B09]/88 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="pixel-box bg-[#382620] text-[#FBF4E4] w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 bg-[#2B1C17] border-b-2 border-[#140D0B]">
          <div className="min-w-0">
            <h2
              id="photo-album-title"
              className="text-base sm:text-lg font-bold text-[#FFF8E7] truncate"
            >
              Fizik Eğitim Kulübü · Hatıra Albümü
            </h2>
            <p className="text-[11px] sm:text-xs text-[#C8B294]">
              Sosyal etkinliklerden biriken pixel-art Polaroid anıların ({photos.length} fotoğraf)
            </p>
          </div>
          <button
            type="button"
            data-testid="album-close-btn"
            onClick={onClose}
            aria-label="Albümü kapat"
            className="pixel-btn w-9 h-9 bg-[#4A332B] text-[#FBF4E4] font-bold text-base flex items-center justify-center cursor-pointer shrink-0"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {selectedPhoto ? (
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                className="pixel-btn self-start px-3 py-1.5 bg-[#4A332B] text-[#FBF4E4] text-xs font-bold cursor-pointer"
              >
                ← Tüm Albüme Dön
              </button>
              <div className="w-full max-w-sm bg-[#FAF6EC] text-[#1F1714] border-[3px] border-[#140D0B] shadow-[5px_5px_0_#140D0B] p-3 pb-4 flex flex-col gap-2">
                <div className="border-2 border-[#1A110F] bg-[#140D0B] overflow-hidden">
                  <PolaroidPhotoCanvas
                    sceneType={selectedPhoto.sceneType}
                    appearance={appearance}
                  />
                </div>
                <div className="px-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-[#6E5444]">
                    <span>{selectedPhoto.sourceLabel}</span>
                    <span className="font-pixel">{selectedPhoto.termLabel}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#14294A] mt-0.5">
                    {selectedPhoto.title}
                  </h3>
                  <p className="text-xs text-[#3C2C24] italic mt-0.5">
                    “{selectedPhoto.caption}”
                  </p>
                </div>
              </div>
            </div>
          ) : photos.length === 0 ? (
            <div className="bg-[#261915] border-2 border-[#140D0B] p-6 text-center flex flex-col items-center gap-2">
              <p className="text-sm sm:text-base font-bold text-[#F2B705]">
                Albümün henüz boş!
              </p>
              <p className="text-xs sm:text-sm text-[#DFC8A6] max-w-md">
                Görevler sekmesinden seminer, gözlem gecesi veya ortak kulüp etkinliği
                düzenlediğinde kulübünün pixel-art Polaroid hatıra fotoğrafları otomatik olarak
                burada birikecek.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  data-testid={`album-photo-card-${idx}`}
                  onClick={() => setSelectedPhoto(photo)}
                  className="bg-[#FAF6EC] text-[#1F1714] border-2 border-[#140D0B] shadow-[3px_3px_0_#140D0B] p-2 pb-2.5 text-left flex flex-col gap-1.5 cursor-pointer hover:-translate-y-0.5 transition-transform"
                >
                  <div className="border border-[#1A110F] bg-[#140D0B] overflow-hidden">
                    <PolaroidPhotoCanvas sceneType={photo.sceneType} appearance={appearance} />
                  </div>
                  <div className="px-0.5">
                    <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-[#6E5444]">
                      <span className="truncate">{photo.sourceLabel}</span>
                      <span className="shrink-0 font-pixel">H.{photo.week}</span>
                    </div>
                    <p className="text-xs font-bold text-[#14294A] line-clamp-1 mt-0.5">
                      {photo.title}
                    </p>
                    <p className="text-[11px] text-[#4A382F] line-clamp-2 leading-tight mt-0.5">
                      {photo.caption}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
