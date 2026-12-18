export function NeonOrbit({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="aiq-orbit-grad" x1="15" y1="60" x2="405" y2="165" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.95" />
          <stop offset="32%" stopColor="#6366F1" stopOpacity="0.5" />
          <stop offset="68%" stopColor="#84CC16" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#C5F36B" stopOpacity="0.98" />
        </linearGradient>
        <filter id="aiq-orbit-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer sweeping neon ellipse */}
      <ellipse
        cx="210"
        cy="112"
        rx="192"
        ry="58"
        transform="rotate(-8 210 112)"
        stroke="url(#aiq-orbit-grad)"
        strokeWidth="2.4"
        filter="url(#aiq-orbit-glow)"
      />

      {/* Subtle bright orb highlight on left arc */}
      <circle cx="34" cy="96" r="4" fill="#60A5FA" filter="url(#aiq-orbit-glow)" />
      {/* Subtle bright orb highlight on right arc */}
      <circle cx="385" cy="126" r="3.5" fill="#C5F36B" filter="url(#aiq-orbit-glow)" />
    </svg>
  );
}
