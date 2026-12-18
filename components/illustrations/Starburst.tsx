export function Starburst({
  className = "w-4 h-4",
  color = "#C5F36B",
  opacity = 1,
}: {
  className?: string;
  color?: string;
  opacity?: number;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ opacity }}
      aria-hidden="true"
    >
      <path
        d="M32 2C34.2 21.8 42.2 29.8 62 32C42.2 34.2 34.2 42.2 32 62C29.8 42.2 21.8 34.2 2 32C21.8 29.8 29.8 21.8 32 2Z"
        fill={color}
      />
    </svg>
  );
}
