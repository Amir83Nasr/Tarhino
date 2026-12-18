// ── PIE SVG ────────────────────────────────────────────────

import { fa } from "../game/format";

type PieSvgProps = {
  den: number;
  num: number;
  color?: string;
  interactive?: boolean;
  selected?: Set<number>;
  onToggle?: (index: number) => void;
};

const CX = 100;
const CY = 100;
const R = 84;

function polar(radius: number, degrees: number): [number, number] {
  const rad = (degrees * Math.PI) / 180;
  return [CX + radius * Math.cos(rad), CY + radius * Math.sin(rad)];
}

export function PieSvg({
  den,
  num,
  color = "var(--theme-pie-a)",
  interactive = false,
  selected,
  onToggle,
}: PieSvgProps) {
  const slices = Array.from({ length: den }, (_, i) => {
    const a1 = -90 + (i * 360) / den;
    const a2 = -90 + ((i + 1) * 360) / den;
    const [x1, y1] = polar(R, a1);
    const [x2, y2] = polar(R, a2);
    const filled = interactive ? !!selected?.has(i) : i < num;
    const d = `M ${CX} ${CY} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;

    return (
      <path
        key={i}
        className={interactive ? "slice-btn" : undefined}
        data-slice={interactive ? i : undefined}
        data-fill={interactive ? color : undefined}
        d={d}
        style={{
          fill: filled ? color : "var(--theme-pie-empty)",
          stroke: "var(--theme-line)",
        }}
        strokeWidth={3}
        onClick={interactive ? () => onToggle?.(i) : undefined}
        aria-label={interactive ? `تکه ${fa(i + 1)}` : undefined}
      />
    );
  });

  return (
    <svg className="pie-svg" viewBox="0 0 200 200" aria-label="شکل کسر">
      {slices}
      <circle
        cx={CX}
        cy={CY}
        r={R}
        fill="none"
        style={{ stroke: "var(--theme-line)" }}
        strokeWidth={4}
      />
    </svg>
  );
}
