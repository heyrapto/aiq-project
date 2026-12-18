export function Trophy({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 84 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="trophy-cup" x1="28" y1="16" x2="58" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#CA8A04" />
        </linearGradient>
        <linearGradient id="trophy-base" x1="24" y1="60" x2="60" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <radialGradient id="trophy-aura" cx="0.5" cy="0.45" r="0.5">
          <stop offset="0%" stopColor="#FACC15" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ambient yellow glow */}
      <circle cx="44" cy="36" r="28" fill="url(#trophy-aura)" />

      {/* Three tiny burst ticks on left */}
      <path d="M12 24L18 27" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M10 34L17 34" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M13 44L19 41" stroke="#FDE047" strokeWidth="2.2" strokeLinecap="round" />

      {/* Pedestal */}
      <ellipse cx="44" cy="69" rx="20" ry="6" fill="#090D1A" />
      <path
        d="M27 65C27 62.5 34.6 60.5 44 60.5C53.4 60.5 61 62.5 61 65V68C61 70.5 53.4 72.5 44 72.5C34.6 72.5 27 70.5 27 68V65Z"
        fill="url(#trophy-base)"
        stroke="#475569"
        strokeWidth="1"
      />

      {/* Stem */}
      <rect x="40.5" y="48" width="7" height="14" rx="2" fill="#EAB308" />
      <ellipse cx="44" cy="61.5" rx="9" ry="2.5" fill="#FACC15" />

      {/* Handles */}
      <path
        d="M31 23H24C21.5 23 20 25 20.5 28C21.3 33 25 36.5 31 37"
        stroke="#FACC15"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M57 23H64C66.5 23 68 25 67.5 28C66.7 33 63 36.5 57 37"
        stroke="#CA8A04"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Cup body */}
      <path
        d="M29 18H59L57.2 35.5C56.4 43.2 50.8 49 44 49C37.2 49 31.6 43.2 30.8 35.5L29 18Z"
        fill="url(#trophy-cup)"
      />
      {/* Top rim highlight */}
      <ellipse cx="44" cy="18" rx="15" ry="3" fill="#FEF08A" />
      {/* Cup star */}
      <path
        d="M44 26L46.1 30.3L50.8 31L47.4 34.3L48.2 39L44 36.8L39.8 39L40.6 34.3L37.2 31L41.9 30.3L44 26Z"
        fill="#FEF9C3"
      />
    </svg>
  );
}
