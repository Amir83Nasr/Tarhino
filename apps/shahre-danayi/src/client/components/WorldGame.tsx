// ── WORLD GAME ─────────────────────────────────────────────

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
import { fa } from "../game/format";
import {
  buildWorldQuestions,
  canTypeAnswer,
  getQuestionSignature,
  INTERACTIVE_MODES,
  isTextQuestion,
  makeWorldQuestion,
  pickPraise,
  type Question,
} from "../game/questions";
import { findMode, isMixedWorldKey, type WorldKey, WORLDS } from "../game/worlds";
import { useProgress } from "../state/progress";
import { Link } from "../state/router";
import { hubHref } from "../state/routes";
import { NumericKeypad } from "./NumericKeypad";
import { QuestionPrompt } from "./QuestionPrompt";
import { QuestionStage } from "./QuestionStage";

type WorldGameProps = {
  worldKey: WorldKey;
  modeKey: string;
  onExit: () => void;
  onBackToMenu: () => void;
};

type EndResult = {
  emoji: string;
  title: string;
  message: string;
  score: number;
};

type TablesStageProps = {
  table: number | null;
  onOpenTable: (table: number) => void;
  onBack: () => void;
};

function TablesStage({ table, onOpenTable, onBack }: TablesStageProps) {
  const [poppedRow, setPoppedRow] = useState<number | null>(null);
  const popTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (popTimer.current) clearTimeout(popTimer.current);
    },
    [],
  );

  function clickRow(index: number) {
    gameAudio.playSfx("row");
    setPoppedRow(index);
    if (popTimer.current) clearTimeout(popTimer.current);
    popTimer.current = setTimeout(() => setPoppedRow(null), 180);
  }

  if (table === null) {
    return (
      <div className="tables">
        {Array.from({ length: 9 }, (_, i) => i + 2).map((n) => (
          <button key={n} type="button" className="table-btn" onClick={() => onOpenTable(n)}>
            جدول {fa(n)} ✨
          </button>
        ))}
      </div>
    );
  }

  return (
    <>
      <div style={{ marginTop: 14 }}>
        {Array.from({ length: 10 }, (_, i) => {
          const factor = i + 1;
          return (
            <div
              key={factor}
              className={`table-row${poppedRow === i ? " pop" : ""}`}
              onClick={() => clickRow(i)}
            >
              <span>
                {fa(table)} × {fa(factor)}
              </span>
              <strong>{fa(table * factor)}</strong>
              <span>⭐</span>
            </div>
          );
        })}
      </div>
      <button type="button" className="bigbtn" onClick={onBack}>
        انتخاب جدول دیگر
      </button>
    </>
  );
}

export function WorldGame(props: WorldGameProps) {
  const [round, setRound] = useState(0);
  const handleRestart = () => {
    gameAudio.playSfx("mode");
    setRound((r) => r + 1);
  };
  return <WorldRound key={round} {...props} onRestart={handleRestart} />;
}

type WorldRoundProps = WorldGameProps & { onRestart: () => void };

function WorldRound({ worldKey, modeKey, onExit, onBackToMenu, onRestart }: WorldRoundProps) {
  const world = WORLDS[worldKey];
  const {
    companion,
    bestSpeed,
    difficulty,
    typingMode,
    addStars,
    recordBestSpeed,
    musicOn,
    toggleMusic,
  } = useProgress();
  const isTables = modeKey === "mul_tables";
  const isSpeed = modeKey === "mul_speed";
  const isAdaptive = difficulty === "adaptive";
  const modeInfo = findMode(worldKey, modeKey);

  const [effectiveDiff, setEffectiveDiff] = useState<EffectiveDifficulty>(() =>
    initialEffectiveDifficulty(difficulty),
  );
  const [adaptiveStreak, setAdaptiveStreak] = useState(0);
  const [levelBanner, setLevelBanner] = useState<{ text: string; tone: "up" | "down" } | null>(
    null,
  );
  const [questions, setQuestions] = useState<Question[]>(() =>
    isTables ? [] : buildWorldQuestions(modeKey, initialEffectiveDifficulty(difficulty)),
  );
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [earnedStars, setEarnedStars] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: "good" | "bad" } | null>(null);
  const [seconds, setSeconds] = useState(60);
  const [speedCount, setSpeedCount] = useState(0);
  const [speedStreak, setSpeedStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [speedPop, setSpeedPop] = useState<{ text: string; key: number }>({ text: "", key: 0 });
  const [lastCorrect, setLastCorrect] = useState(false);
  const [comboStreak, setComboStreak] = useState(0);
  const [roundHistory, setRoundHistory] = useState<("good" | "bad")[]>([]);
  const [ended, setEnded] = useState<EndResult | null>(null);

  useEffect(() => {
    gameAudio.setMusicTrack(isSpeed && !ended ? "speed" : "main");
    return () => {
      gameAudio.setMusicTrack("main");
    };
  }, [isSpeed, ended]);
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const endedRef = useRef(false);

  const question = questions[qi];

  useEffect(() => {
    document.body.classList.toggle("in-game", !ended);
    return () => document.body.classList.remove("in-game");
  }, [ended]);

  useEffect(() => {
    if (!isSpeed || ended) return;
    const id = window.setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [isSpeed, ended]);

  useEffect(() => {
    if (!isSpeed || ended) return;
    if (seconds > 0 && seconds <= 10) gameAudio.playSfx("tick");
    if (seconds <= 0) finishGame();
  }, [seconds, isSpeed, ended]);

  useEffect(() => {
    if (!isSpeed || !answered || ended) return;
    const delay = lastCorrect ? 360 : 700;
    const timeout = window.setTimeout(() => advanceQuestion(), delay);
    return () => window.clearTimeout(timeout);
  }, [isSpeed, answered, ended, lastCorrect]);

  function resetQuestionState() {
    setAnswered(false);
    setSelectedIdx(null);
    setFeedback(null);
    setLastCorrect(false);
  }

  function finishGame() {
    if (endedRef.current) return;
    endedRef.current = true;
    const got = score;
    const isNewRecord = isSpeed && got > bestSpeed;
    if (isNewRecord) recordBestSpeed(got);

    const ratio = questions.length > 0 ? got / questions.length : 0;
    const title = isSpeed
      ? isNewRecord
        ? "رکورد جدید رعدوبرق! 🏆⚡"
        : "رعدوبرق واقعی!"
      : ratio >= 0.8
        ? "قهرمانِ قهرمان‌ها!"
        : ratio >= 0.5
          ? "آفرین، رو به پیشرفتی!"
          : "تلاش قشنگی بود!";
    const emoji = isNewRecord ? "⚡" : ratio >= 0.8 ? "🏆" : ratio >= 0.4 ? "🌟" : "🦊";
    const message = isSpeed
      ? `قهرمان، در ۶۰ ثانیه ${fa(speedCount)} جواب درست دادی! بیشترین زنجیره رعدوبرق تو: ${fa(bestStreak)} 🔥`
      : `قهرمان، از ${fa(questions.length)} چالش، ${fa(got)} تا را درست انجام دادی!`;

    setEnded({ emoji, title, message, score: earnedStars });
    gameAudio.playSfx(ratio >= 0.5 || (isSpeed && got >= 1) ? "win" : "nav");
    if (ratio >= 0.5 || isNewRecord) burstConfetti(companion.confetti);
  }

  function advanceQuestion() {
    const nextQi = qi + 1;
    if (nextQi >= questions.length) {
      finishGame();
      return;
    }
    resetQuestionState();
    setQi(nextQi);
  }

  function nextWorldQuestion() {
    gameAudio.playSfx("click");
    advanceQuestion();
    if (window.scrollY > 10) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleResult(correct: boolean, correctVal: number | string, optionIdx: number | null) {
    if (answered || ended || !question) return;
    setAnswered(true);
    setSelectedIdx(optionIdx);
    const useTyping = Boolean(!isSpeed && question && typingMode && canTypeAnswer(question));
    setLastCorrect(correct);
    setRoundHistory((prev) => [...prev, correct ? "good" : "bad"]);

    if (correct) {
      const nextScore = score + 1;
      const nextCombo = comboStreak + 1;
      const starBonus = starsForAnswer(effectiveDiff, useTyping);
      setScore(nextScore);
      setEarnedStars((prev) => prev + starBonus);
      setComboStreak(nextCombo);
      addStars(starBonus);
      const bonusTag = starBonus > 1 ? ` (+${fa(starBonus)} ⭐)` : "";
      if (isSpeed) {
        const nextStreak = speedStreak + 1;
        setSpeedCount((count) => count + 1);
        setSpeedStreak(nextStreak);
        setBestStreak((previous) => Math.max(previous, nextStreak));
        setSpeedPop((previous) => ({
          text:
            nextStreak >= 3
              ? `+${fa(starBonus)} ⚡ رعدوبرق (×${fa(nextStreak)})`
              : `+${fa(starBonus)} ⭐`,
          key: previous.key + 1,
        }));
        setFeedback({
          text: nextStreak >= 3 ? `عالیه! زنجیره ${fa(nextStreak)}تایی! ⚡` : pickPraise(),
          tone: "good",
        });
        gameAudio.playSfx(nextStreak >= 3 ? "match" : "correct");
        if (nextStreak % 3 === 0) burstConfetti(companion.confetti);
      } else {
        setFeedback({
          text:
            nextCombo >= 3
              ? `فوق‌العاده! زنجیره ${fa(nextCombo)}تایی! 🔥${bonusTag}`
              : `${pickPraise()}${bonusTag}`,
          tone: "good",
        });
        gameAudio.playSfx(nextCombo >= 3 ? "match" : "correct");
        if (nextCombo % 3 === 0 || nextScore % 3 === 0) burstConfetti(companion.confetti);
      }
    } else {
      setComboStreak(0);
      const shownAnswer =
        question.mode === "frac_read"
          ? `${fa(question.num)} از ${fa(question.den)}`
          : question.mode === "frac_add"
            ? `${fa(question.n1 + question.n2)} از ${fa(question.den)}`
            : question.mode === "frac_sub"
              ? `${fa(question.n1 - question.n2)} از ${fa(question.den)}`
              : question.mode === "geo_perimeter"
                ? `${fa(question.ans)} ${question.unit}`
                : question.mode === "geo_area" || question.mode === "g1_measure_len"
                  ? `${fa(question.ans)} واحد`
                  : question.mode === "geo_length" || question.mode === "mass_convert"
                    ? `${fa(question.ans)} ${question.toUnit}`
                    : question.mode === "money_shop"
                      ? `${fa(question.ans)} تومان`
                      : question.mode === "geo_symmetry"
                        ? `${fa(question.ans)} خط تقارن`
                        : question.mode === "clock_elapsed"
                          ? `${fa(question.ans)} دقیقه`
                          : typeof correctVal === "number"
                            ? fa(correctVal)
                            : String(correctVal);
      setFeedback({ text: `نزدیک بود! جواب درست ${shownAnswer} است 💜`, tone: "bad" });
      gameAudio.playSfx("wrong");
      if (isSpeed) {
        setSpeedStreak(0);
        setSpeedPop((previous) => ({
          text: `جواب درست: ${fa(question.ans)}`,
          key: previous.key + 1,
        }));
      }
    }

    if (isAdaptive && !isTables && qi + 1 < questions.length) {
      const stepped = stepAdaptiveDifficulty(effectiveDiff, adaptiveStreak, correct);
      setAdaptiveStreak(stepped.nextStreak);
      if (stepped.changed) {
        setEffectiveDiff(stepped.next);
        const nextMeta = EFFECTIVE_META[stepped.next];
        setLevelBanner({
          text:
            stepped.changed === "up"
              ? `⬆️ آفرین! سطح بالا رفت: ${nextMeta.icon} ${nextMeta.label}${stepped.next === "hard" ? " (۶ گزینه • ۲⭐)" : ""}`
              : `⬇️ دوباره تمرین می‌کنیم: ${nextMeta.icon} ${nextMeta.label}`,
          tone: stepped.changed,
        });
        setQuestions((prev) => {
          const copy = [...prev];
          const upcoming = copy[qi + 1];
          if (upcoming) {
            const regenMode =
              worldKey === "mixed" || worldKey === "g1_mixed" ? upcoming.mode : modeKey;
            const currentSig = getQuestionSignature(question);
            let nextQ = makeWorldQuestion(regenMode, -1, stepped.next);
            for (let attempt = 0; attempt < 20; attempt++) {
              if (getQuestionSignature(nextQ) !== currentSig) break;
              nextQ = makeWorldQuestion(regenMode, -1, stepped.next);
            }
            copy[qi + 1] = nextQ;
          }
          return copy;
        });
      } else {
        setLevelBanner(null);
      }
    }
  }

  function handleOptionClick(optionIdx: number) {
    if (answered || ended || !question) return;
    const chosen = question.options[optionIdx];
    if (!chosen) return;
    handleResult(chosen.val === question.ans, question.ans, optionIdx);
  }

  function handlePaintSubmit(selectedCount: number) {
    if (answered || ended || !question || question.mode !== "frac_paint") return;
    handleResult(selectedCount === question.num, `${fa(question.num)} تکه`, null);
  }

  function handleEmptyPaint() {
    if (answered || ended) return;
    gameAudio.playSfx("wrong");
    setFeedback({ text: "اول چند تکه را با لمس کردن رنگ کن!", tone: "bad" });
  }

  function handleInteractiveComplete(correct: boolean, correctLabel?: string | number) {
    if (answered || ended || !question) return;
    handleResult(correct, correctLabel ?? question.ans, null);
  }

  function handleValidationMessage(text: string) {
    if (answered || ended) return;
    setFeedback({ text, tone: "bad" });
  }

  function handleKeypadSubmit(value: number) {
    if (answered || ended || !question) return;
    handleResult(value === Number(question.ans), question.ans, null);
  }

  const useTypingHere = Boolean(
    !isTables && !isSpeed && question && typingMode && canTypeAnswer(question),
  );
  const diffMeta = EFFECTIVE_META[effectiveDiff];

  function openTable(table: number) {
    setSelectedTable(table);
    gameAudio.playSfx("table");
  }

  function backToTables() {
    gameAudio.playSfx("nav");
    setSelectedTable(null);
  }

  const modeTitle = modeInfo ? modeInfo.title : world.title;
  const modeLabel = isTables
    ? "📚 شهر جدول ضرب"
    : modeInfo
      ? `${modeInfo.icon} ${modeInfo.title}`
      : `${world.icon} ${world.title}`;
  const questionLabel = isTables
    ? "آموزش جدول ضرب"
    : isSpeed
      ? "با سرعت رعدوبرق جواب بده!"
      : `${modeTitle} • سوال ${fa(qi + 1)} از ${fa(questions.length)}`;
  const counterText = isSpeed
    ? `⚡ ${fa(speedCount)} پاسخ`
    : `🎯 ${fa(qi + 1)} از ${fa(questions.length)}`;
  const questionText = isTables
    ? selectedTable === null
      ? "کدوم جدول رو تمرین کنیم؟"
      : `جدول ضرب ${fa(selectedTable)} 🌟`
    : null;
  const subtext = isTables
    ? selectedTable === null
      ? "روی هر جدول بزن تا ردیف‌هایش را تمرین کنی."
      : "روی هر ردیف بزن تا مرور کنی!"
    : (question?.subtext ?? "");
  const feedbackColor = feedback ? (feedback.tone === "good" ? "#20a775" : "#d95c91") : undefined;
  const showNext = answered && !isSpeed && !isTables;

  if (ended) {
    return (
      <section className="screen active" id="worldEndScreen">
        <div className="game-card end-card">
          <div className="end-emoji" id="wEndEmoji">
            {ended.emoji}
          </div>
          <div className="end-title" id="wEndTitle">
            {ended.title}
          </div>
          <p id="wEndMessage">{ended.message}</p>
          <div className="end-stars-box">
            ⭐ <span id="wEndScore">{fa(ended.score)}</span> ستاره گرفتی
          </div>
          <div className="end-actions">
            <button type="button" className="primary" onClick={onRestart}>
              دوباره بازی کن 🔁
            </button>
            {!isMixedWorldKey(worldKey) && (
              <button type="button" className="bigbtn" id="wBackMenuBtn" onClick={onBackToMenu}>
                بخش‌های این سرزمین
              </button>
            )}
            <Link className="bigbtn btn-link" href={hubHref(world.grade)}>
              🏙️ شهر دانایی
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="screen active" id="worldGameScreen">
      <div className="game-top">
        <div className="game-top-start">
          <button type="button" className="back" onClick={onExit}>
            🏠 خروج
          </button>
          <div className="game-audio-mini">
            <button
              type="button"
              className={`mini-pill${musicOn ? "" : " is-off"}`}
              onClick={toggleMusic}
              id="gameMusicBtn"
              aria-pressed={musicOn}
              aria-label={musicOn ? "خاموش کردن آهنگ" : "روشن کردن آهنگ"}
            >
              {musicOn ? "🎵 آهنگ روشن" : "🎵 آهنگ خاموش"}
            </button>
          </div>
        </div>
        <div className="statbar">
          <div className="stat" id="wModeLabel">
            {modeLabel}
          </div>
          {!isTables && (
            <div className={`stat diff-stat${effectiveDiff === "hard" ? " is-hard" : ""}`}>
              {useTypingHere
                ? "⌨️ تایپ • ۳⭐"
                : `${diffMeta.icon} ${diffMeta.label}${diffMeta.stars > 1 ? " • ۲⭐" : ""}`}
            </div>
          )}
          <div className="stat" id="wScoreWrap" style={{ display: isTables ? "none" : undefined }}>
            ⭐ <span id="wScore">{fa(earnedStars)}</span>
          </div>
          <div className="stat" id="wCounter" style={{ display: isTables ? "none" : undefined }}>
            {counterText}
          </div>
          <div className="stat" id="wBestStat" style={{ display: isSpeed ? undefined : "none" }}>
            🏅 رکورد: <span id="wBestSpeed">{fa(bestSpeed)}</span>
          </div>
          <div
            className={`stat${isSpeed && seconds <= 10 ? " timer-urgent" : ""}`}
            id="wTimer"
            style={{ display: isSpeed ? undefined : "none" }}
          >
            {"⏱ " + fa(seconds)}
          </div>
        </div>
      </div>

      <div
        className={`game-card${isSpeed && speedStreak >= 3 ? " lightning-hot" : ""}`}
        id="wGameCard"
      >
        {isSpeed && (
          <div className="speed-hud" id="wSpeedHud">
            <div className="speed-meta">
              <span className={`streak-pill${speedStreak >= 3 ? " hot" : ""}`} id="wStreakPill">
                {speedStreak >= 3
                  ? `🔥 زنجیره رعدوبرق: ${fa(speedStreak)}`
                  : `⚡ زنجیره: ${fa(speedStreak)}`}
              </span>
              <span
                key={speedPop.key}
                className={`speed-pop${speedPop.text ? " pop" : ""}`}
                id="wSpeedPop"
              >
                {speedPop.text}
              </span>
            </div>
            <div className="speed-bar">
              <span
                id="wSpeedBarFill"
                className={seconds <= 10 ? "urgent" : ""}
                style={{ width: `${Math.max(0, (seconds / 60) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {!isSpeed && !isTables && questions.length > 0 && (
          <div className="round-dots-bar" aria-label="پیشرفت مرحله">
            <div className="round-dots">
              {questions.map((_, idx) => {
                const state = roundHistory[idx];
                const isCurrent = idx === qi && !answered;
                return (
                  <span
                    key={idx}
                    className={`round-dot${state ? ` ${state}` : ""}${isCurrent ? " current" : ""}`}
                  />
                );
              })}
            </div>
            {comboStreak >= 3 && (
              <span className="combo-badge">🔥 زنجیره {fa(comboStreak)}تایی!</span>
            )}
          </div>
        )}

        {levelBanner && (
          <div className={`level-banner ${levelBanner.tone}`}>{levelBanner.text}</div>
        )}

        <span className="game-label" id="wQuestionLabel">
          {questionLabel}
        </span>
        <div
          className={`question${isTables || (question && isTextQuestion(question)) ? " question-text" : ""}${question?.mode === "div_family" ? " question-double" : ""}`}
          id="wQuestion"
        >
          {isTables ? (
            questionText
          ) : question ? (
            <QuestionPrompt question={question} answered={answered} />
          ) : null}
        </div>
        <div className="subtext" id="wSubtext">
          {subtext}
        </div>
        <div id="wStage">
          {isTables ? (
            <TablesStage table={selectedTable} onOpenTable={openTable} onBack={backToTables} />
          ) : question ? (
            <QuestionStage
              key={qi}
              question={question}
              answered={answered}
              onSubmitPaint={handlePaintSubmit}
              onEmptyPaint={handleEmptyPaint}
              onInteractiveComplete={handleInteractiveComplete}
              onValidationMessage={handleValidationMessage}
            />
          ) : null}
        </div>
        {useTypingHere ? (
          <NumericKeypad
            key={qi}
            answered={answered}
            onSubmit={handleKeypadSubmit}
            onEmpty={() => handleValidationMessage("اول جواب را روی صفحه‌کلید وارد کن!")}
          />
        ) : (
          <div
            id="wAnswers"
            className={`answers${!isTables && question && question.options.length === 6 ? " six" : ""}`}
            style={
              !isTables &&
              question &&
              !INTERACTIVE_MODES.has(question.mode) &&
              question.options.length !== 6
                ? {
                    gridTemplateColumns:
                      question.options.length === 3 ? "repeat(3, 1fr)" : "repeat(2, 1fr)",
                  }
                : undefined
            }
          >
            {!isTables &&
              question &&
              !INTERACTIVE_MODES.has(question.mode) &&
              question.options.map((option, idx) => {
                const correct = option.val === question.ans;
                const classes = ["answer"];
                if (answered) {
                  if (correct) classes.push("correct");
                  if (selectedIdx === idx && !correct) classes.push("wrong");
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    className={classes.join(" ")}
                    data-val={String(option.val)}
                    onClick={() => handleOptionClick(idx)}
                  >
                    {option.label}
                  </button>
                );
              })}
          </div>
        )}
        <div className={`game-action-area${showNext ? " is-answered" : ""}`} id="wActionArea">
          <div className="feedback" id="wFeedback" style={{ color: feedbackColor }}>
            {feedback?.text ?? ""}
          </div>
          <button
            type="button"
            className="bigbtn"
            id="wNextBtn"
            onClick={nextWorldQuestion}
            style={{ display: showNext ? "inline-flex" : "none" }}
          >
            سوال بعدی ✨
          </button>
        </div>
      </div>
    </section>
  );
}
