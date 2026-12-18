// ── CLOCK SVG ──────────────────────────────────────────────

import { fa } from "../game/format";

type ClockSvgProps = {
  hour: number;
  min: number;
};

const CX = 100;
const CY = 100;

function polar(radius: number, degrees: number): [number, number] {
  const rad = (degrees * Math.PI) / 180;
  return [CX + radius * Math.cos(rad), CY + radius * Math.sin(rad)];
}

export function ClockSvg({ hour, min }: ClockSvgProps) {
  const numbers = Array.from({ length: 12 }, (_, i) => {
    const value = i + 1;
    const angle = -90 + value * 30;
    const [nx, ny] = polar(67, angle);
    return (
      <text
        key={value}
        x={nx.toFixed(1)}
        y={(ny + 5).toFixed(1)}
        textAnchor="middle"
        fontSize={14}
        fontWeight={900}
        style={{ fill: "var(--theme-line)" }}
      >
        {fa(value)}
      </text>
    );
  });

  const minAngle = -90 + min * 6;
  const hourAngle = -90 + ((hour % 12) + min / 60) * 30;
  const [mx, my] = polar(58, minAngle);
  const [hx, hy] = polar(38, hourAngle);

  return (
    <svg className="clock-svg" viewBox="0 0 200 200" aria-label="ساعت">
      <circle
        cx={CX}
        cy={CY}
        r={90}
        style={{ fill: "#ffffff", stroke: "var(--theme-accent)" }}
        strokeWidth={7}
      />
      <circle
        cx={CX}
        cy={CY}
        r={83}
        style={{ fill: "var(--theme-surface-soft)", stroke: "var(--theme-border)" }}
        strokeWidth={2}
      />
      {numbers}
      <line
        x1={CX}
        y1={CY}
        x2={hx.toFixed(1)}
        y2={hy.toFixed(1)}
        stroke="var(--theme-line)"
        strokeWidth={7}
        strokeLinecap="round"
      />
      <line
        x1={CX}
        y1={CY}
        x2={mx.toFixed(1)}
        y2={my.toFixed(1)}
        stroke="var(--theme-accent-2)"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <circle cx={CX} cy={CY} r={6} style={{ fill: "var(--theme-accent)" }} />
    </svg>
  );
}
