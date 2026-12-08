import React from 'react';

/**
 * Crisp pixel-art Marmara University (1883) logo based on the official crest:
 * - Dark navy circular outer frame (#0D2A5C / #153D7A) with white inner ring
 * - Crisp pixel "1883" lettering along the lower arc
 * - Centered dark navy rounded square framed in white containing the iconic white wavy "m" emblem
 *
 * Exports both an SVG React component (LoginScreen, TopHud) and a Canvas 2D drawer
 * (ClubRoomCanvas main wall plaque & Marmara-branded furniture/wall items).
 */

interface MarmaraPixelLogoProps {
  className?: string;
  title?: string;
}

export const MarmaraPixelLogo: React.FC<MarmaraPixelLogoProps> = ({
  className = 'w-10 h-10',
  title = 'Marmara Üniversitesi 1883',
}) => (
  <svg
    viewBox="0 0 32 32"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    role="img"
    aria-label={title}
  >
    {/* Outer crisp dark outline circle */}
    <rect x="11" y="0" width="10" height="32" fill="#071936" />
    <rect x="7" y="1" width="18" height="30" fill="#071936" />
    <rect x="5" y="2" width="22" height="28" fill="#071936" />
    <rect x="3" y="4" width="26" height="24" fill="#071936" />
    <rect x="2" y="6" width="28" height="20" fill="#071936" />
    <rect x="1" y="9" width="30" height="14" fill="#071936" />
    <rect x="0" y="11" width="32" height="10" fill="#071936" />

    {/* Main deep Marmara navy circular body */}
    <rect x="11" y="1" width="10" height="30" fill="#0F3169" />
    <rect x="7" y="2" width="18" height="28" fill="#0F3169" />
    <rect x="5" y="3" width="22" height="26" fill="#0F3169" />
    <rect x="4" y="4" width="24" height="24" fill="#0F3169" />
    <rect x="3" y="6" width="26" height="20" fill="#0F3169" />
    <rect x="2" y="9" width="28" height="14" fill="#0F3169" />
    <rect x="1" y="11" width="30" height="10" fill="#0F3169" />

    {/* Subtle upper-ring navy sheen */}
    <rect x="10" y="2" width="12" height="2" fill="#18468F" />
    <rect x="7" y="3" width="4" height="2" fill="#18468F" />
    <rect x="21" y="3" width="4" height="2" fill="#18468F" />

    {/* Crisp white inner ring accents (top arc lettering dots + side ticks) */}
    <rect x="10" y="4" width="2" height="1" fill="#DCE9FA" />
    <rect x="13" y="3" width="2" height="1" fill="#FFFFFF" />
    <rect x="17" y="3" width="2" height="1" fill="#FFFFFF" />
    <rect x="20" y="4" width="2" height="1" fill="#DCE9FA" />
    <rect x="5" y="14" width="1" height="2" fill="#9CC0EE" />
    <rect x="26" y="14" width="1" height="2" fill="#9CC0EE" />

    {/* Centered rounded white frame around inner navy square */}
    <rect x="8" y="6" width="16" height="15" fill="#F4F8FF" />
    <rect x="7" y="7" width="18" height="13" fill="#F4F8FF" />

    {/* Inner dark Marmara navy rounded square */}
    <rect x="9" y="7" width="14" height="13" fill="#0C2A5A" />
    <rect x="8" y="8" width="16" height="11" fill="#0C2A5A" />
    <rect x="9" y="8" width="14" height="2" fill="#143C7B" />

    {/* Iconic white wavy Marmara "m" emblem inside rounded square */}
    {/* Left vertical stem + wave curve */}
    <rect x="10" y="11" width="2" height="7" fill="#FFFFFF" />
    <rect x="11" y="10" width="2" height="1" fill="#FFFFFF" />
    {/* First arch -> middle stem */}
    <rect x="12" y="9" width="3" height="2" fill="#FFFFFF" />
    <rect x="15" y="10" width="2" height="8" fill="#FFFFFF" />
    {/* Second arch -> right wavy stem */}
    <rect x="17" y="9" width="3" height="2" fill="#FFFFFF" />
    <rect x="20" y="10" width="2" height="7" fill="#FFFFFF" />
    {/* Signature Marmara wave tail accents */}
    <rect x="9" y="16" width="1" height="2" fill="#C9E0FA" />
    <rect x="12" y="17" width="2" height="1" fill="#C9E0FA" />
    <rect x="17" y="17" width="2" height="1" fill="#C9E0FA" />
    <rect x="21" y="16" width="1" height="1" fill="#FFFFFF" />
    <rect x="22" y="15" width="1" height="2" fill="#C9E0FA" />

    {/* Pixel "1883" along bottom arc of the navy ring */}
    {/* "1" */}
    <rect x="9" y="23" width="1" height="5" fill="#FFFDF5" />
    <rect x="8" y="24" width="1" height="1" fill="#DCE9FA" />
    {/* "8" */}
    <rect x="12" y="23" width="3" height="1" fill="#FFFDF5" />
    <rect x="12" y="25" width="3" height="1" fill="#FFFDF5" />
    <rect x="12" y="27" width="3" height="1" fill="#FFFDF5" />
    <rect x="12" y="24" width="1" height="1" fill="#FFFDF5" />
    <rect x="14" y="24" width="1" height="1" fill="#FFFDF5" />
    <rect x="12" y="26" width="1" height="1" fill="#FFFDF5" />
    <rect x="14" y="26" width="1" height="1" fill="#FFFDF5" />
    {/* "8" */}
    <rect x="17" y="23" width="3" height="1" fill="#FFFDF5" />
    <rect x="17" y="25" width="3" height="1" fill="#FFFDF5" />
    <rect x="17" y="27" width="3" height="1" fill="#FFFDF5" />
    <rect x="17" y="24" width="1" height="1" fill="#FFFDF5" />
    <rect x="19" y="24" width="1" height="1" fill="#FFFDF5" />
    <rect x="17" y="26" width="1" height="1" fill="#FFFDF5" />
    <rect x="19" y="26" width="1" height="1" fill="#FFFDF5" />
    {/* "3" */}
    <rect x="22" y="23" width="3" height="1" fill="#FFFDF5" />
    <rect x="22" y="25" width="3" height="1" fill="#FFFDF5" />
    <rect x="22" y="27" width="3" height="1" fill="#FFFDF5" />
    <rect x="24" y="24" width="1" height="1" fill="#FFFDF5" />
    <rect x="24" y="26" width="1" height="1" fill="#FFFDF5" />
  </svg>
);

/**
 * Draws a crisp pixel-art Marmara University (1883) emblem onto a 2D Canvas context
 * centered at (cx, cy) with diameter `size` (works down to 8px micro-emblems and up to 24px wall plaques).
 */
export function drawMarmaraLogoCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  skewY = 0
): void {
  const s = Math.max(8, Math.round(size));
  const half = Math.floor(s / 2);

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  if (skewY !== 0) {
    ctx.transform(1, skewY, 0, 1, 0, 0);
  }

  const r = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
  };

  // Stepped pixel circle outer dark ring
  const rad = half;
  r(-rad + 2, -rad, s - 4, s, '#071936');
  r(-rad + 1, -rad + 1, s - 2, s - 2, '#071936');
  r(-rad, -rad + 2, s, s - 4, '#071936');

  // Deep Marmara navy circular face
  if (s >= 12) {
    r(-rad + 2, -rad + 1, s - 4, s - 2, '#0F3169');
    r(-rad + 1, -rad + 2, s - 2, s - 4, '#0F3169');
  } else {
    r(-rad + 1, -rad + 1, s - 2, s - 2, '#0F3169');
  }

  // White framed rounded inner square
  const boxW = Math.max(6, Math.round(s * 0.56));
  const boxH = Math.max(5, Math.round(s * 0.48));
  const bx = -Math.floor(boxW / 2);
  const by = -Math.floor(boxH / 2) - (s >= 16 ? 2 : 1);

  r(bx - 1, by - 1, boxW + 2, boxH + 2, '#F4F8FF');
  r(bx, by, boxW, boxH, '#0C2A5A');

  // Iconic white wavy "m" inside the inner navy square
  if (s >= 16) {
    r(bx + 1, by + 2, 1, boxH - 3, '#FFFFFF');
    r(bx + 2, by + 1, 2, 1, '#FFFFFF');
    r(bx + Math.floor(boxW / 2) - 1, by + 2, 2, boxH - 3, '#FFFFFF');
    r(bx + Math.floor(boxW / 2) + 1, by + 1, 2, 1, '#FFFFFF');
    r(bx + boxW - 2, by + 2, 1, boxH - 3, '#FFFFFF');
    // Subtle wave foot dots
    r(bx + 1, by + boxH - 2, 1, 1, '#B8D4F8');
    r(bx + boxW - 2, by + boxH - 2, 1, 1, '#B8D4F8');
  } else {
    // Crisp compact "m" for smaller furniture emblems (rug, mug, flag, t-shirt)
    r(bx + 1, by + 1, 1, boxH - 2, '#FFFFFF');
    r(bx + Math.floor(boxW / 2), by + 1, 1, boxH - 2, '#FFFFFF');
    r(bx + boxW - 2, by + 1, 1, boxH - 2, '#FFFFFF');
    r(bx + 1, by + 1, boxW - 2, 1, '#FFFFFF');
  }

  // Bottom "1883" pixel band on medium/large emblems
  if (s >= 16) {
    const y1883 = by + boxH + 2;
    r(-5, y1883, 1, 3, '#FFFDF5'); // 1
    r(-3, y1883, 2, 3, '#FFFDF5'); // 8
    r(0, y1883, 2, 3, '#FFFDF5'); // 8
    r(3, y1883, 2, 3, '#FFFDF5'); // 3
    r(-2, y1883 + 1, 1, 1, '#0F3169');
    r(1, y1883 + 1, 1, 1, '#0F3169');
    r(3, y1883 + 1, 1, 1, '#0F3169');
  } else if (s >= 10) {
    r(-3, by + boxH + 2, 6, 1, '#FFFDF5');
  }

  ctx.restore();
}
