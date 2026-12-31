// ── QUESTION STAGE ─────────────────────────────────────────
// Visual, interactive area under the question prompt.

import { Fragment, useEffect, useRef, useState } from "react";

import { gameAudio } from "../game/audio";
import { fa, timeFa } from "../game/format";
import { fracStack, type Question } from "../game/questions";
import { ClockSvg } from "./ClockSvg";
import {
  AreaBuilderGame,
  BalanceScaleGame,
  ClockBuilderGame,
  MatchPairsGame,
  NumberTrainGame,
  TargetBuilderGame,
} from "./InteractiveMiniGames";
import { PieSvg } from "./PieSvg";
import { ShapeSvg } from "./ShapeSvg";

type QuestionStageProps = {
  question: Question;
  answered: boolean;
  onSubmitPaint: (selectedCount: number) => void;
  onEmptyPaint: () => void;
  onInteractiveComplete: (correct: boolean, correctLabel?: string | number) => void;
  onValidationMessage: (text: string) => void;
};

export function QuestionStage({
  question,
  answered,
  onSubmitPaint,
  onEmptyPaint,
  onInteractiveComplete,
  onValidationMessage,
}: QuestionStageProps) {
  const [counted, setCounted] = useState<number[]>([]);
  const [crossed, setCrossed] = useState<number[]>([]);
  const [divStep, setDivStep] = useState(0);
  const [tapped, setTapped] = useState(false);
  const [painted, setPainted] = useState<Set<number>>(() => new Set());
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (tapTimer.current) clearTimeout(tapTimer.current);
    },
    [],
  );

  function clickGroup(index: number) {
    if (counted.includes(index)) {
      gameAudio.playSfx("click");
      return;
    }
    const next = [...counted, index];
    setCounted(next);
    gameAudio.playSfx("type", next.length);
  }

  function stepDivision(maxStep: number) {
    if (divStep >= maxStep) {
      gameAudio.playSfx("click");
      return;
    }
    const next = divStep + 1;
    setDivStep(next);
    gameAudio.playSfx("type", next);
    setTapped(true);
    if (tapTimer.current) clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(() => setTapped(false), 160);
  }

  function toggleSlice(index: number) {
    if (answered) return;
    const next = new Set(painted);
    if (next.has(index)) {
      next.delete(index);
      gameAudio.playSfx("deselect");
    } else {
      next.add(index);
      gameAudio.playSfx("type", next.size);
    }
    setPainted(next);
  }

  function submitPaint() {
    if (answered) return;
    if (painted.size === 0) {
      onEmptyPaint();
      return;
    }
    onSubmitPaint(painted.size);
  }

  if (question.mode === "mul_visual") {
    const { a, b, theme } = question;
    return (
      <>
        <div className="visuals">
          {Array.from({ length: a }, (_, i) => {
            const isCounted = counted.includes(i);
            return (
              <div
                key={i}
                className={`group${isCounted ? " counted" : ""}`}
                onClick={() => clickGroup(i)}
              >
                <div className="group-items">
                  {Array.from({ length: b }, (_, j) => (
                    <span key={j}>{theme.icon}</span>
                  ))}
                </div>
                <div className="group-foot">
                  <span>دسته {fa(i + 1)}</span>
                  <span className="group-count">
                    {isCounted ? fa((counted.indexOf(i) + 1) * b) : fa(b)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="visual-sum">
          {Array.from({ length: a }, (_, i) => (
            <Fragment key={i}>
              {i > 0 && <span className="sum-op">+</span>}
              <span
                className={`sum-chip${answered || i < counted.length ? " lit" : ""}`}
                id={`sumChip${i}`}
              >
                {fa(b)}
              </span>
            </Fragment>
          ))}
          <span className="sum-op">=</span>
          <span className={`sum-chip${answered ? " lit" : ""}`} id="visualSumTotal">
            {answered ? fa(question.ans) : "؟"}
          </span>
        </div>
      </>
    );
  }

  if (question.mode === "div_visual") {
    const { divisor, quotient, icon } = question;
    return (
      <div className="visuals">
        {Array.from({ length: divisor }, (_, i) => (
          <div
            key={i}
            className={`group${divStep > 0 ? " counted" : ""}${tapped ? " tapped" : ""}`}
            onClick={() => stepDivision(quotient)}
          >
            <div className="group-items" id={`divBasket${i}`}>
              {Array.from({ length: divStep }, (_, j) => (
                <span key={j}>{icon}</span>
              ))}
            </div>
            <div className="group-foot">
              <span>سبد {fa(i + 1)}</span>
              <span className="group-count" id={`divCount${i}`}>
                {fa(divStep)} تا
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (question.mode === "div_remainder") {
    const { divisor, quotient, remainder, icon } = question;
    return (
      <>
        <div className="visuals">
          {Array.from({ length: divisor }, (_, i) => (
            <div key={i} className="group g1-group">
              <div className="group-items">
                {Array.from({ length: Math.min(quotient, 6) }, (_, j) => (
                  <span key={j}>{icon}</span>
                ))}
              </div>
              <div className="group-foot">
                <span>سبد {fa(i + 1)}</span>
                <span className="group-count">{fa(quotient)} تا</span>
              </div>
            </div>
          ))}
        </div>
        <div className="rem-pill">
          باقی‌مانده:{" "}
          {answered
            ? `${Array.from({ length: remainder }, () => icon).join(" ")} (${fa(remainder)} تا)`
            : "؟"}
        </div>
      </>
    );
  }

  if (question.mode === "frac_read") {
    return (
      <div className="visual-board">
        <PieSvg den={question.den} num={question.num} color={question.color} />
      </div>
    );
  }

  if (question.mode === "frac_paint") {
    return (
      <>
        <div className="visual-board">
          <PieSvg
            den={question.den}
            num={0}
            color="var(--theme-accent-2)"
            interactive
            selected={painted}
            onToggle={toggleSlice}
          />
        </div>
        {!answered && (
          <button
            type="button"
            className="bigbtn paint-submit-btn"
            id="wPaintSubmitBtn"
            onClick={submitPaint}
          >
            بررسی رنگ‌آمیزی ✓
          </button>
        )}
      </>
    );
  }

  if (question.mode === "frac_compare") {
    return (
      <div className="visual-board" dir="ltr">
        <div>
          <PieSvg den={question.d1} num={question.n1} color="var(--theme-pie-a)" />
          <div style={{ fontWeight: 900, marginTop: 4 }}>{fracStack(question.n1, question.d1)}</div>
        </div>
        <div>
          <PieSvg den={question.d2} num={question.n2} color="var(--theme-pie-b)" />
          <div style={{ fontWeight: 900, marginTop: 4 }}>{fracStack(question.n2, question.d2)}</div>
        </div>
      </div>
    );
  }

  if (question.mode === "clock_read") {
    return (
      <div className="visual-board">
        <ClockSvg hour={question.h} min={question.min} />
      </div>
    );
  }

  if (question.mode === "clock_24") {
    return (
      <>
        <div className={`day-badge${question.isAfternoon ? " night" : ""}`}>
          {question.periodText}
        </div>
        <div className="visual-board">
          <ClockSvg hour={question.h} min={question.min} />
        </div>
      </>
    );
  }

  if (question.mode === "clock_elapsed") {
    return (
      <div className="clock-mini-row" dir="ltr">
        <div>
          <ClockSvg hour={question.h1} min={question.m1} />
          <div style={{ fontWeight: 900 }}>{timeFa(question.h1, question.m1)}</div>
        </div>
        <div style={{ fontSize: 26, fontWeight: 900, color: "var(--theme-accent)" }}>تا</div>
        <div>
          <ClockSvg hour={question.h2} min={question.m2} />
          <div style={{ fontWeight: 900 }}>{timeFa(question.h2, question.m2)}</div>
        </div>
      </div>
    );
  }

  if (question.mode === "clock_add") {
    return (
      <div className="visual-board">
        <div>
          <ClockSvg hour={question.h1} min={question.m1} />
          <div style={{ fontWeight: 900, marginTop: 6 }} dir="rtl">
            <span dir="ltr">{timeFa(question.h1, question.m1)}</span> + {fa(question.diff)} دقیقه
          </div>
        </div>
      </div>
    );
  }

  if (question.mode === "geo_perimeter") {
    const { shape, sides } = question;
    return (
      <div className="visual-board">
        {shape === "square" && (
          <svg
            className="geo-svg"
            viewBox="0 0 180 160"
            width="180"
            height="160"
            aria-hidden="true"
          >
            <rect
              x="40"
              y="32"
              width="100"
              height="100"
              rx="10"
              fill="var(--theme-accent-soft)"
              stroke="var(--theme-accent)"
              strokeWidth="4"
            />
            <text x="90" y="22" textAnchor="middle" className="geo-label">
              {fa(sides[0]!)}
            </text>
            <text x="90" y="152" textAnchor="middle" className="geo-label">
              {fa(sides[2]!)}
            </text>
            <text x="24" y="88" textAnchor="middle" className="geo-label">
              {fa(sides[1]!)}
            </text>
            <text x="156" y="88" textAnchor="middle" className="geo-label">
              {fa(sides[3]!)}
            </text>
          </svg>
        )}
        {shape === "rectangle" && (
          <svg
            className="geo-svg"
            viewBox="0 0 220 150"
            width="220"
            height="150"
            aria-hidden="true"
          >
            <rect
              x="36"
              y="34"
              width="148"
              height="82"
              rx="10"
              fill="var(--theme-accent-soft)"
              stroke="var(--theme-accent)"
              strokeWidth="4"
            />
            <text x="110" y="24" textAnchor="middle" className="geo-label">
              {fa(sides[0]!)}
            </text>
            <text x="110" y="138" textAnchor="middle" className="geo-label">
              {fa(sides[2]!)}
            </text>
            <text x="20" y="81" textAnchor="middle" className="geo-label">
              {fa(sides[1]!)}
            </text>
            <text x="200" y="81" textAnchor="middle" className="geo-label">
              {fa(sides[3]!)}
            </text>
          </svg>
        )}
        {shape === "triangle" && (
          <svg
            className="geo-svg"
            viewBox="0 0 200 160"
            width="200"
            height="160"
            aria-hidden="true"
          >
            <polygon
              points="100,22 30,130 170,130"
              fill="var(--theme-accent-soft)"
              stroke="var(--theme-accent)"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <text x="50" y="74" textAnchor="middle" className="geo-label">
              {fa(sides[0]!)}
            </text>
            <text x="150" y="74" textAnchor="middle" className="geo-label">
              {fa(sides[1]!)}
            </text>
            <text x="100" y="152" textAnchor="middle" className="geo-label">
              {fa(sides[2]!)}
            </text>
          </svg>
        )}
      </div>
    );
  }

  if (question.mode === "geo_area") {
    return (
      <div className="visual-board">
        <div
          className="geo-area-grid"
          style={{ gridTemplateColumns: `repeat(${question.cols}, 1fr)` }}
        >
          {Array.from({ length: question.rows * question.cols }, (_, i) => (
            <span key={i} className="geo-cell" />
          ))}
        </div>
      </div>
    );
  }

  if (question.mode === "frac_add") {
    return (
      <div className="visual-board" dir="ltr">
        <div>
          <PieSvg den={question.den} num={question.n1} color="var(--theme-pie-a)" />
        </div>
        <span className="g1-op-badge">+</span>
        <div>
          <PieSvg den={question.den} num={question.n2} color="var(--theme-pie-b)" />
        </div>
      </div>
    );
  }

  if (question.mode === "frac_sub") {
    return (
      <div className="visual-board" dir="ltr">
        <div>
          <PieSvg den={question.den} num={question.n1} color="var(--theme-pie-a)" />
        </div>
        <span className="g1-op-badge">−</span>
        <div>
          <PieSvg den={question.den} num={question.n2} color="var(--theme-pie-c)" />
        </div>
      </div>
    );
  }

  if (question.mode === "frac_equiv") {
    return (
      <div className="visual-board" dir="ltr">
        <div>
          <PieSvg den={question.d1} num={question.n1} color="var(--theme-pie-a)" />
          <div style={{ fontWeight: 900, marginTop: 4 }}>{fracStack(question.n1, question.d1)}</div>
        </div>
        <span className="g1-op-badge">=</span>
        <div>
          <PieSvg den={question.d2} num={question.n2} color="var(--theme-pie-b)" />
          <div style={{ fontWeight: 900, marginTop: 4 }}>
            {answered ? fracStack(question.n2, question.d2) : "؟"}
          </div>
        </div>
      </div>
    );
  }

  if (question.mode === "geo_angle") {
    const cx = 64;
    const cy = 128;
    const len = 96;
    const rad = (-question.deg * Math.PI) / 180;
    const x2 = cx + len * Math.cos(rad);
    const y2 = cy + len * Math.sin(rad);
    const arcR = 28;
    const ax = cx + arcR * Math.cos(rad);
    const ay = cy + arcR * Math.sin(rad);
    return (
      <div className="visual-board">
        <svg className="geo-svg" viewBox="0 0 210 160" width="210" height="160" aria-label="زاویه">
          {question.kind === "right" ? (
            <path
              d={`M ${cx + 22} ${cy} L ${cx + 22} ${cy - 22} L ${cx} ${cy - 22}`}
              fill="var(--theme-accent-soft)"
              stroke="var(--theme-accent-2)"
              strokeWidth="3.5"
            />
          ) : (
            <path
              d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 0 0 ${ax.toFixed(1)} ${ay.toFixed(1)} L ${cx} ${cy} Z`}
              fill="var(--theme-accent-soft)"
              stroke="var(--theme-accent-2)"
              strokeWidth="3.5"
            />
          )}
          <line
            x1={cx}
            y1={cy}
            x2={cx + len}
            y2={cy}
            stroke="var(--theme-accent)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <line
            x1={cx}
            y1={cy}
            x2={x2.toFixed(1)}
            y2={y2.toFixed(1)}
            stroke="var(--theme-accent)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r="6.5" fill="var(--theme-accent-2)" />
        </svg>
      </div>
    );
  }

  if (question.mode === "geo_symmetry") {
    const { shape } = question;
    return (
      <div className="visual-board">
        <svg
          className="geo-svg"
          viewBox="0 0 200 160"
          width="200"
          height="160"
          aria-label={question.shapeName}
        >
          {shape === "square" && (
            <rect
              x="50"
              y="30"
              width="100"
              height="100"
              rx="8"
              fill="var(--theme-accent-soft)"
              stroke="var(--theme-accent)"
              strokeWidth="5"
            />
          )}
          {shape === "rectangle" && (
            <rect
              x="28"
              y="42"
              width="144"
              height="76"
              rx="8"
              fill="var(--theme-accent-soft)"
              stroke="var(--theme-accent)"
              strokeWidth="5"
            />
          )}
          {shape === "eq_triangle" && (
            <polygon
              points="100,24 156,126 44,126"
              fill="var(--theme-accent-soft)"
              stroke="var(--theme-accent)"
              strokeWidth="5"
              strokeLinejoin="round"
            />
          )}
          {shape === "iso_triangle" && (
            <polygon
              points="100,18 134,132 66,132"
              fill="var(--theme-accent-soft)"
              stroke="var(--theme-accent)"
              strokeWidth="5"
              strokeLinejoin="round"
            />
          )}
          {shape === "diamond" && (
            <polygon
              points="100,20 156,80 100,140 44,80"
              fill="var(--theme-accent-soft)"
              stroke="var(--theme-accent)"
              strokeWidth="5"
              strokeLinejoin="round"
            />
          )}
          {answered && shape === "square" && (
            <g stroke="var(--theme-accent-2)" strokeWidth="3" strokeDasharray="6 5">
              <line x1="100" y1="20" x2="100" y2="140" />
              <line x1="40" y1="80" x2="160" y2="80" />
              <line x1="44" y1="24" x2="156" y2="136" />
              <line x1="156" y1="24" x2="44" y2="136" />
            </g>
          )}
          {answered && shape === "rectangle" && (
            <g stroke="var(--theme-accent-2)" strokeWidth="3" strokeDasharray="6 5">
              <line x1="100" y1="30" x2="100" y2="130" />
              <line x1="18" y1="80" x2="182" y2="80" />
            </g>
          )}
          {answered && shape === "eq_triangle" && (
            <g stroke="var(--theme-accent-2)" strokeWidth="3" strokeDasharray="6 5">
              <line x1="100" y1="16" x2="100" y2="134" />
              <line x1="40" y1="128" x2="134" y2="70" />
              <line x1="160" y1="128" x2="66" y2="70" />
            </g>
          )}
          {answered && shape === "iso_triangle" && (
            <g stroke="var(--theme-accent-2)" strokeWidth="3" strokeDasharray="6 5">
              <line x1="100" y1="10" x2="100" y2="142" />
            </g>
          )}
          {answered && shape === "diamond" && (
            <g stroke="var(--theme-accent-2)" strokeWidth="3" strokeDasharray="6 5">
              <line x1="100" y1="12" x2="100" y2="148" />
              <line x1="34" y1="80" x2="166" y2="80" />
            </g>
          )}
        </svg>
      </div>
    );
  }

  if (question.mode === "money_shop") {
    return (
      <div className="shop-row">
        {question.items.map((item, idx) => (
          <div key={idx} className="shop-card">
            <span className="shop-ico">{item.icon}</span>
            <strong className="shop-name">{item.name}</strong>
            <span className="shop-price">{fa(item.price)} تومان</span>
          </div>
        ))}
        {question.kind === "change" && question.paid !== undefined && (
          <div className="shop-card paid">
            <span className="shop-ico">💵</span>
            <strong className="shop-name">پرداخت تو</strong>
            <span className="shop-price">{fa(question.paid)} تومان</span>
          </div>
        )}
      </div>
    );
  }

  if (question.mode === "mass_convert") {
    return (
      <div className="visual-board">
        <div className="mass-badge">
          <span className="mass-ico">{question.icon}</span>
          <span>
            {fa(question.value)} {question.fromUnit} = ؟ {question.toUnit}
          </span>
        </div>
      </div>
    );
  }

  if (question.mode === "chart_read") {
    const maxVal = Math.max(...question.bars.map((b) => b.value), 1);
    return (
      <div className="bar-chart" aria-label="نمودار ستونی">
        {question.bars.map((bar) => (
          <div key={bar.label} className="bar-col">
            <span className="bar-val">{fa(bar.value)}</span>
            <div className="bar-track">
              <div
                className="bar-fill"
                style={{
                  height: `${Math.max(18, (bar.value / maxVal) * 100)}%`,
                  background: bar.color,
                }}
              />
            </div>
            <span className="bar-label">
              <span>{bar.icon}</span>
              <small>{bar.label}</small>
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (question.mode === "num_place" && question.placeParts) {
    return (
      <div className="place-cards">
        {question.placeParts.map((part) => (
          <span key={part} className="place-card">
            {part}
          </span>
        ))}
      </div>
    );
  }

  if (question.mode === "g1_count") {
    return (
      <>
        <div className="g1-items-grid">
          {Array.from({ length: question.count }, (_, i) => {
            const order = counted.indexOf(i);
            const isCounted = order !== -1;
            return (
              <button
                key={i}
                type="button"
                className={`g1-item-btn${isCounted ? " counted" : ""}`}
                onClick={() => clickGroup(i)}
              >
                <span className="g1-item-emoji">{question.theme.icon}</span>
                {isCounted && <span className="g1-item-badge">{fa(order + 1)}</span>}
              </button>
            );
          })}
        </div>
        <div className="g1-counter-hint">
          {counted.length > 0
            ? `تا اینجا ${fa(counted.length)} تا شمردی!`
            : "روی شکل‌ها بزن تا بشماری ✨"}
        </div>
      </>
    );
  }

  if (question.mode === "g1_add_visual") {
    const { a, b, theme } = question;
    return (
      <div className="g1-add-row" dir="ltr">
        <div className="group g1-group">
          <div className="group-items">
            {Array.from({ length: a }, (_, i) => (
              <span key={i}>{theme.icon}</span>
            ))}
          </div>
          <div className="group-foot">
            <span className="group-count">{fa(a)}</span>
          </div>
        </div>
        <span className="g1-op-badge">+</span>
        <div className="group g1-group">
          <div className="group-items">
            {Array.from({ length: b }, (_, i) => (
              <span key={i}>{theme.icon}</span>
            ))}
          </div>
          <div className="group-foot">
            <span className="group-count">{fa(b)}</span>
          </div>
        </div>
      </div>
    );
  }

  if (question.mode === "g1_sub_visual") {
    const { a, b, theme } = question;
    const toggleCross = (idx: number) => {
      if (answered) return;
      if (crossed.includes(idx)) {
        setCrossed(crossed.filter((x) => x !== idx));
        gameAudio.playSfx("deselect");
      } else {
        const next = [...crossed, idx];
        setCrossed(next);
        gameAudio.playSfx("type", next.length);
      }
    };
    return (
      <>
        <div className="g1-items-grid">
          {Array.from({ length: a }, (_, i) => {
            const isCrossed = crossed.includes(i);
            return (
              <button
                key={i}
                type="button"
                className={`g1-item-btn${isCrossed ? " crossed" : ""}`}
                onClick={() => toggleCross(i)}
                aria-pressed={isCrossed}
              >
                <span className="g1-item-emoji">{theme.icon}</span>
                {isCrossed && <span className="g1-cross-mark">✕</span>}
              </button>
            );
          })}
        </div>
        <div className="g1-counter-hint">
          {crossed.length > 0
            ? `${fa(crossed.length)} تا از ${fa(b)} تا را خط زدی • باقی‌مانده: ${fa(a - crossed.length)}`
            : `روی ${fa(b)} شکل بزن تا خط بخورند!`}
        </div>
      </>
    );
  }

  if (question.mode === "g1_tens_read") {
    return (
      <div className="tens-board">
        <div className="tens-group">
          <div className="tens-bundles">
            {Array.from({ length: question.tens }, (_, i) => (
              <div key={i} className="ten-bundle">
                <div className="ten-dots">
                  {Array.from({ length: 10 }, (_, d) => (
                    <span key={d} className="ten-dot" />
                  ))}
                </div>
                <small>۱۰</small>
              </div>
            ))}
          </div>
          <span className="tens-label">{fa(question.tens)} ده‌تایی</span>
        </div>
        <div className="tens-group">
          <div className="ones-pile">
            {Array.from({ length: question.ones }, (_, i) => (
              <span key={i} className="one-cube" />
            ))}
          </div>
          <span className="tens-label">{fa(question.ones)} یکی</span>
        </div>
      </div>
    );
  }

  if (question.mode === "g1_shapes" || question.mode === "g1_shapes_sides") {
    return (
      <div className="visual-board">
        <ShapeSvg shape={question.shape} color={question.color} />
      </div>
    );
  }

  if (question.mode === "g1_clock_full") {
    return (
      <div className="visual-board">
        <ClockSvg hour={question.h} min={0} />
      </div>
    );
  }

  if (question.mode === "g1_clock_half") {
    return (
      <div className="visual-board">
        <ClockSvg hour={question.h} min={30} />
      </div>
    );
  }

  if (question.mode === "g1_sub_ten") {
    return (
      <div className="ten-frame" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={`ten-frame-cell${i < question.a ? " filled" : ""}`}>
            {i < question.a ? "●" : ""}
          </span>
        ))}
      </div>
    );
  }

  if (question.mode === "g1_odd_even") {
    const pairs = Math.floor(question.count / 2);
    const hasLeftover = question.count % 2 === 1;
    return (
      <div className="pair-grid">
        {Array.from({ length: pairs }, (_, i) => (
          <div key={i} className="pair-box">
            <span>{question.theme.icon}</span>
            <span>{question.theme.icon}</span>
          </div>
        ))}
        {hasLeftover && (
          <div className="pair-box solo">
            <span>{question.theme.icon}</span>
          </div>
        )}
      </div>
    );
  }

  if (question.mode === "g1_numline_add" || question.mode === "g1_numline_sub") {
    const isAdd = question.mode === "g1_numline_add";
    const { start, jump, maxVal } = question;
    const end = isAdd ? start + jump : start - jump;
    const padX = 24;
    const width = 340;
    const step = (width - padX * 2) / maxVal;
    const baseY = 86;
    const xOf = (n: number) => padX + n * step;
    const arcs = Array.from({ length: jump }, (_, i) => {
      const from = isAdd ? start + i : start - i;
      const to = isAdd ? from + 1 : from - 1;
      const x1 = xOf(from);
      const x2 = xOf(to);
      const midX = (x1 + x2) / 2;
      return (
        <path
          key={i}
          d={`M ${x1.toFixed(1)} ${baseY - 4} Q ${midX.toFixed(1)} ${baseY - 42} ${x2.toFixed(1)} ${baseY - 4}`}
          fill="none"
          stroke={isAdd ? "var(--theme-accent-2)" : "var(--theme-accent)"}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      );
    });
    return (
      <div className="visual-board" dir="ltr">
        <svg
          className="numline-svg"
          viewBox={`0 0 ${width} 122`}
          width="100%"
          aria-label="محور اعداد"
        >
          <line
            x1={padX - 10}
            y1={baseY}
            x2={width - padX + 10}
            y2={baseY}
            stroke="var(--theme-line)"
            strokeWidth="4"
            strokeLinecap="round"
          />
          {arcs}
          {Array.from({ length: maxVal + 1 }, (_, n) => {
            const cx = xOf(n);
            const isStart = n === start;
            const isEnd = n === end;
            return (
              <g key={n}>
                <line
                  x1={cx}
                  y1={baseY - 6}
                  x2={cx}
                  y2={baseY + 6}
                  stroke="var(--theme-line)"
                  strokeWidth="3"
                />
                {isStart && (
                  <circle
                    cx={cx}
                    cy={baseY}
                    r="8"
                    fill="var(--theme-pie-b)"
                    stroke="var(--theme-line)"
                    strokeWidth="2.5"
                  />
                )}
                {isEnd && answered && (
                  <circle
                    cx={cx}
                    cy={baseY}
                    r="8"
                    fill="#34d399"
                    stroke="#065f46"
                    strokeWidth="2.5"
                  />
                )}
                <text
                  x={cx}
                  y={baseY + 26}
                  textAnchor="middle"
                  fontSize={isStart || (isEnd && answered) ? 14 : 12}
                  fontWeight={900}
                  fill={isEnd && answered ? "#047857" : "var(--theme-line)"}
                >
                  {isEnd && !answered ? "؟" : fa(n)}
                </text>
              </g>
            );
          })}
          <text x={xOf(start)} y={baseY - 46} textAnchor="middle" fontSize="20">
            {isAdd ? "🐸" : "🐰"}
          </text>
        </svg>
      </div>
    );
  }

  if (question.mode === "g1_tens_add_sub") {
    const renderBundles = (count: number) => (
      <div className="tens-bundles">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="ten-bundle compact">
            <div className="ten-dots">
              {Array.from({ length: 10 }, (_, d) => (
                <span key={d} className="ten-dot" />
              ))}
            </div>
            <small>۱۰</small>
          </div>
        ))}
      </div>
    );
    return (
      <div className="tens-math-row" dir="ltr">
        {renderBundles(question.aTens)}
        <span className="g1-op-badge">{question.op}</span>
        {renderBundles(question.bTens)}
      </div>
    );
  }

  if (question.mode === "g1_shape_pattern") {
    return (
      <div className="pattern-strip" dir="rtl">
        {question.seq.map((sym, i) => (
          <span key={i} className="pattern-tile">
            {sym}
          </span>
        ))}
        <span className={`pattern-tile mystery${answered ? " solved" : ""}`}>
          {answered ? String(question.ans) : "؟"}
        </span>
      </div>
    );
  }

  if (question.mode === "g1_story") {
    return (
      <div className="g1-add-row" dir="ltr">
        <div className="group g1-group">
          <div className="group-items">
            {Array.from({ length: question.a }, (_, i) => (
              <span key={i}>{question.icon}</span>
            ))}
          </div>
          <div className="group-foot">
            <span className="group-count">{fa(question.a)}</span>
          </div>
        </div>
        <span className="g1-op-badge">{question.op}</span>
        <div className="group g1-group">
          <div className="group-items">
            {Array.from({ length: question.b }, (_, i) => (
              <span key={i}>{question.icon}</span>
            ))}
          </div>
          <div className="group-foot">
            <span className="group-count">{fa(question.b)}</span>
          </div>
        </div>
      </div>
    );
  }

  if (question.mode === "g1_tally") {
    const fives = Math.floor(question.count / 5);
    const rem = question.count % 5;
    return (
      <div className="tally-board" dir="ltr">
        {Array.from({ length: fives }, (_, g) => (
          <svg
            key={g}
            className="tally-group"
            viewBox="0 0 64 56"
            width="64"
            height="56"
            aria-label="دسته پنج‌تایی چوب‌خط"
          >
            {[12, 24, 36, 48].map((x) => (
              <line
                key={x}
                x1={x}
                y1="8"
                x2={x}
                y2="48"
                stroke="var(--theme-accent)"
                strokeWidth="5"
                strokeLinecap="round"
              />
            ))}
            <line
              x1="6"
              y1="40"
              x2="56"
              y2="16"
              stroke="var(--theme-accent-2)"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
        ))}
        {rem > 0 && (
          <svg
            className="tally-group"
            viewBox={`0 0 ${rem * 14 + 12} 56`}
            width={rem * 14 + 12}
            height="56"
            aria-label={`${fa(rem)} چوب‌خط`}
          >
            {Array.from({ length: rem }, (_, i) => (
              <line
                key={i}
                x1={10 + i * 14}
                y1="8"
                x2={10 + i * 14}
                y2="48"
                stroke="var(--theme-accent)"
                strokeWidth="5"
                strokeLinecap="round"
              />
            ))}
          </svg>
        )}
      </div>
    );
  }

  if (question.mode === "g1_graph") {
    return (
      <div className="pictograph" aria-label="نمودار تصویری">
        {question.rows.map((row) => (
          <div key={row.label} className="picto-row">
            <span className="picto-label">{row.label}</span>
            <div className="picto-items">
              {Array.from({ length: row.count }, (_, i) => (
                <span key={i} className="picto-ico">
                  {row.icon}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (question.mode === "g1_measure_len") {
    return (
      <div className="measure-wrap" dir="ltr">
        <div className="measure-ruler">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className={`measure-unit${i < question.lengthUnits ? " active" : ""}`}>
              {answered ? fa(i + 1) : ""}
            </div>
          ))}
        </div>
        <div
          className="measure-bar"
          style={{
            width: `${(question.lengthUnits / 10) * 100}%`,
            background: question.color,
          }}
        />
      </div>
    );
  }

  if (question.mode === "g3_match_pairs" || question.mode === "g1_match_pairs") {
    return (
      <MatchPairsGame
        pairs={question.pairs}
        answered={answered}
        onComplete={onInteractiveComplete}
      />
    );
  }

  if (question.mode === "g3_balance_scale") {
    return (
      <BalanceScaleGame
        target={question.target}
        initialRight={question.initialRight}
        leftLabel={question.expr}
        steps={question.steps}
        answered={answered}
        onComplete={onInteractiveComplete}
      />
    );
  }

  if (question.mode === "g3_clock_builder") {
    return (
      <ClockBuilderGame
        targetH={question.targetH}
        targetM={question.targetM}
        startH={question.startH}
        startM={question.startM}
        answered={answered}
        onComplete={onInteractiveComplete}
      />
    );
  }

  if (question.mode === "g3_area_builder") {
    return (
      <AreaBuilderGame
        targetArea={question.targetArea}
        gridSize={question.gridSize}
        answered={answered}
        onComplete={onInteractiveComplete}
        onValidationMessage={onValidationMessage}
      />
    );
  }

  if (question.mode === "g1_ten_builder") {
    return (
      <TargetBuilderGame
        target={question.target}
        prefilled={question.prefilled}
        frameSize={question.frameSize}
        icon={question.icon}
        answered={answered}
        onComplete={onInteractiveComplete}
      />
    );
  }

  if (question.mode === "g1_order_sort") {
    return (
      <NumberTrainGame
        numbers={question.numbers}
        direction={question.direction}
        answered={answered}
        onComplete={onInteractiveComplete}
        onValidationMessage={onValidationMessage}
      />
    );
  }

  if (question.mode === "g1_balance_g1") {
    return (
      <BalanceScaleGame
        target={question.target}
        initialRight={question.initialRight}
        leftLabel={fa(question.target)}
        steps={[1]}
        icon={question.icon}
        answered={answered}
        onComplete={onInteractiveComplete}
      />
    );
  }

  return null;
}
