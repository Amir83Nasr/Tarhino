// ── QUESTION PROMPT ───────────────────────────────────────

import type { ReactNode } from "react";

import { fa } from "../game/format";
import { fracStack, type Question } from "../game/questions";

function MysterySlot({ solved, value }: { solved: boolean; value: ReactNode }) {
  return <span className={`mystery-slot${solved ? " solved" : ""}`}>{solved ? value : "؟"}</span>;
}

export function QuestionPrompt({ question, answered }: { question: Question; answered: boolean }) {
  switch (question.mode) {
    case "mul_visual":
    case "mul_challenge":
    case "mul_speed":
    case "mul":
      return (
        <span dir="ltr">
          {fa(question.a)} <span className="op">×</span> {fa(question.b)}{" "}
          <span className="op">=</span> ؟
        </span>
      );

    case "mul_fill":
      return (
        <span dir="ltr">
          {question.hideSecond ? (
            <>
              {fa(question.a)} <span className="op">×</span>{" "}
              <MysterySlot solved={answered} value={fa(question.ans)} />{" "}
              <span className="op">=</span> {fa(question.prod)}
            </>
          ) : (
            <>
              <MysterySlot solved={answered} value={fa(question.ans)} />{" "}
              <span className="op">×</span> {fa(question.b)} <span className="op">=</span>{" "}
              {fa(question.prod)}
            </>
          )}
        </span>
      );

    case "div_visual":
      return (
        <span dir="ltr">
          {fa(question.dividend)} <span className="op">÷</span> {fa(question.divisor)}{" "}
          <span className="op">=</span> ؟
        </span>
      );

    case "div_family":
      return (
        <>
          <div
            style={{
              fontSize: "clamp(22px,4vw,30px)",
              color: "var(--theme-accent)",
              width: "100%",
            }}
            dir="ltr"
          >
            {fa(question.a)} × {fa(question.b)} = {fa(question.prod)}
          </div>
          <div dir="ltr">
            {fa(question.prod)} <span className="op">÷</span> {fa(question.shown)}{" "}
            <span className="op">=</span> ؟
          </div>
        </>
      );

    case "div_quiz":
      return (
        <span dir="ltr">
          {fa(question.prod)} <span className="op">÷</span> {fa(question.a)}{" "}
          <span className="op">=</span> ؟
        </span>
      );

    case "frac_read":
      return "چه کسری از شکل رنگ شده است؟";

    case "frac_paint":
      return <span>کسر {fracStack(question.num, question.den)} را رنگ کن</span>;

    case "frac_compare":
      return (
        <span dir="ltr">
          {fracStack(question.n1, question.d1)}{" "}
          <MysterySlot solved={answered} value={question.ans} />{" "}
          {fracStack(question.n2, question.d2)}
        </span>
      );

    case "clock_read":
      return "ساعت چند است؟";

    case "clock_24":
      return `ساعت ۲۴ ساعته: ${fa(question.h)}${question.min ? " و نیم" : ""} ${question.periodText}`;

    case "clock_elapsed":
      return "چند دقیقه زمان گذشته است؟";

    case "num_pattern":
      return (
        <span dir="ltr">
          {fa(question.seq[0] ?? "")} ، {fa(question.seq[1] ?? "")} ، {fa(question.seq[2] ?? "")} ،{" "}
          <MysterySlot solved={answered} value={fa(question.ans)} />
        </span>
      );

    case "num_compare":
      return (
        <span dir="ltr">
          {fa(question.a)} <MysterySlot solved={answered} value={question.ans} /> {fa(question.b)}
        </span>
      );

    case "num_place":
      if (question.placeParts) return "این عدد کدام است؟";
      return (
        <>
          در عدد <span dir="ltr">{fa(question.full)}</span> رقم <b>{question.targetName}</b> چند
          است؟
        </>
      );

    case "g1_count":
      return `چند تا ${question.theme.name} اینجاست؟`;

    case "g1_compare":
      return (
        <span dir="ltr">
          {fa(question.a)} <MysterySlot solved={answered} value={question.ans} /> {fa(question.b)}
        </span>
      );

    case "g1_pattern":
      return (
        <span dir="ltr">
          {fa(question.seq[0] ?? "")} ، {fa(question.seq[1] ?? "")} ، {fa(question.seq[2] ?? "")} ،{" "}
          <MysterySlot solved={answered} value={fa(question.ans)} />
        </span>
      );

    case "g1_add_visual":
    case "g1_add_quiz":
      return (
        <span dir="ltr">
          {fa(question.a)} <span className="op">+</span> {fa(question.b)}{" "}
          <span className="op">=</span> ؟
        </span>
      );

    case "g1_add_fill":
      return (
        <span dir="ltr">
          {question.hideSecond ? (
            <>
              {fa(question.a)} <span className="op">+</span>{" "}
              <MysterySlot solved={answered} value={fa(question.ans)} />{" "}
              <span className="op">=</span> {fa(question.sum)}
            </>
          ) : (
            <>
              <MysterySlot solved={answered} value={fa(question.ans)} />{" "}
              <span className="op">+</span> {fa(question.b)} <span className="op">=</span>{" "}
              {fa(question.sum)}
            </>
          )}
        </span>
      );

    case "g1_sub_visual":
    case "g1_sub_quiz":
      return (
        <span dir="ltr">
          {fa(question.a)} <span className="op">−</span> {fa(question.b)}{" "}
          <span className="op">=</span> ؟
        </span>
      );

    case "g1_sub_fill":
      return (
        <span dir="ltr">
          {question.hideSecond ? (
            <>
              {fa(question.a)} <span className="op">−</span>{" "}
              <MysterySlot solved={answered} value={fa(question.ans)} />{" "}
              <span className="op">=</span> {fa(question.diff)}
            </>
          ) : (
            <>
              <MysterySlot solved={answered} value={fa(question.ans)} />{" "}
              <span className="op">−</span> {fa(question.b)} <span className="op">=</span>{" "}
              {fa(question.diff)}
            </>
          )}
        </span>
      );

    case "g1_tens_read":
      return "این بسته‌ها روی هم چه عددی هستند؟";

    case "g1_tens_place":
      return (
        <>
          در عدد <span dir="ltr">{fa(question.full)}</span> رقم <b>{question.targetName}</b> چند
          است؟
        </>
      );

    case "g1_shapes":
      return "اسم این شکل چیست؟";

    case "g1_clock_full":
      return "ساعت چند است؟";
  }
}
