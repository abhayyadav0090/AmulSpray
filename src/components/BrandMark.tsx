interface BrandMarkProps {
  size?: number;
}

export function BrandMark({ size = 28 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="brand-mark"
    >
      <rect width="64" height="64" rx="15" fill="#b51250" />
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="13"
        stroke="#f9bfd3"
        strokeOpacity="0.4"
        strokeWidth="1.5"
      />
      <path
        d="M32 13c-9 6-14 14-14 23 0 8.5 6.3 15 14 15s14-6.5 14-15c0-9-5-17-14-23z"
        fill="#f9bfd3"
        fillOpacity="0.24"
      />
      <path
        d="M16 26c0 10.5 7 19 16 19s16-8.5 16-19c-4.5 2.5-10 4-16 4s-11.5-1.5-16-4z"
        fill="#fff9fa"
        fillOpacity="0.22"
      />
      <path
        d="M32 16.5C32 16.5 21.5 29.2 21.5 36.8C21.5 42.7 26.2 47.5 32 47.5C37.8 47.5 42.5 42.7 42.5 36.8C42.5 29.2 32 16.5 32 16.5Z"
        fill="#fff9fa"
      />
      <path
        d="M32 27.5c-2.8 3.6-4.5 6.8-4.5 9.6a4.5 4.5 0 0 0 9 0c0-2.8-1.7-6-4.5-9.6z"
        fill="#b51250"
        fillOpacity="0.22"
      />
    </svg>
  );
}
