import { useId } from "react";

type ChristmasHatProps = {
  /** Pixel size of the (square) box the hat is drawn in. */
  size?: number;
  className?: string;
};

/**
 * Santa hat SVG. Gradient ids come from useId() so several hats on one
 * page (Hero + Countdown) never share/collide on the same `id`.
 */
export function ChristmasHat({ size = 42, className }: ChristmasHatProps) {
  const uid = useId().replace(/:/g, "");
  const red = `hatRed-${uid}`;
  const white = `hatWhite-${uid}`;

  return (
    <svg
      viewBox="0 0 320 260"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Christmas Santa hat"
      role="img"
      className={className}
    >
      <defs>
        <linearGradient id={red} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF7777" />
          <stop offset="45%" stopColor="#E51E32" />
          <stop offset="100%" stopColor="#A9001B" />
        </linearGradient>
        <linearGradient id={white} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D5D5D5" />
        </linearGradient>
      </defs>

      {/* Hat body */}
      <path
        d="M48 179 C66 121 108 57 179 30
        C199 22 211 27 214 44
        C217 65 199 82 210 105
        C220 124 249 139 274 169
        C227 184 113 205 48 179Z"
        fill={`url(#${red})`}
      />

      {/* Fabric highlight */}
      <path
        d="M66 154 C100 95 144 48 193 34"
        stroke="#FFAAAA"
        strokeWidth="7"
        strokeLinecap="round"
        opacity=".4"
      />

      {/* Fluffy brim */}
      <path
        d="M48 177 C87 190 132 183 170 176
        C212 168 250 159 274 169
        C285 177 275 192 260 199
        C216 217 114 225 63 205
        C43 197 35 186 48 177Z"
        fill={`url(#${white})`}
        stroke="#D5D5D5"
        strokeWidth="1.5"
      />

      <path
        d="M48 177 C87 190 132 183 170 176
        C212 168 250 159 274 169"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Pom-pom */}
      <g fill={`url(#${white})`}>
        <circle cx="211" cy="35" r="21" />
        <circle cx="196" cy="28" r="9" />
        <circle cx="212" cy="17" r="10" />
        <circle cx="226" cy="30" r="10" />
        <circle cx="218" cy="44" r="10" />
        <circle cx="201" cy="44" r="9" />
        <circle cx="211" cy="32" r="12" />
      </g>
    </svg>
  );
}
