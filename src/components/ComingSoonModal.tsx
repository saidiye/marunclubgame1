import React, { useEffect } from 'react';
import {
  PixelLeaderboardTabIcon,
  PixelMeetingTabIcon,
  PixelShopTabIcon,
  PixelTasksTabIcon,
} from '../pixel/HudIcons';
import { NavTabId } from '../types/game';

export type LockedTabId = Exclude<NavTabId, 'room' | 'shop' | 'tasks' | 'meeting'>;

interface ComingSoonModalProps {
  tab: LockedTabId | null;
  onClose: () => void;
}

const TAB_DETAILS: Record<
  Exclude<NavTabId, 'room'>,
  {
    title: string;
    stageLabel: string;
    description: string;
    Icon: React.FC<{ className?: string }>;
  }
> = {
  tasks: {
    title: 'Sekreterlik Görevleri',
    stageLabel: 'Aşama 4 ile Açılacak',
    description:
      'SKS dilekçeleri, etkinlik izinleri ve diğer Marmara kulüpleriyle ortak organizasyonlar sonraki güncellemede burada açılacak.',
    Icon: PixelTasksTabIcon,
  },
  meeting: {
    title: 'Yönetim Kurulu Toplantısı',
    stageLabel: 'Aşama 4 ile Açılacak',
    description:
      'Bütçe, sponsorluk ve riskli kulüp kararlarını oylayacağın haftalık toplantı masası yakında geliyor!',
    Icon: PixelMeetingTabIcon,
  },
  shop: {
    title: 'Oda Mağazası',
    stageLabel: 'Aşama 3 ile Açılacak',
    description:
      'Kahve makinesi, su sebili, rahat koltuk ve yeni kulüp odası eşyaları 6x6 ızgaraya yerleştirilmek üzere hazırlanıyor.',
    Icon: PixelShopTabIcon,
  },
  leaderboard: {
    title: 'Kampüs Sıralaması',
    stageLabel: 'Aşama 5 ile Açılacak',
    description:
      'Marmara Üniversitesi kulüpleri arasındaki canlı liderlik tablosu ve dönem kupası yarışı yakında açılacak.',
    Icon: PixelLeaderboardTabIcon,
  },
};

export const ComingSoonModal: React.FC<ComingSoonModalProps> = ({ tab, onClose }) => {
  useEffect(() => {
    if (!tab) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, onClose]);

  if (!tab) return null;
  const info = TAB_DETAILS[tab];
  const { Icon } = info;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120B09]/78"
      onClick={onClose}
    >
      <div
        className="pixel-box bg-[#382620] text-[#FBF4E4] w-full max-w-sm p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-[#245791] border-2 border-[#140D0B] flex items-center justify-center shrink-0">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#F2B705]">{info.stageLabel}</p>
              <h2 id="coming-soon-title" className="text-lg font-bold text-[#FFF8E7] leading-tight">
                {info.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className="pixel-btn w-9 h-9 bg-[#4A332B] text-[#FBF4E4] font-bold text-base flex items-center justify-center cursor-pointer shrink-0"
          >
            ×
          </button>
        </div>

        <p className="text-sm text-[#E8D7BC] leading-relaxed mb-5">
          {info.description}
        </p>

        <div className="flex items-center justify-between gap-3 pt-2 border-t-2 border-[#231713]">
          <span className="text-xs text-[#C8B294]">Sonraki güncellemede açılacak</span>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn bg-[#245791] text-[#FFF8E7] px-4 py-2 text-sm font-bold cursor-pointer whitespace-nowrap"
          >
            Odaya Dön
          </button>
        </div>
      </div>
    </div>
  );
};
