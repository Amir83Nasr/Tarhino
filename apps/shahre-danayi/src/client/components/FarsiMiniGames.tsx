// ── INTERACTIVE MINI-GAMES — شهر فارسی ─────────────────────

import { useMemo, useState } from "react";

import { gameAudio } from "../game/audio";
import type { InteractivePayload } from "../game/farsi-questions";

type Props = {
  payload: InteractivePayload;
  disabled: boolean;
  onComplete: (correct: boolean) => void;
};

function MatchPairsGame({
  payload,
  disabled,
  onComplete,
}: {
  payload: Extract<InteractivePayload, { kind: "match_pairs" }>;
  disabled: boolean;
  onComplete: (correct: boolean) => void;
}) {
  const rightOrder = useMemo(() => {
    const arr = [...payload.pairs];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j]!, arr[i]!];
    }
    return arr;
  }, [payload]);

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(() => new Set());
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null);

  function tryPair(leftId: string, rightId: string) {
    if (leftId === rightId) {
      gameAudio.playSfx("match");
      const next = new Set(matched);
      next.add(leftId);
      setMatched(next);
      setSelectedLeft(null);
      setSelectedRight(null);
      if (next.size === payload.pairs.length) {
        onComplete(true);
      }
    } else {
      gameAudio.playSfx("wrong");
      setWrongPair([leftId, rightId]);
      window.setTimeout(() => {
        setWrongPair(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 480);
    }
  }

  function clickLeft(id: string) {
    if (disabled || matched.has(id) || wrongPair) return;
    gameAudio.playSfx("select");
    setSelectedLeft(id);
    if (selectedRight) tryPair(id, selectedRight);
  }

  function clickRight(id: string) {
    if (disabled || matched.has(id) || wrongPair) return;
    gameAudio.playSfx("select");
    setSelectedRight(id);
    if (selectedLeft) tryPair(selectedLeft, id);
  }

  return (
    <div className="sf-match-grid" dir="rtl">
      <div className="sf-match-col">
        {payload.pairs.map((p) => {
          const isMatched = matched.has(p.id);
          const isSelected = selectedLeft === p.id;
          const isWrong = wrongPair?.[0] === p.id;
          return (
            <button
              key={p.id}
              type="button"
              className={`sf-match-card sf-match-emoji${isMatched ? " matched" : ""}${isSelected ? " selected" : ""}${isWrong ? " wrong" : ""}`}
              disabled={disabled || isMatched}
              onClick={() => clickLeft(p.id)}
            >
              {p.left}
            </button>
          );
        })}
      </div>
      <div className="sf-match-col">
        {rightOrder.map((p) => {
          const isMatched = matched.has(p.id);
          const isSelected = selectedRight === p.id;
          const isWrong = wrongPair?.[1] === p.id;
          return (
            <button
              key={p.id}
              type="button"
              className={`sf-match-card sf-match-word${isMatched ? " matched" : ""}${isSelected ? " selected" : ""}${isWrong ? " wrong" : ""}`}
              disabled={disabled || isMatched}
              onClick={() => clickRight(p.id)}
            >
              {p.right}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WordBuilderGame({
  payload,
  disabled,
  onComplete,
}: {
  payload: Extract<InteractivePayload, { kind: "word_builder" }>;
  disabled: boolean;
  onComplete: (correct: boolean) => void;
}) {
  const [picked, setPicked] = useState<number[]>([]);
  const targetLen = [...payload.target].length;
  const builtWord = picked.map((idx) => payload.tiles[idx] ?? "").join("");

  function pickTile(idx: number) {
    if (disabled || picked.includes(idx) || picked.length >= targetLen) return;
    gameAudio.playSfx("type", picked.length);
    const next = [...picked, idx];
    setPicked(next);
    if (next.length === targetLen) {
      const result = next.map((i) => payload.tiles[i] ?? "").join("");
      window.setTimeout(() => onComplete(result === payload.target), 180);
    }
  }

  function removeLast() {
    if (disabled || picked.length === 0) return;
    gameAudio.playSfx("backspace");
    setPicked((prev) => prev.slice(0, -1));
  }

  return (
    <div className="sf-builder" dir="rtl">
      <div className="sf-builder-emoji" aria-hidden="true">
        {payload.emoji}
      </div>
      <div className="sf-slots" aria-live="polite">
        {Array.from({ length: targetLen }, (_, i) => {
          const tileIdx = picked[i];
          const ch = tileIdx !== undefined ? payload.tiles[tileIdx] : "";
          return (
            <span key={i} className={`sf-slot${ch ? " filled" : ""}`}>
              {ch || ""}
            </span>
          );
        })}
      </div>
      {builtWord && <div className="sf-built-preview">{builtWord}</div>}
      <div className="sf-tiles">
        {payload.tiles.map((ch, idx) => {
          const used = picked.includes(idx);
          return (
            <button
              key={`${ch}-${idx}`}
              type="button"
              className={`sf-tile${used ? " used" : ""}`}
              disabled={disabled || used}
              onClick={() => pickTile(idx)}
            >
              {ch}
            </button>
          );
        })}
      </div>
      <div className="sf-builder-actions">
        <button
          type="button"
          className="pill"
          disabled={disabled || picked.length === 0}
          onClick={removeLast}
        >
          ⌫ پاک کردن حرف آخر
        </button>
      </div>
    </div>
  );
}

function SentenceTrainGame({
  payload,
  disabled,
  onComplete,
}: {
  payload: Extract<InteractivePayload, { kind: "sentence_train" }>;
  disabled: boolean;
  onComplete: (correct: boolean) => void;
}) {
  const [picked, setPicked] = useState<number[]>([]);
  const targetLen = payload.targetWords.length;

  function pickWord(idx: number) {
    if (disabled || picked.includes(idx) || picked.length >= targetLen) return;
    gameAudio.playSfx("type", picked.length + 2);
    const next = [...picked, idx];
    setPicked(next);
    if (next.length === targetLen) {
      const sentence = next.map((i) => payload.shuffled[i] ?? "").join(" ");
      window.setTimeout(() => onComplete(sentence === payload.targetWords.join(" ")), 220);
    }
  }

  function removeLast() {
    if (disabled || picked.length === 0) return;
    gameAudio.playSfx("backspace");
    setPicked((prev) => prev.slice(0, -1));
  }

  return (
    <div className="sf-train" dir="rtl">
      <div className="sf-train-track">
        <span className="sf-engine" aria-hidden="true">
          🚂
        </span>
        {Array.from({ length: targetLen }, (_, i) => {
          const tileIdx = picked[i];
          const word = tileIdx !== undefined ? payload.shuffled[tileIdx] : "";
          return (
            <span key={i} className={`sf-wagon${word ? " filled" : ""}`}>
              {word || "؟"}
            </span>
          );
        })}
      </div>
      <div className="sf-word-pool">
        {payload.shuffled.map((word, idx) => {
          const used = picked.includes(idx);
          return (
            <button
              key={`${word}-${idx}`}
              type="button"
              className={`sf-word-chip${used ? " used" : ""}`}
              disabled={disabled || used}
              onClick={() => pickWord(idx)}
            >
              {word}
            </button>
          );
        })}
      </div>
      <div className="sf-builder-actions">
        <button
          type="button"
          className="pill"
          disabled={disabled || picked.length === 0}
          onClick={removeLast}
        >
          ⌫ برداشتن آخرین واگن
        </button>
      </div>
    </div>
  );
}

function CombBuilderGame({
  payload,
  disabled,
  onComplete,
}: {
  payload: Extract<InteractivePayload, { kind: "comb_builder" }>;
  disabled: boolean;
  onComplete: (correct: boolean) => void;
}) {
  const [picked, setPicked] = useState<number[]>([]);
  const targetLen = payload.targetParts.length;
  const builtParts = picked.map((idx) => payload.tiles[idx] ?? "");

  function pickTile(idx: number) {
    if (disabled || picked.includes(idx) || picked.length >= targetLen) return;
    gameAudio.playSfx("type", picked.length + 1);
    const next = [...picked, idx];
    setPicked(next);
    if (next.length === targetLen) {
      const result = next.map((i) => payload.tiles[i] ?? "").join("|");
      const target = payload.targetParts.join("|");
      window.setTimeout(() => onComplete(result === target), 200);
    }
  }

  function removeLast() {
    if (disabled || picked.length === 0) return;
    gameAudio.playSfx("backspace");
    setPicked((prev) => prev.slice(0, -1));
  }

  return (
    <div className="sf-builder" dir="rtl">
      <div className="sf-builder-emoji" aria-hidden="true">
        {payload.emoji}
      </div>
      <div className="sf-slots" aria-live="polite">
        {Array.from({ length: targetLen }, (_, i) => {
          const tileIdx = picked[i];
          const part = tileIdx !== undefined ? payload.tiles[tileIdx] : "";
          return (
            <span key={i} className={`sf-slot sf-slot-wide${part ? " filled" : ""}`}>
              {part || "؟"}
            </span>
          );
        })}
      </div>
      {builtParts.length > 0 && <div className="sf-built-preview">{builtParts.join(" + ")}</div>}
      <div className="sf-tiles">
        {payload.tiles.map((part, idx) => {
          const used = picked.includes(idx);
          return (
            <button
              key={`${part}-${idx}`}
              type="button"
              className={`sf-tile sf-tile-wide${used ? " used" : ""}`}
              disabled={disabled || used}
              onClick={() => pickTile(idx)}
            >
              {part}
            </button>
          );
        })}
      </div>
      <div className="sf-builder-actions">
        <button
          type="button"
          className="pill"
          disabled={disabled || picked.length === 0}
          onClick={removeLast}
        >
          ⌫ پاک کردن ترکیب آخر
        </button>
      </div>
    </div>
  );
}

export function InteractiveMiniGames({ payload, disabled, onComplete }: Props) {
  if (payload.kind === "match_pairs") {
    return <MatchPairsGame payload={payload} disabled={disabled} onComplete={onComplete} />;
  }
  if (payload.kind === "word_builder") {
    return <WordBuilderGame payload={payload} disabled={disabled} onComplete={onComplete} />;
  }
  if (payload.kind === "comb_builder") {
    return <CombBuilderGame payload={payload} disabled={disabled} onComplete={onComplete} />;
  }
  return <SentenceTrainGame payload={payload} disabled={disabled} onComplete={onComplete} />;
}
