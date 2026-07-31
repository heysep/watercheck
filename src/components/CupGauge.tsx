import { fillRatio } from '../core/water';

/**
 * 탭할 때마다 물이 차오르는 컵 SVG 게이지.
 * 컵 안쪽 영역(y 18~118)을 clipPath로 잘라 물 사각형 높이로 채움을 표현.
 */
export function CupGauge({ cups, goal }: { cups: number; goal: number }) {
  const ratio = fillRatio(cups, goal);
  const innerTop = 20;
  const innerBottom = 116;
  const h = (innerBottom - innerTop) * ratio;
  const y = innerBottom - h;
  return (
    <svg width="120" height="140" viewBox="0 0 100 130" role="img" aria-label={`오늘 ${cups}잔`}>
      <defs>
        <clipPath id="cup-clip">
          <path d="M24 18 L30 114 Q30.5 118 35 118 L65 118 Q69.5 118 70 114 L76 18 Z" />
        </clipPath>
      </defs>
      {/* 물 */}
      <g clipPath="url(#cup-clip)">
        <rect x="0" y={y} width="100" height={h + 6} fill="#8ADCF5" />
        <rect x="0" y={y} width="100" height="6" fill="#BDEcf9" opacity="0.9" />
      </g>
      {/* 컵 외곽선 */}
      <path
        d="M22 14 L29 114 Q29.6 120 35 120 L65 120 Q70.4 120 71 114 L78 14"
        fill="none"
        stroke="#1BA8D9"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M22 14 H78" stroke="#1BA8D9" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
