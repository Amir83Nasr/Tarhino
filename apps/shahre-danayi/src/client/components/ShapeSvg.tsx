// ── GEOMETRIC SHAPE SVG ────────────────────────────────────

import type { ShapeKind } from "../game/questions";

type ShapeSvgProps = {
  shape: ShapeKind;
  color: string;
};

export function ShapeSvg({ shape, color }: ShapeSvgProps) {
  return (
    <svg
      width="170"
      height="150"
      viewBox="0 0 170 150"
      className="shape-svg"
      role="img"
      aria-label="شکل هندسی"
    >
      {shape === "circle" && (
        <circle cx="85" cy="75" r="54" fill={color} stroke="var(--theme-line)" strokeWidth="6" />
      )}
      {shape === "square" && (
        <rect
          x="35"
          y="25"
          width="100"
          height="100"
          rx="10"
          fill={color}
          stroke="var(--theme-line)"
          strokeWidth="6"
        />
      )}
      {shape === "rectangle" && (
        <rect
          x="16"
          y="38"
          width="138"
          height="74"
          rx="10"
          fill={color}
          stroke="var(--theme-line)"
          strokeWidth="6"
        />
      )}
      {shape === "triangle" && (
        <polygon
          points="85,18 144,126 26,126"
          strokeLinejoin="round"
          fill={color}
          stroke="var(--theme-line)"
          strokeWidth="6"
        />
      )}
    </svg>
  );
}
