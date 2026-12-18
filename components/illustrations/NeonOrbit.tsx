export function NeonOrbit({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 460 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="aiq-orbit-grad" x1="12" y1="68" x2="448" y2="152" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="1" />
          <stop offset="22%" stopColor="#60A5FA" stopOpacity="0.85" />
          <stop offset="48%" stopColor="#6366F1" stopOpacity="0.08" />
          <stop offset="72%" stopColor="#84CC16" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#C5F36B" stopOpacity="1" />
        </linearGradient>
        <filter id="aiq-orbit-glow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer sweeping neon ellipse passing around the hero panel */}
      <ellipse
        cx="230"
        cy="110"
        rx="214"
        ry="62"
        transform="rotate(-8 230 110)"
        stroke="url(#aiq-orbit-grad)"
        strokeWidth="2.8"
        filter="url(#aiq-orbit-glow)"
      />

      {/* Glowing blue node on left arc */}
      <circle cx="24" cy="96" r="4.5" fill="#60A5FA" filter="url(#aiq-orbit-glow)" />
      {/* Glowing lime node on right arc */}
      <circle cx="434" cy="126" r="4" fill="#C5F36B" filter="url(#aiq-orbit-glow)" />
    </svg>
  );
}
