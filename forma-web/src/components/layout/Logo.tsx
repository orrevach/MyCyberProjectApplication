/** FORMA logo: an "F" built from stacked print layers + wordmark. */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="logo__mark">
      <rect width="32" height="32" rx="9" fill="currentColor" />
      <g fill="var(--logo-ink, #f5f4f0)">
        <rect x="8" y="7.5" width="16" height="3" rx="1.5" />
        <rect x="8" y="12.5" width="6" height="3" rx="1.5" />
        <rect x="8" y="17.5" width="12" height="3" rx="1.5" fill="#ff5b1f" />
        <rect x="8" y="22.5" width="6" height="3" rx="1.5" />
      </g>
    </svg>
  );
}

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <span className="logo" dir="ltr">
      <LogoMark size={size} />
      <span className="logo__word">FORMA</span>
    </span>
  );
}
