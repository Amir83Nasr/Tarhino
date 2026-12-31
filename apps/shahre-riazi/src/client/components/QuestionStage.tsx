// ── QUESTION STAGE ─────────────────────────────────────────
// Visual, interactive area under the question prompt.

import { Fragment, useEffect, useRef, useState } from "react";

import { gameAudio } from "../game/audio";
import { fa, timeFa } from "../game/format";
import { fracStack, type Question } from "../game/questions";
import { ClockSvg } from "./ClockSvg";
import { PieSvg } from "./PieSvg";
import { ShapeSvg } from "./ShapeSvg";

type QuestionStageProps = {
  question: Question;
  answered: boolean;
  onSubmitPaint: (selectedCount: number) => void;
  onEmptyPaint: () => void;
};

export function QuestionStage({
  question,
  answered,
  onSubmitPaint,
  onEmptyPaint,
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

  if (question.mode === "g1_shapes") {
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

  return null;
}
