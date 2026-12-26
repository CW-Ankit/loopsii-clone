export function GlyphAsterisk({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <rect x="14" y="3" width="4" height="26" rx="1.5" />
      <rect x="14" y="3" width="4" height="26" rx="1.5" transform="rotate(60 16 16)" />
      <rect x="14" y="3" width="4" height="26" rx="1.5" transform="rotate(120 16 16)" />
    </svg>
  );
}

export function GlyphArch({ className = "h-8 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" fill="currentColor" className={className} aria-hidden="true">
      <path d="M2 24a18 18 0 0 1 36 0H28a8 8 0 0 0-16 0H2Z" />
    </svg>
  );
}

export function GlyphPulse({ className = "h-8 w-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 24" fill="currentColor" className={className} aria-hidden="true">
      <ellipse cx="9" cy="12" rx="7" ry="7.5" />
      <ellipse cx="20" cy="12" rx="4.2" ry="7.5" />
      <ellipse cx="27.5" cy="12" rx="2.8" ry="7.5" />
      <ellipse cx="33.5" cy="12" rx="2.1" ry="7.5" />
      <ellipse cx="39" cy="12" rx="1.6" ry="7.5" />
    </svg>
  );
}

export function GlyphCrescents({ className = "h-8 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 42 24" fill="currentColor" className={className} aria-hidden="true">
      <defs>
        <mask id="crescent-l">
          <rect width="42" height="24" fill="#fff" />
          <circle cx="17" cy="12" r="8" fill="#000" />
        </mask>
        <mask id="crescent-r">
          <rect width="42" height="24" fill="#fff" />
          <circle cx="32" cy="12" r="8" fill="#000" />
        </mask>
      </defs>
      <circle cx="12" cy="12" r="9" mask="url(#crescent-l)" />
      <circle cx="27" cy="12" r="9" mask="url(#crescent-r)" />
    </svg>
  );
}

export function GlyphBowtie({ className = "h-8 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" fill="currentColor" className={className} aria-hidden="true">
      <path d="M4 4h32v20H4V4Z" opacity="0.2" />
      <path d="M4 2h32a12 12 0 0 0 0 24H4a12 12 0 0 0 0-24Z" />
    </svg>
  );
}

export function GlyphSpire({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <polygon points="16,3 27,15 21,15 27,24 18,24 18,29 14,29 14,24 5,24 11,15 5,15" />
    </svg>
  );
}

export function GlyphInfinitySolid({ className = "h-8 w-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 24" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2a10 10 0 1 0 10 10A10 10 0 1 0 32 2a10 10 0 0 0-10 4.14A9.97 9.97 0 0 0 12 2Zm0 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm20 0a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"
      />
    </svg>
  );
}
