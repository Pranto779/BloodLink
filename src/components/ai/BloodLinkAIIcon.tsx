interface BloodLinkAIIconProps {
  className?: string;
}

/**
 * Custom BloodLink AI mascot icon: a friendly bot face with layered glass
 * details and sparkle accents. Inherits the surrounding text color.
 */
export function BloodLinkAIIcon({ className }: BloodLinkAIIconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {/* Sparkles */}
      <path
        d="M31.5 5.5c.48 2.25 1.65 3.42 3.85 3.9-2.2.48-3.37 1.65-3.85 3.9-.48-2.25-1.65-3.42-3.85-3.9 2.2-.48 3.37-1.65 3.85-3.9Z"
        fill="currentColor"
        opacity="0.95"
      />
      <path
        d="M7.5 10c.3 1.4 1.03 2.13 2.38 2.43-1.35.3-2.08 1.03-2.38 2.43-.3-1.4-1.03-2.13-2.38-2.43 1.35-.3 2.08-1.03 2.38-2.43Z"
        fill="currentColor"
        opacity="0.7"
      />

      {/* Antenna */}
      <path
        d="M20 15.5v-3.7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="20" cy="9.8" r="2" fill="currentColor" />

      {/* Side ears */}
      <rect
        x="5.5"
        y="18.5"
        width="4"
        height="8.5"
        rx="2"
        fill="currentColor"
        opacity="0.55"
      />
      <rect
        x="30.5"
        y="18.5"
        width="4"
        height="8.5"
        rx="2"
        fill="currentColor"
        opacity="0.55"
      />

      {/* Bot head */}
      <rect
        x="8"
        y="14"
        width="24"
        height="20"
        rx="7"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="2.2"
      />

      {/* Forehead highlight */}
      <path
        d="M13.5 17.5h8.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.45"
      />

      {/* Eyes */}
      <circle cx="15.5" cy="22.2" r="2.1" fill="currentColor" />
      <circle cx="24.5" cy="22.2" r="2.1" fill="currentColor" />

      {/* Smile */}
      <path
        d="M15.5 27c1.25 1.6 2.75 2.4 4.5 2.4s3.25-.8 4.5-2.4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
