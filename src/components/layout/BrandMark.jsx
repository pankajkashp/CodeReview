export function BrandMark({ size = 28 }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="brand-mark-fill" x1="8" y1="4" x2="24" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#22D3EE" stopOpacity="0.9" />
          <stop offset="1" stopColor="#0369A1" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <rect x="6.1" y="6.1" width="19.8" height="19.8" rx="1" transform="rotate(45 16 16)" stroke="#22D3EE" strokeOpacity="0.35" strokeWidth="1" />
      <rect x="8.9" y="8.9" width="14.2" height="14.2" rx="0.8" transform="rotate(45 16 16)" fill="url(#brand-mark-fill)" stroke="#F0FDFF" strokeWidth="1.4" />
    </svg>
  );
}
