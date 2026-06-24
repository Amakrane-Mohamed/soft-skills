"use client";

import { Urbanist } from "next/font/google";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

type Props = {
  score: number;
  /** Outer box in CSS px (default 42 — enterprise list rows). */
  size?: number;
  progressColor?: string;
  trackColor?: string;
  /** Stroke width in px; defaults to ~9% of size, clamped. */
  strokeWidth?: number;
  /** Text size class for the label (default text-sm). */
  textClassName?: string;
};

/**
 * Circular match score: arc length reflects score (0–100%), not a full decorative ring.
 */
export function MatchScoreRing({
  score,
  size = 42,
  progressColor = "#0E7AB8",
  trackColor = "#E2E8F0",
  strokeWidth: strokeWidthProp,
  textClassName = "text-sm",
}: Props) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const vb = size;
  const sw = strokeWidthProp ?? Math.min(4, Math.max(2.5, Math.round(size * 0.095)));
  const r = Math.max(1, vb / 2 - sw / 2 - 0.25);
  const c = 2 * Math.PI * r;
  /** Arc length that should read as “filled” (line caps add a little length in SVG). */
  const arcLength = (clamped / 100) * c;
  const cx = vb / 2;
  const cy = vb / 2;
  /** Standard ring: one dash of full circumference, hide the rest via offset (stable vs dash-gap on small radii). */
  const strokeDashoffset = c - arcLength;

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${clamped}% match`}
    >
      <svg className="-rotate-90" width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} aria-hidden>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={trackColor} strokeWidth={sw} />
        {clamped > 0 ? (
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={progressColor}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeDasharray={`${c} ${c}`}
            strokeDashoffset={strokeDashoffset}
          />
        ) : null}
      </svg>
      <span
        className={`${urbanist.className} pointer-events-none absolute inset-0 flex items-center justify-center font-bold leading-none ${textClassName}`}
        style={{ color: progressColor }}
      >
        {clamped}%
      </span>
    </div>
  );
}
