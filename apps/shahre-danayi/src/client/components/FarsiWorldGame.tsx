// ── FARSI WORLD GAME — شهر دانایی ──────────────────────────

import { useEffect, useRef, useState } from "react";

import { gameAudio } from "../game/audio";
import { burstConfetti } from "../game/confetti";
import {
  EFFECTIVE_META,
  type EffectiveDifficulty,
  initialEffectiveDifficulty,
  starsForAnswer,
  stepAdaptiveDifficulty,
} from "../game/difficulty";
import { buildWorldQuestions, pickPraise, type Question } from "../game/farsi-questions";
import { fa } from "../game/format";
import { findMode, isMixedWorldKey, type WorldKey, WORLDS } from "../game/worlds";
import { useProgress } from "../state/progress";
import { Link } from "../state/router";
import { hubHref } from "../state/routes";
import { InteractiveMiniGames } from "./FarsiMiniGames";

type FarsiWorldGameProps = {
  worldKey: WorldKey;
  modeKey: string;
  onExit: () => void;
  onBackToMenu: () => void;
};

type EndResult = {
  emoji: string;
  title: string;
  message: string;
  earned: number;
};

export function FarsiWorldGame(props: FarsiWorldGameProps) {
  const [round, setRound] = useState(0);
  const handleRestart = () => {
    gameAudio.playSfx("mode");
    setRound((r) => r + 1);
  };
  return <FarsiWorldRound key={round} {...props} onRestart={handleRestart} />;
}

function FarsiWorldRound({
  worldKey,
  modeKey,
  onExit,
  onBackToMenu,
  onRestart,
}: FarsiWorldGameProps & { onRestart: () => void }) {
  const world = WORLDS[worldKey];
  const modeInfo = findMode(worldKey, modeKey);
  const { companion, difficulty, addStars, musicOn, toggleMusic } = useProgress();
  const isAdaptive = difficulty === "adaptive";

  const [effectiveDiff, setEffectiveDiff] = useState<EffectiveDifficulty>(() =>
    initialEffectiveDifficulty(difficulty),
  );
  const [adaptiveStreak, setAdaptiveStreak] = useState(0);
  const [questions] = useState<Question[]>(() =>
    buildWorldQuestions(modeKey, initialEffectiveDifficulty(difficulty)),
  );
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [earnedStars, setEarnedStars] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: "good" | "bad" } | null>(null);
  const [ended, setEnded] = useState<EndResult | null>(null);
  const endedRef = useRef(false);

  const question = questions[qi];

  useEffect(() => {
    document.body.classList.toggle("in-game", !ended);
    return () => {
      document.body.classList.remove("in-game");
    };
  }, [ended]);

  function finishGame(finalScore: number, finalStars: number) {
    if (endedRef.current) return;
    endedRef.current = true;
    const ratio = questions.length > 0 ? finalScore / questions.length : 0;
    const gradeLabel = world.grade === "1" ? "اول" : "سوم";
    const title =
      ratio >= 0.8
        ? `قهرمانِ فارسی ${gradeLabel}!`
        : ratio >= 0.5
          ? "آفرین، عالی پیش رفتی!"
          : "تلاش قشنگی بود!";
    const emoji = ratio >= 0.8 ? "🏆" : ratio >= 0.5 ? "🌟" : companion.icon;
    const message = `از ${fa(questions.length)} چالش، ${fa(finalScore)} تا را درست انجام دادی!`;
    setEnded({ emoji, title, message, earned: finalStars });
    gameAudio.playSfx(ratio >= 0.5 ? "win" : "nav");
    if (ratio >= 0.5) burstConfetti(companion.confetti);
  }

  function handleResult(correct: boolean, optionIdx: number | null) {
    if (answered || ended || !question) return;
    setAnswered(true);
    setSelectedIdx(optionIdx);

    if (isAdaptive) {
      const step = stepAdaptiveDifficulty(effectiveDiff, adaptiveStreak, correct);
      setEffectiveDiff(step.next);
      setAdaptiveStreak(step.nextStreak);
    }

    if (correct) {
      const gain = starsForAnswer(effectiveDiff, false);
      addStars(gain);
      setScore((s) => s + 1);
      setEarnedStars((e) => e + gain);
      setFeedback({ text: `${pickPraise()} (+${fa(gain)} ⭐)`, tone: "good" });
      gameAudio.playSfx("correct");
      burstConfetti(companion.confetti);
    } else {
      setFeedback({ text: `عیبی نداره! ${question.explain}`, tone: "bad" });
      gameAudio.playSfx("wrong");
    }
  }

  function handleNext() {
    gameAudio.playSfx("click");
    const nextQi = qi + 1;
    if (nextQi >= questions.length) {
      finishGame(score, earnedStars);
      return;
    }
    setAnswered(false);
    setSelectedIdx(null);
    setFeedback(null);
    setQi(nextQi);
    if (window.scrollY > 10) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (ended) {
    return (
      <section className="screen active" id="worldEndScreen">
        <div className="game-top">
          <Link className="back btn-link" href={hubHref(world.grade, "farsi")}>
            🏠 برگشت به شهر دانایی
          </Link>
        </div>
        <div className="game-card result-card">
          <div className="big-emoji">{ended.emoji}</div>
          <h2>{ended.title}</h2>
          <p>{ended.message}</p>
          <div className="statbar" style={{ justifyContent: "center", margin: "14px 0 22px" }}>
            <div className="stat">⭐ +{fa(ended.earned)} ستاره جدید</div>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button type="button" className="primary" onClick={onRestart}>
              🔁 یک دور دیگر
            </button>
            {!isMixedWorldKey(worldKey) && (
              <button type="button" className="secondary-hero" onClick={onBackToMenu}>
                🗺️ انتخاب بازی دیگر
              </button>
            )}
            <Link className="secondary-hero btn-link" href={hubHref(world.grade, "farsi")}>
              🏠 صفحه اصلی
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!question) return null;

  const progressPct = ((qi + (answered ? 1 : 0)) / Math.max(1, questions.length)) * 100;
  const diffMeta = EFFECTIVE_META[effectiveDiff];

  return (
    <section className="screen active" id="worldGameScreen">
      <div className="game-top">
        <button type="button" className="back" onClick={onExit}>
          ↩ {isMixedWorldKey(worldKey) ? "برگشت به شهر دانایی" : `منوی ${world.title}`}
        </button>
        <div className="statbar">
          <div className="stat">
            {diffMeta.icon} {diffMeta.label}
          </div>
          <div className="stat">⭐ {fa(earnedStars)}</div>
          <div className="stat">
            {fa(qi + 1)} / {fa(questions.length)}
          </div>
          <button
            type="button"
            className="pill"
            onClick={toggleMusic}
            aria-label={musicOn ? "خاموش کردن آهنگ" : "روشن کردن آهنگ"}
          >
            {musicOn ? "🎵" : "🔇"}
          </button>
        </div>
      </div>

      <div className="game-card">
        <div className="progress-line" style={{ marginBottom: 14 }}>
          <span style={{ width: `${progressPct}%` }} />
        </div>

        <div className="sf-game-head">
          <span className="game-label">
            {modeInfo?.icon ? `${modeInfo.icon} ${modeInfo.title}` : question.badge}
          </span>
        </div>

        <h2 className="question question-text sf-prompt" dir="rtl">
          {question.prompt}
        </h2>

        {(question.emoji || question.highlight || question.tableCells) && !question.interactive && (
          <div className="sf-stage" dir="rtl">
            {question.emoji && <div className="sf-emoji">{question.emoji}</div>}
            {question.tableCells && (
              <div className="sf-comb-table" role="list">
                {question.tableCells.map((cell, idx) => (
                  <span
                    key={`${cell}-${idx}`}
                    role="listitem"
                    className={`sf-comb-cell${cell === "❓" ? " missing" : ""}`}
                  >
                    {cell}
                  </span>
                ))}
              </div>
            )}
            {question.highlight && (
              <div
                className={`sf-highlight${question.mode === "g3f_reading" ? " sf-passage" : ""}`}
              >
                {question.highlight}
              </div>
            )}
            {question.subHighlight && (
              <div className="sf-sub-highlight">{question.subHighlight}</div>
            )}
          </div>
        )}

        {question.interactive ? (
          <InteractiveMiniGames
            key={`${qi}-${question.mode}`}
            payload={question.interactive}
            disabled={answered}
            onComplete={(correct) => handleResult(correct, null)}
          />
        ) : (
          <div
            className={`options sf-options${question.spotDiff ? " sf-options-spot" : ""}`}
            dir="rtl"
          >
            {question.options.map((opt, idx) => {
              const isSelected = selectedIdx === idx;
              const isCorrectOpt = opt === question.answer;
              let cls = `opt sf-opt${question.spotDiff ? " sf-opt-spot" : ""}`;
              if (answered) {
                if (isCorrectOpt) cls += " good";
                else if (isSelected) cls += " bad";
              }
              return (
                <button
                  key={`${opt}-${idx}`}
                  type="button"
                  className={cls}
                  disabled={answered}
                  onClick={() => handleResult(isCorrectOpt, idx)}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        )}

        {feedback && (
          <div className={`feedback ${feedback.tone}`} dir="rtl" role="status">
            {feedback.text}
          </div>
        )}

        {answered && (
          <div style={{ marginTop: 14, display: "flex", justifyContent: "center" }}>
            <button type="button" className="bigbtn" onClick={handleNext}>
              {qi + 1 >= questions.length ? "دیدن نتیجه 🏆" : "سوال بعدی ⬅️"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
