export function AiqMascot({
  className = "w-9 h-9",
  variant = "forest",
}: {
  className?: string;
  variant?: "forest" | "pink" | "blue" | "coral";
}) {
  const fill =
    variant === "pink"
      ? "#FFC9DB"
      : variant === "blue"
      ? "#5E92FF"
      : variant === "coral"
      ? "#FF5D78"
      : "#053D2E";

  const eyeColor = variant === "forest" ? "#72F2A1" : "#FFFFFF";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M14 56V28C14 16.9543 22.0589 8 32 8C41.9411 8 50 16.9543 50 28V56H37V40C37 37.2386 34.7614 35 32 35C29.2386 35 27 37.2386 27 40V56H14Z"
        fill={fill}
        stroke="#053D2E"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="25.5" cy="24.5" r="2.6" fill={eyeColor} />
      <circle cx="38.5" cy="24.5" r="2.6" fill={eyeColor} />
      <path
        d="M28.5 27.5C29.7 29.2 34.3 29.2 35.5 27.5"
        stroke={eyeColor}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
