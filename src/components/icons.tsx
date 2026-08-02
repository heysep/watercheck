/** SVG 라인 아이콘 (24px, stroke 1.8) — 이모지 금지 규칙. */
const P = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export function IconDroplet({ size = 24 }: { size?: number }) {
  return (
    <svg {...P} width={size} height={size} aria-hidden>
      <path d="M12 3.5c3.6 4.2 5.6 7.2 5.6 10a5.6 5.6 0 0 1-11.2 0c0-2.8 2-5.8 5.6-10z" />
    </svg>
  );
}

export function IconPlus({ size = 24 }: { size?: number }) {
  return (
    <svg {...P} width={size} height={size} aria-hidden>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconMinus({ size = 24 }: { size?: number }) {
  return (
    <svg {...P} width={size} height={size} aria-hidden>
      <path d="M5 12h14" />
    </svg>
  );
}

export function IconUndo({ size = 24 }: { size?: number }) {
  return (
    <svg {...P} width={size} height={size} aria-hidden>
      <path d="M8 7 4.5 10.5 8 14" />
      <path d="M4.5 10.5H15a4.5 4.5 0 0 1 0 9h-4" />
    </svg>
  );
}

export function IconFlame({ size = 24 }: { size?: number }) {
  return (
    <svg {...P} width={size} height={size} aria-hidden>
      <path d="M12 3.8c2.9 2.9 6 6 6 9.7a6 6 0 0 1-12 0c0-2.4 1.3-4.4 2.9-6.4.4 1.2 1.1 2 2.1 2.5-.4-1.9-.1-4 1-5.8z" />
    </svg>
  );
}

export function IconCalendar({ size = 24 }: { size?: number }) {
  return (
    <svg {...P} width={size} height={size} aria-hidden>
      <rect x="4" y="5.5" width="16" height="15" rx="2.5" />
      <path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5" />
    </svg>
  );
}

export function IconTarget({ size = 24 }: { size?: number }) {
  return (
    <svg {...P} width={size} height={size} aria-hidden>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconChart({ size = 24 }: { size?: number }) {
  return (
    <svg {...P} width={size} height={size} aria-hidden>
      <path d="M4 20V4" />
      <path d="M4 20h16" />
      <path d="M8.5 20v-6M13 20V9M17.5 20v-8.5" />
    </svg>
  );
}

export function IconDownload({ size = 24 }: { size?: number }) {
  return (
    <svg {...P} width={size} height={size} aria-hidden>
      <path d="M12 4v10.5" />
      <path d="M8 11l4 4 4-4" />
      <path d="M4.5 19.5h15" />
    </svg>
  );
}

export function IconArrowUp({ size = 24 }: { size?: number }) {
  return (
    <svg {...P} width={size} height={size} aria-hidden>
      <path d="M12 19V5" />
      <path d="M6.5 10.5 12 5l5.5 5.5" />
    </svg>
  );
}

export function IconArrowDown({ size = 24 }: { size?: number }) {
  return (
    <svg {...P} width={size} height={size} aria-hidden>
      <path d="M12 5v14" />
      <path d="M6.5 13.5 12 19l5.5-5.5" />
    </svg>
  );
}

export function IconScale({ size = 24 }: { size?: number }) {
  return (
    <svg {...P} width={size} height={size} aria-hidden>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M9 9.5a4.2 4.2 0 0 1 6 0M12 9v2.5" />
    </svg>
  );
}
