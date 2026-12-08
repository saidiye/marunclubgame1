import React from 'react';

interface IconProps {
  className?: string;
}

/** Crisp 16x16 pixel-art SVG icons (zero external links, shapeRendering="crispEdges") */

export const PixelTrophyIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="4" y="2" width="8" height="6" fill="#F2B705" />
    <rect x="5" y="3" width="2" height="3" fill="#FFE680" />
    <rect x="2" y="3" width="2" height="3" fill="#D99404" />
    <rect x="12" y="3" width="2" height="3" fill="#D99404" />
    <rect x="5" y="8" width="6" height="2" fill="#D99404" />
    <rect x="7" y="10" width="2" height="2" fill="#B57503" />
    <rect x="4" y="12" width="8" height="2" fill="#704328" />
    <rect x="5" y="12" width="6" height="1" fill="#A0653B" />
  </svg>
);

export const PixelCoinIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="4" y="2" width="8" height="12" fill="#46A856" />
    <rect x="2" y="4" width="12" height="8" fill="#46A856" />
    <rect x="4" y="3" width="8" height="10" fill="#6FD17D" />
    <rect x="3" y="5" width="10" height="6" fill="#6FD17D" />
    <rect x="6" y="4" width="2" height="8" fill="#1D4A26" />
    <rect x="8" y="10" width="3" height="2" fill="#1D4A26" />
    <rect x="5" y="6" width="5" height="1" fill="#1D4A26" />
    <rect x="5" y="8" width="5" height="1" fill="#1D4A26" />
  </svg>
);

export const PixelReputationIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="7" y="1" width="2" height="3" fill="#FF6B57" />
    <rect x="5" y="4" width="6" height="2" fill="#FF6B57" />
    <rect x="1" y="6" width="14" height="2" fill="#FF6B57" />
    <rect x="3" y="8" width="10" height="2" fill="#E04836" />
    <rect x="4" y="10" width="8" height="2" fill="#E04836" />
    <rect x="3" y="12" width="3" height="2" fill="#B83223" />
    <rect x="10" y="12" width="3" height="2" fill="#B83223" />
    <rect x="6" y="5" width="2" height="2" fill="#FFB3A7" />
  </svg>
);

export const PixelEnergyIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="8" y="1" width="4" height="3" fill="#38BDF8" />
    <rect x="6" y="4" width="4" height="3" fill="#38BDF8" />
    <rect x="4" y="7" width="8" height="2" fill="#7DD3FC" />
    <rect x="6" y="9" width="4" height="3" fill="#0284C7" />
    <rect x="4" y="12" width="4" height="3" fill="#0284C7" />
    <rect x="7" y="4" width="2" height="3" fill="#E0F2FE" />
  </svg>
);

export const PixelCalendarIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="3" width="12" height="11" fill="#FBF2DC" />
    <rect x="2" y="3" width="12" height="3" fill="#C84B31" />
    <rect x="4" y="1" width="2" height="3" fill="#2B1C17" />
    <rect x="10" y="1" width="2" height="3" fill="#2B1C17" />
    <rect x="4" y="8" width="2" height="2" fill="#245791" />
    <rect x="7" y="8" width="2" height="2" fill="#245791" />
    <rect x="10" y="8" width="2" height="2" fill="#D99404" />
    <rect x="4" y="11" width="2" height="2" fill="#7A5C4E" />
    <rect x="7" y="11" width="2" height="2" fill="#7A5C4E" />
  </svg>
);

export const PixelExamIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="3" y="2" width="10" height="12" fill="#FBF2DC" />
    <rect x="3" y="2" width="2" height="12" fill="#C84B31" />
    <rect x="6" y="4" width="5" height="2" fill="#2B1C17" />
    <rect x="6" y="7" width="5" height="1" fill="#7A5C4E" />
    <rect x="6" y="9" width="4" height="1" fill="#7A5C4E" />
    <rect x="10" y="10" width="4" height="4" fill="#F2B705" />
    <rect x="11" y="11" width="2" height="2" fill="#2B1C17" />
  </svg>
);

export const PixelFinalCapIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="6" y="3" width="4" height="2" fill="#1D4E89" />
    <rect x="3" y="5" width="10" height="2" fill="#2A6BB5" />
    <rect x="1" y="7" width="14" height="2" fill="#1D4E89" />
    <rect x="4" y="9" width="8" height="3" fill="#153966" />
    <rect x="13" y="8" width="1" height="5" fill="#F2B705" />
    <rect x="12" y="12" width="3" height="2" fill="#F2B705" />
  </svg>
);

export const PixelSoundIcon: React.FC<IconProps & { muted?: boolean }> = ({
  className = 'w-5 h-5',
  muted = false,
}) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="6" width="3" height="4" fill="#FBF2DC" />
    <rect x="5" y="4" width="2" height="8" fill="#FBF2DC" />
    <rect x="7" y="2" width="2" height="12" fill="#E8D5B0" />
    {muted ? (
      <>
        <rect x="10" y="5" width="2" height="2" fill="#E04836" />
        <rect x="12" y="7" width="2" height="2" fill="#E04836" />
        <rect x="14" y="9" width="1" height="2" fill="#E04836" />
        <rect x="14" y="5" width="1" height="2" fill="#E04836" />
        <rect x="10" y="9" width="2" height="2" fill="#E04836" />
      </>
    ) : (
      <>
        <rect x="11" y="5" width="1" height="6" fill="#F2B705" />
        <rect x="13" y="3" width="1" height="10" fill="#F2B705" />
      </>
    )}
  </svg>
);

export const PixelGridIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="2" width="12" height="1" fill="#FBF2DC" />
    <rect x="2" y="6" width="12" height="1" fill="#FBF2DC" />
    <rect x="2" y="10" width="12" height="1" fill="#FBF2DC" />
    <rect x="2" y="14" width="12" height="1" fill="#FBF2DC" />
    <rect x="2" y="2" width="1" height="12" fill="#FBF2DC" />
    <rect x="6" y="2" width="1" height="12" fill="#FBF2DC" />
    <rect x="10" y="2" width="1" height="12" fill="#FBF2DC" />
    <rect x="13" y="2" width="1" height="13" fill="#FBF2DC" />
  </svg>
);

/* Bottom Navigation Tab Pixel Icons */

export const PixelRoomTabIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="7" y="2" width="2" height="2" fill="#E58D2E" />
    <rect x="5" y="4" width="6" height="2" fill="#E58D2E" />
    <rect x="3" y="6" width="10" height="2" fill="#C85A32" />
    <rect x="4" y="8" width="8" height="6" fill="#FBF2DC" />
    <rect x="7" y="10" width="2" height="4" fill="#6E4431" />
    <rect x="5" y="9" width="1" height="2" fill="#5FA8D3" />
    <rect x="10" y="9" width="1" height="2" fill="#5FA8D3" />
  </svg>
);

export const PixelTasksTabIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="3" y="3" width="10" height="12" fill="#C9945E" />
    <rect x="5" y="1" width="6" height="3" fill="#704328" />
    <rect x="4" y="4" width="8" height="10" fill="#FBF2DC" />
    <rect x="5" y="6" width="2" height="2" fill="#4F9D52" />
    <rect x="8" y="6" width="3" height="1" fill="#5C4438" />
    <rect x="5" y="9" width="2" height="2" fill="#4F9D52" />
    <rect x="8" y="9" width="3" height="1" fill="#5C4438" />
    <rect x="5" y="12" width="6" height="1" fill="#9E8272" />
  </svg>
);

export const PixelMeetingTabIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="3" width="12" height="8" fill="#FBF2DC" />
    <rect x="4" y="11" width="3" height="2" fill="#FBF2DC" />
    <rect x="3" y="13" width="2" height="1" fill="#FBF2DC" />
    <rect x="4" y="5" width="8" height="1" fill="#245791" />
    <rect x="4" y="7" width="6" height="1" fill="#245791" />
    <rect x="4" y="9" width="4" height="1" fill="#C85A32" />
  </svg>
);

export const PixelShopTabIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="3" width="12" height="3" fill="#D64933" />
    <rect x="4" y="3" width="2" height="3" fill="#FBF2DC" />
    <rect x="8" y="3" width="2" height="3" fill="#FBF2DC" />
    <rect x="12" y="3" width="2" height="3" fill="#FBF2DC" />
    <rect x="3" y="6" width="10" height="8" fill="#E8C28B" />
    <rect x="5" y="8" width="6" height="4" fill="#5FA8D3" />
    <rect x="6" y="9" width="2" height="2" fill="#BCE3F7" />
  </svg>
);

export const PixelLeaderboardTabIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="8" width="4" height="6" fill="#9E8A7C" />
    <rect x="6" y="4" width="4" height="10" fill="#F2B705" />
    <rect x="10" y="10" width="4" height="4" fill="#C47949" />
    <rect x="7" y="2" width="2" height="2" fill="#FFE680" />
  </svg>
);

export const PixelNextWeekIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="3" y="3" width="2" height="10" fill="currentColor" />
    <rect x="5" y="5" width="2" height="6" fill="currentColor" />
    <rect x="7" y="7" width="2" height="2" fill="currentColor" />
    <rect x="10" y="3" width="2" height="10" fill="currentColor" />
    <rect x="12" y="5" width="2" height="6" fill="currentColor" />
    <rect x="14" y="7" width="1" height="2" fill="currentColor" />
  </svg>
);

export const PixelDiceIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="2" width="12" height="12" fill="#FBF2DC" />
    <rect x="2" y="2" width="12" height="1" fill="#1A110F" />
    <rect x="2" y="13" width="12" height="1" fill="#1A110F" />
    <rect x="2" y="2" width="1" height="12" fill="#1A110F" />
    <rect x="13" y="2" width="1" height="12" fill="#1A110F" />
    <rect x="4" y="4" width="2" height="2" fill="#1D4E89" />
    <rect x="10" y="4" width="2" height="2" fill="#1D4E89" />
    <rect x="7" y="7" width="2" height="2" fill="#C84B31" />
    <rect x="4" y="10" width="2" height="2" fill="#1D4E89" />
    <rect x="10" y="10" width="2" height="2" fill="#1D4E89" />
  </svg>
);

export const PixelLogoutIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="2" width="6" height="2" fill="#FBF2DC" />
    <rect x="2" y="2" width="2" height="12" fill="#FBF2DC" />
    <rect x="2" y="12" width="6" height="2" fill="#FBF2DC" />
    <rect x="6" y="7" width="6" height="2" fill="#FF8A7A" />
    <rect x="10" y="5" width="2" height="2" fill="#FF8A7A" />
    <rect x="12" y="7" width="2" height="2" fill="#FF8A7A" />
    <rect x="10" y="9" width="2" height="2" fill="#FF8A7A" />
  </svg>
);

export const PixelAtomIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    {/* Nucleus */}
    <rect x="7" y="7" width="2" height="2" fill="#F2B705" />
    {/* Horizontal & vertical orbital rings */}
    <rect x="3" y="7" width="2" height="2" fill="#7DD3FC" />
    <rect x="11" y="7" width="2" height="2" fill="#7DD3FC" />
    <rect x="7" y="3" width="2" height="2" fill="#7DD3FC" />
    <rect x="7" y="11" width="2" height="2" fill="#7DD3FC" />
    {/* Diagonal orbit dots */}
    <rect x="4" y="4" width="2" height="2" fill="#38BDF8" />
    <rect x="10" y="4" width="2" height="2" fill="#38BDF8" />
    <rect x="4" y="10" width="2" height="2" fill="#38BDF8" />
    <rect x="10" y="10" width="2" height="2" fill="#38BDF8" />
    {/* Bright electrons */}
    <rect x="2" y="3" width="2" height="2" fill="#FFE680" />
    <rect x="12" y="11" width="2" height="2" fill="#FFE680" />
  </svg>
);

export const PixelRotateIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="4" y="3" width="8" height="2" fill="currentColor" />
    <rect x="10" y="5" width="2" height="4" fill="currentColor" />
    <rect x="12" y="7" width="2" height="2" fill="currentColor" />
    <rect x="8" y="7" width="2" height="2" fill="currentColor" />
    <rect x="4" y="11" width="8" height="2" fill="currentColor" />
    <rect x="4" y="7" width="2" height="4" fill="currentColor" />
  </svg>
);

export const PixelLockIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="5" y="2" width="6" height="2" fill="#D5BE9E" />
    <rect x="4" y="4" width="2" height="3" fill="#D5BE9E" />
    <rect x="10" y="4" width="2" height="3" fill="#D5BE9E" />
    <rect x="3" y="7" width="10" height="7" fill="#C9945E" />
    <rect x="4" y="8" width="8" height="5" fill="#E5B06B" />
    <rect x="7" y="9" width="2" height="3" fill="#2B1C17" />
  </svg>
);

export const PixelEditIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="10" y="2" width="3" height="3" fill="#F2B705" />
    <rect x="8" y="4" width="3" height="3" fill="#E58D2E" />
    <rect x="6" y="6" width="3" height="3" fill="#E58D2E" />
    <rect x="4" y="8" width="3" height="3" fill="#C85A32" />
    <rect x="2" y="11" width="3" height="3" fill="#FBF2DC" />
    <rect x="2" y="13" width="1" height="1" fill="#1A110F" />
  </svg>
);

export const PixelMedalIcon: React.FC<IconProps & { rank: 1 | 2 | 3 }> = ({
  className = 'w-6 h-6',
  rank,
}) => {
  const palette =
    rank === 1
      ? { body: '#F2B705', hi: '#FFE885', shade: '#B57503', ribbon: '#C84B31' }
      : rank === 2
        ? { body: '#CBD5E1', hi: '#F8FAFC', shade: '#64748B', ribbon: '#245791' }
        : { body: '#D97745', hi: '#F5B084', shade: '#8C4420', ribbon: '#46964B' };

  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {/* Ribbon */}
      <rect x="4" y="1" width="3" height="4" fill={palette.ribbon} />
      <rect x="9" y="1" width="3" height="4" fill={palette.ribbon} />
      <rect x="6" y="4" width="4" height="2" fill="#1A110F" />
      {/* Coin medal */}
      <rect x="4" y="6" width="8" height="8" fill={palette.shade} />
      <rect x="3" y="7" width="10" height="6" fill={palette.shade} />
      <rect x="4" y="6" width="7" height="7" fill={palette.body} />
      <rect x="5" y="7" width="2" height="2" fill={palette.hi} />
      <rect x="7" y="8" width="2" height="4" fill="#1A110F" />
    </svg>
  );
};

export const PixelRefreshIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="4" y="3" width="7" height="2" fill="currentColor" />
    <rect x="10" y="2" width="2" height="5" fill="currentColor" />
    <rect x="12" y="4" width="2" height="2" fill="currentColor" />
    <rect x="3" y="5" width="2" height="5" fill="currentColor" />
    <rect x="5" y="11" width="7" height="2" fill="currentColor" />
    <rect x="11" y="8" width="2" height="3" fill="currentColor" />
    <rect x="4" y="9" width="2" height="5" fill="currentColor" />
    <rect x="2" y="10" width="2" height="2" fill="currentColor" />
  </svg>
);

export const PixelShareIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="10" y="2" width="4" height="4" fill="currentColor" />
    <rect x="2" y="6" width="4" height="4" fill="currentColor" />
    <rect x="10" y="10" width="4" height="4" fill="currentColor" />
    <rect x="6" y="5" width="4" height="2" fill="currentColor" />
    <rect x="6" y="9" width="4" height="2" fill="currentColor" />
  </svg>
);

export const PixelCameraIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
    <rect x="5" y="2" width="6" height="2" fill="#E8D5B0" />
    <rect x="2" y="4" width="12" height="9" fill="#1A110F" />
    <rect x="3" y="5" width="10" height="7" fill="#FBF2DC" />
    <rect x="3" y="5" width="10" height="2" fill="#245791" />
    <rect x="11" y="5" width="1" height="1" fill="#F2B705" />
    <rect x="6" y="6" width="4" height="5" fill="#1A110F" />
    <rect x="5" y="7" width="6" height="3" fill="#1A110F" />
    <rect x="6" y="7" width="4" height="3" fill="#5FA8D3" />
    <rect x="7" y="7" width="1" height="1" fill="#E0F2FE" />
  </svg>
);


