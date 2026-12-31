// ── INTERACTIVE MINI-GAMES ─────────────────────────────────
// Tactile, hands-on mini-games for the Grade 3 & Grade 1 labs.

import { useEffect, useMemo, useRef, useState } from "react";

import { gameAudio } from "../game/audio";
import { fa, timeFa } from "../game/format";
import type { MatchPair } from "../game/questions";
import { ClockSvg } from "./ClockSvg";

type MiniGameDone = (correct: boolean, correctLabel?: string | number) => void;

type CardItem = {
  uid: string;
  pairId: string;
  label: string;
  ltr?: boolean;
};

// ── 1. MATCH PAIRS (Grade 3 & Grade 1) ─────────────────────
export function MatchPairsGame({
  pairs,
  answered,
  onComplete,
}: {
  pairs: MatchPair[];
  answered: boolean;
  onComplete: MiniGameDone;
}) {
  const cards = useMemo<CardItem[]>(() => {
    const list: CardItem[] = [];
    for (const p of pairs) {
      list.push({ uid: `${p.id}-l`, pairId: p.id, label: p.left, ltr: p.leftLtr });
      list.push({ uid: `${p.id}-r`, pairId: p.id, label: p.right, ltr: false });
    }
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i]!;
      list[i] = list[j]!;
      list[j] = tmp;
    }
    return list;
  }, [pairs]);

  const [selected, setSelected] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const [wrongPair, setWrongPair] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  function handleCardClick(card: CardItem) {
    if (answered || wrongPair.length > 0 || matched.has(card.pairId)) return;
    if (selected.includes(card.uid)) {
      setSelected([]);
      gameAudio.playSfx("deselect");
      return;
    }
    const next = [...selected, card.uid];
    setSelected(next);
    gameAudio.playSfx("type", next.length);

    if (next.length < 2) return;
    const first = cards.find((c) => c.uid === next[0]);
    const second = cards.find((c) => c.uid === next[1]);
    if (!first || !second) return;

    if (first.pairId === second.pairId) {
      const nextMatched = new Set(matched);
      nextMatched.add(first.pairId);
      setMatched(nextMatched);
      setSelected([]);
      gameAudio.playSfx("match");
      if (nextMatched.size === pairs.length) {
        timerRef.current = setTimeout(() => {
          onComplete(true, `${fa(pairs.length)} جفت`);
        }, 280);
      }
    } else {
      setMistakes((m) => m + 1);
      setWrongPair(next);
      gameAudio.playSfx("wrong");
      timerRef.current = setTimeout(() => {
        setWrongPair([]);
        setSelected([]);
      }, 520);
    }
  }

  return (
    <div className="match-wrap">
      <div className="match-status">
        <span>
          جفت‌های پیداشده: <b>{fa(matched.size)}</b> از {fa(pairs.length)}
        </span>
        {mistakes > 0 && <span className="match-mistakes">تلاش اشتباه: {fa(mistakes)}</span>}
      </div>
      <div className="match-grid">
        {cards.map((card) => {
          const isMatched = matched.has(card.pairId);
          const isSelected = selected.includes(card.uid);
          const isWrong = wrongPair.includes(card.uid);
          const cls = [
            "match-card",
            isMatched ? "matched" : "",
            isSelected ? "selected" : "",
            isWrong ? "wrong" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <button
              key={card.uid}
              type="button"
              className={cls}
              onClick={() => handleCardClick(card)}
              disabled={isMatched}
            >
              <span dir={card.ltr ? "ltr" : "rtl"}>{card.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── 2. BALANCE SCALE (Grade 3 & Grade 1) ───────────────────
export function BalanceScaleGame({
  target,
  initialRight,
  leftLabel,
  steps,
  icon,
  answered,
  onComplete,
}: {
  target: number;
  initialRight: number;
  leftLabel: string;
  steps: number[];
  icon?: string;
  answered: boolean;
  onComplete: MiniGameDone;
}) {
  const [rightVal, setRightVal] = useState(initialRight);
  const diff = rightVal - target;
  const tiltDeg = Math.max(-16, Math.min(16, (diff / Math.max(4, target)) * 28));
  const isLevel = diff === 0;

  function adjust(delta: number) {
    if (answered) return;
    const next = Math.max(0, Math.min(target + 30, rightVal + delta));
    setRightVal(next);
    gameAudio.playSfx(next === target ? "match" : delta > 0 ? "type" : "deselect", (next % 8) + 1);
  }

  return (
    <div className="scale-wrap">
      <div className={`scale-stage${isLevel ? " is-level" : ""}`} dir="ltr">
        <div className="scale-beam" style={{ transform: `rotate(${tiltDeg.toFixed(1)}deg)` }}>
          <div className="scale-pan left">
            <div
              className="scale-plate"
              style={{ transform: `rotate(${(-tiltDeg).toFixed(1)}deg)` }}
            >
              {icon ? (
                <span className="scale-icons">
                  {Array.from({ length: Math.min(target, 12) }, (_, i) => (
                    <span key={i}>{icon}</span>
                  ))}
                </span>
              ) : (
                <strong className="scale-val">{leftLabel}</strong>
              )}
              {icon && <small>{fa(target)}</small>}
            </div>
          </div>
          <div className="scale-bar-line" />
          <div className="scale-pan right">
            <div
              className="scale-plate"
              style={{ transform: `rotate(${(-tiltDeg).toFixed(1)}deg)` }}
            >
              {icon ? (
                <span className="scale-icons">
                  {rightVal === 0 ? (
                    <span style={{ opacity: 0.4 }}>خالی</span>
                  ) : (
                    Array.from({ length: Math.min(rightVal, 12) }, (_, i) => (
                      <span key={i}>{icon}</span>
                    ))
                  )}
                </span>
              ) : (
                <strong className="scale-val">{fa(rightVal)}</strong>
              )}
              {icon && <small>{fa(rightVal)}</small>}
            </div>
          </div>
        </div>
        <div className="scale-pivot" />
        <div className="scale-base" />
      </div>

      <div className="scale-hint">
        {isLevel
          ? "عالی! ترازو کاملاً صاف شد! ✨"
          : diff < 0
            ? "کفه‌ی چپ سنگین‌تر است؛ به راست اضافه کن!"
            : "کفه‌ی راست سنگین‌تر است؛ از راست کم کن!"}
      </div>

      {!answered && (
        <>
          <div className="scale-controls">
            {steps.map((s) => (
              <button
                key={`add-${s}`}
                type="button"
                className="dial-btn add"
                onClick={() => adjust(s)}
              >
                +{fa(s)}
              </button>
            ))}
            {steps.map((s) => (
              <button
                key={`sub-${s}`}
                type="button"
                className="dial-btn sub"
                onClick={() => adjust(-s)}
              >
                −{fa(s)}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="bigbtn paint-submit-btn"
            onClick={() => onComplete(rightVal === target, fa(target))}
          >
            بررسی ترازو ✓
          </button>
        </>
      )}
    </div>
  );
}

// ── 3. CLOCK BUILDER (Grade 3) ─────────────────────────────
export function ClockBuilderGame({
  targetH,
  targetM,
  startH,
  startM,
  answered,
  onComplete,
}: {
  targetH: number;
  targetM: number;
  startH: number;
  startM: number;
  answered: boolean;
  onComplete: MiniGameDone;
}) {
  const [totalMin, setTotalMin] = useState((startH % 12) * 60 + startM);
  const currentH = Math.floor((totalMin % 720) / 60) || 12;
  const currentM = totalMin % 60;

  function step(deltaMin: number) {
    if (answered) return;
    setTotalMin((prev) => (prev + deltaMin + 720) % 720);
    gameAudio.playSfx(deltaMin > 0 ? "type" : "deselect");
  }

  function submit() {
    if (answered) return;
    const isCorrect = currentH === targetH && currentM === targetM;
    onComplete(isCorrect, timeFa(targetH, targetM));
  }

  return (
    <div className="clock-builder-wrap">
      <div className="visual-board">
        <ClockSvg hour={currentH} min={currentM} />
      </div>
      {answered && (
        <div className="rem-pill" dir="ltr">
          {timeFa(targetH, targetM)}
        </div>
      )}
      {!answered && (
        <>
          <div className="scale-controls">
            <button type="button" className="dial-btn add" onClick={() => step(60)}>
              +۱ ساعت
            </button>
            <button type="button" className="dial-btn sub" onClick={() => step(-60)}>
              −۱ ساعت
            </button>
            <button type="button" className="dial-btn add" onClick={() => step(15)}>
              +۱۵ دقیقه
            </button>
            <button type="button" className="dial-btn sub" onClick={() => step(-15)}>
              −۱۵ دقیقه
            </button>
          </div>
          <button type="button" className="bigbtn paint-submit-btn" onClick={submit}>
            ساعت آماده است ✓
          </button>
        </>
      )}
    </div>
  );
}

// ── 4. AREA BUILDER (Grade 3) ──────────────────────────────
export function AreaBuilderGame({
  targetArea,
  gridSize,
  answered,
  onComplete,
  onValidationMessage,
}: {
  targetArea: number;
  gridSize: number;
  answered: boolean;
  onComplete: MiniGameDone;
  onValidationMessage: (msg: string) => void;
}) {
  const [filled, setFilled] = useState<Set<number>>(() => new Set());

  function toggleCell(idx: number) {
    if (answered) return;
    const next = new Set(filled);
    if (next.has(idx)) {
      next.delete(idx);
      gameAudio.playSfx("deselect");
    } else {
      next.add(idx);
      gameAudio.playSfx("type", (next.size % 8) + 1);
    }
    setFilled(next);
  }

  function submit() {
    if (answered) return;
    if (filled.size === 0) {
      gameAudio.playSfx("wrong");
      onValidationMessage("اول چند خانه از شبکه را با لمس کردن رنگ کن!");
      return;
    }
    onComplete(filled.size === targetArea, `${fa(targetArea)} مربع`);
  }

  return (
    <div className="area-builder-wrap">
      <div className="match-status">
        <span>
          خانه‌های رنگی: <b>{fa(filled.size)}</b> از {fa(targetArea)}
        </span>
        {!answered && filled.size > 0 && (
          <button
            type="button"
            className="clear-mini-btn"
            onClick={() => {
              setFilled(new Set());
              gameAudio.playSfx("deselect");
            }}
          >
            پاک کردن
          </button>
        )}
      </div>
      <div
        className="area-builder-grid"
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
      >
        {Array.from({ length: gridSize * gridSize }, (_, i) => {
          const isOn = filled.has(i);
          return (
            <button
              key={i}
              type="button"
              className={`area-builder-cell${isOn ? " on" : ""}`}
              onClick={() => toggleCell(i)}
              aria-pressed={isOn}
              aria-label={`خانه ${fa(i + 1)}`}
            />
          );
        })}
      </div>
      {!answered && (
        <button type="button" className="bigbtn paint-submit-btn" onClick={submit}>
          بررسی سازه ✓
        </button>
      )}
    </div>
  );
}

// ── 5. TEN/TWENTY TARGET BUILDER (Grade 1) ─────────────────
export function TargetBuilderGame({
  target,
  prefilled,
  frameSize,
  icon,
  answered,
  onComplete,
}: {
  target: number;
  prefilled: number;
  frameSize: 10 | 20;
  icon: string;
  answered: boolean;
  onComplete: MiniGameDone;
}) {
  const [added, setAdded] = useState<Set<number>>(() => new Set());
  const total = prefilled + added.size;

  function toggleSlot(idx: number) {
    if (answered || idx < prefilled) return;
    const next = new Set(added);
    if (next.has(idx)) {
      next.delete(idx);
      gameAudio.playSfx("deselect");
    } else {
      next.add(idx);
      gameAudio.playSfx("type", ((prefilled + next.size) % 10) + 1);
    }
    setAdded(next);
  }

  return (
    <div className="builder-wrap">
      <div className="match-status">
        <span>
          تعداد فعلی: <b>{fa(total)}</b> (هدف: {fa(target)})
        </span>
      </div>
      <div className={`ten-frame${frameSize === 20 ? " twenty" : ""}`}>
        {Array.from({ length: frameSize }, (_, i) => {
          const isLocked = i < prefilled;
          const isAdded = added.has(i);
          return (
            <button
              key={i}
              type="button"
              className={`ten-frame-cell interactive${isLocked ? " locked" : ""}${isAdded ? " filled" : ""}`}
              onClick={() => toggleSlot(i)}
              disabled={isLocked}
              aria-pressed={isLocked || isAdded}
            >
              {isLocked || isAdded ? icon : ""}
            </button>
          );
        })}
      </div>
      {!answered && (
        <button
          type="button"
          className="bigbtn paint-submit-btn"
          onClick={() => onComplete(total === target, `${fa(target)} تا`)}
        >
          بررسی ساخت ✓
        </button>
      )}
    </div>
  );
}

// ── 6. NUMBER TRAIN SORT (Grade 1) ─────────────────────────
export function NumberTrainGame({
  numbers,
  direction,
  answered,
  onComplete,
  onValidationMessage,
}: {
  numbers: number[];
  direction: "asc" | "desc";
  answered: boolean;
  onComplete: MiniGameDone;
  onValidationMessage: (msg: string) => void;
}) {
  const [loaded, setLoaded] = useState<number[]>([]);
  const sorted = [...numbers].sort((a, b) => (direction === "asc" ? a - b : b - a));

  function pickCar(n: number) {
    if (answered || loaded.includes(n)) return;
    const next = [...loaded, n];
    setLoaded(next);
    gameAudio.playSfx("type", next.length);
  }

  function removeCar(n: number) {
    if (answered) return;
    setLoaded(loaded.filter((x) => x !== n));
    gameAudio.playSfx("deselect");
  }

  function submit() {
    if (answered) return;
    if (loaded.length < numbers.length) {
      gameAudio.playSfx("wrong");
      onValidationMessage("اول همه‌ی ۴ واگن را به قطار وصل کن!");
      return;
    }
    const ok = loaded.every((val, idx) => val === sorted[idx]);
    onComplete(ok, sorted.map((n) => fa(n)).join(" ، "));
  }

  return (
    <div className="train-wrap">
      <div className="train-track" dir="ltr">
        <span className="train-engine" aria-hidden="true">
          🚂
        </span>
        {Array.from({ length: numbers.length }, (_, slot) => {
          const val = loaded[slot];
          return val !== undefined ? (
            <button
              key={`slot-${slot}`}
              type="button"
              className="train-car loaded"
              onClick={() => removeCar(val)}
              disabled={answered}
            >
              {fa(val)}
            </button>
          ) : (
            <span key={`slot-${slot}`} className="train-car empty">
              ؟
            </span>
          );
        })}
      </div>

      {!answered && (
        <>
          <div className="train-dock">
            {numbers.map((n) => {
              const used = loaded.includes(n);
              return (
                <button
                  key={`dock-${n}`}
                  type="button"
                  className={`train-dock-btn${used ? " used" : ""}`}
                  onClick={() => pickCar(n)}
                  disabled={used}
                >
                  {fa(n)}
                </button>
              );
            })}
          </div>
          <button type="button" className="bigbtn paint-submit-btn" onClick={submit}>
            حرکت قطار! 🚂✓
          </button>
        </>
      )}
    </div>
  );
}
