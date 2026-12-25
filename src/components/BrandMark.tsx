import { useId } from 'react';

interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 30 }: BrandMarkProps) {
  const uid = useId().replace(/:/g, '');
  const deepId = `rose-deep-${uid}`;
  const softId = `rose-soft-${uid}`;
  const dropId = `milk-drop-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="brand-mark"
    >
      <defs>
        <linearGradient id={deepId} x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d41e63" />
          <stop offset="100%" stopColor="#870a39" />
        </linearGradient>
        <linearGradient id={softId} x1="8" y1="20" x2="56" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f5b8cd" />
          <stop offset="100%" stopColor="#db6892" />
        </linearGradient>
        <linearGradient id={dropId} x1="32" y1="18" x2="32" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fde8ef" />
        </linearGradient>
      </defs>
      <path d="M32 54C16 51 7 39 9 24c6 2 11 7 14 14" fill={`url(#${softId})`} opacity="0.9" />
      <path d="M32 54c16-3 25-15 23-30-6 2-11 7-14 14" fill={`url(#${softId})`} opacity="0.9" />
      <path
        d="M32 10c-11 8-17 18-16 29 1 9 8 15 16 15s15-6 16-15c1-11-5-21-16-29z"
        fill={`url(#${deepId})`}
      />
      <path
        d="M18 32c3 9 8 15 14 17 6-2 11-8 14-17-4 4-9 6-14 6s-10-2-14-6z"
        fill="#6f062d"
        opacity="0.35"
      />
      <path
        d="M32 19.5C32 19.5 23.5 30.2 23.5 36.6C23.5 41.3 27.3 45 32 45C36.7 45 40.5 41.3 40.5 36.6C40.5 30.2 32 19.5 32 19.5Z"
        fill={`url(#${dropId})`}
      />
      <path
        d="M29.2 31.2c-1.1 1.8-1.7 3.6-1.5 5.2"
        stroke="#d41e63"
        strokeOpacity="0.28"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
