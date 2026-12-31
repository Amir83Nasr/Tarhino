// ── QUESTION PROMPT ───────────────────────────────────────

import type { ReactNode } from "react";

import { fa, timeFa } from "../game/format";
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

    case "div_fill":
      return (
        <span dir="ltr">
          {question.hideDivisor ? (
            <>
              {fa(question.prod)} <span className="op">÷</span>{" "}
              <MysterySlot solved={answered} value={fa(question.ans)} />{" "}
              <span className="op">=</span> {fa(question.b)}
            </>
          ) : (
            <>
              <MysterySlot solved={answered} value={fa(question.ans)} />{" "}
              <span className="op">÷</span> {fa(question.a)} <span className="op">=</span>{" "}
              {fa(question.b)}
            </>
          )}
        </span>
      );

    case "div_remainder":
      return (
        <>
          باقی‌مانده‌ی{" "}
          <span dir="ltr">
            {fa(question.dividend)} ÷ {fa(question.divisor)}
          </span>{" "}
          چند است؟
        </>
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

    case "frac_add":
      return (
        <span dir="ltr">
          {fracStack(question.n1, question.den)} <span className="op">+</span>{" "}
          {fracStack(question.n2, question.den)} <span className="op">=</span> ؟
        </span>
      );

    case "frac_equiv":
      return (
        <span dir="ltr">
          {fracStack(question.n1, question.d1)} <span className="op">=</span>{" "}
          <span className="frac-stack" dir="ltr">
            <span className="frac-num">
              {question.hideNumerator ? (
                <MysterySlot solved={answered} value={fa(question.n2)} />
              ) : (
                fa(question.n2)
              )}
            </span>
            <span className="frac-den">
              {question.hideNumerator ? (
                fa(question.d2)
              ) : (
                <MysterySlot solved={answered} value={fa(question.d2)} />
              )}
            </span>
          </span>
        </span>
      );

    case "clock_read":
      return "ساعت چند است؟";

    case "clock_24":
      return `ساعت ۲۴ ساعته: ${fa(question.h)}${question.min ? " و نیم" : ""} ${question.periodText}`;

    case "clock_elapsed":
      return "چند دقیقه زمان گذشته است؟";

    case "clock_add":
      return `${fa(question.diff)} دقیقه بعد، ساعت چند است؟`;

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

    case "num_round":
      return (
        <>
          تقریب عدد <span dir="ltr">{fa(question.value)}</span> به نزدیک‌ترین{" "}
          <b>{question.unit === 10 ? "دهگان" : "صدگان"}</b> کدام است؟
        </>
      );

    case "num_add_sub":
      return (
        <span dir="ltr">
          {fa(question.a)} <span className="op">{question.op}</span> {fa(question.b)}{" "}
          <span className="op">=</span> ؟
        </span>
      );

    case "geo_perimeter":
      return `محیط این ${question.shape === "square" ? "مربع" : question.shape === "rectangle" ? "مستطیل" : "مثلث"} چند سانتی‌متر است؟`;

    case "geo_area":
      return (
        <>
          مساحت این مستطیل (
          <span dir="ltr">
            {fa(question.rows)} × {fa(question.cols)}
          </span>
          ) چند واحد است؟
        </>
      );

    case "geo_length":
      return (
        <>
          {fa(question.value)} {question.fromUnit} چند {question.toUnit} است؟
        </>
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

    case "g1_clock_half":
      return "ساعت چند و نیم است؟";

    case "g1_before_after":
      return question.kind === "before" ? (
        <>
          قبل از عدد <span dir="ltr">{fa(question.base)}</span> چه عددی است؟
        </>
      ) : (
        <>
          بعد از عدد <span dir="ltr">{fa(question.base)}</span> چه عددی است؟
        </>
      );

    case "g1_add_three":
      return (
        <span dir="ltr">
          {fa(question.a)} <span className="op">+</span> {fa(question.b)}{" "}
          <span className="op">+</span> {fa(question.c)} <span className="op">=</span> ؟
        </span>
      );

    case "g1_sub_ten":
      return question.askMissing ? (
        <span dir="ltr">
          {fa(question.a)} <span className="op">+</span>{" "}
          <MysterySlot solved={answered} value={fa(question.ans)} /> <span className="op">=</span>{" "}
          {fa(10)}
        </span>
      ) : (
        <span dir="ltr">
          {fa(10)} <span className="op">−</span> {fa(question.a)} <span className="op">=</span> ؟
        </span>
      );

    case "g1_tens_compare":
      return (
        <span dir="ltr">
          {fa(question.a)} <MysterySlot solved={answered} value={question.ans} /> {fa(question.b)}
        </span>
      );

    case "g1_shapes_sides":
      return (
        <>
          {question.shapeName} چند تا <b>{question.target}</b> دارد؟
        </>
      );

    case "g1_between":
      return (
        <span dir="ltr">
          {fa(question.low)} ، <MysterySlot solved={answered} value={fa(question.ans)} /> ،{" "}
          {fa(question.high)}
        </span>
      );

    case "g1_order_pick":
      return question.kind === "max"
        ? "کدام عدد از همه بزرگ‌تر است؟"
        : "کدام عدد از همه کوچک‌تر است؟";

    case "g1_doubles":
      return (
        <span dir="ltr">
          {fa(question.n)} <span className="op">+</span> {fa(question.n)}{" "}
          <span className="op">=</span> ؟
        </span>
      );

    case "mul_ten_hundred":
      return (
        <span dir="ltr">
          {fa(question.a)} <span className="op">×</span> {fa(question.factor)}{" "}
          <span className="op">=</span> ؟
        </span>
      );

    case "frac_sub":
      return (
        <span dir="ltr">
          {fracStack(question.n1, question.den)} <span className="op">−</span>{" "}
          {fracStack(question.n2, question.den)} <span className="op">=</span> ؟
        </span>
      );

    case "clock_cal":
      return question.promptText;

    case "geo_angle":
      return "این زاویه چه نوع زاویه‌ای است؟";

    case "geo_symmetry":
      return (
        <>
          <b>{question.shapeName}</b> چند خط تقارن دارد؟
        </>
      );

    case "money_shop":
      return question.kind === "sum"
        ? "جمع قیمت این دو خرید چقدر است؟"
        : `بقیه‌ی پول از ${fa(question.paid ?? 0)} تومان چقدر است؟`;

    case "mass_convert":
      return (
        <>
          {fa(question.value)} {question.fromUnit} چند {question.toUnit} است؟
        </>
      );

    case "chart_read":
      return question.promptText;

    case "g1_odd_even":
      return (
        <>
          عدد <span dir="ltr">{fa(question.count)}</span> زوج است یا فرد؟
        </>
      );

    case "g1_numline_add":
      return (
        <span dir="ltr">
          {fa(question.start)} <span className="op">+</span> {fa(question.jump)}{" "}
          <span className="op">=</span> ؟
        </span>
      );

    case "g1_numline_sub":
      return (
        <span dir="ltr">
          {fa(question.start)} <span className="op">−</span> {fa(question.jump)}{" "}
          <span className="op">=</span> ؟
        </span>
      );

    case "g1_tens_add_sub":
      return (
        <span dir="ltr">
          {fa(question.aTens * 10)} <span className="op">{question.op}</span>{" "}
          {fa(question.bTens * 10)} <span className="op">=</span> ؟
        </span>
      );

    case "g1_shape_pattern":
      return "شکل بعدی این الگو کدام است؟";

    case "g1_story":
      return question.storyText;

    case "g1_tally":
      return "این چوب‌خط‌ها چند تا را نشان می‌دهند؟";

    case "g1_graph":
      return question.promptText;

    case "g1_measure_len":
      return `طول این ${question.itemName} چند واحد است؟`;

    case "g3_match_pairs":
      return "جفت‌های ضرب و جوابشان را پیدا کن!";

    case "g3_balance_scale":
      return (
        <>
          ترازو را برابر با <span dir="ltr">{question.expr}</span> کن!
        </>
      );

    case "g3_clock_builder":
      return (
        <>
          ساعت را روی <span dir="ltr">{timeFa(question.targetH, question.targetM)}</span> تنظیم کن!
        </>
      );

    case "g3_area_builder":
      return `یک شکل با مساحت ${fa(question.targetArea)} واحد بساز!`;

    case "g1_match_pairs":
      return "کارت‌های هم‌مقدار را با هم جفت کن!";

    case "g1_ten_builder":
      return `تعداد شکل‌ها را به ${fa(question.target)} برسان!`;

    case "g1_order_sort":
      return question.direction === "asc"
        ? "واگن‌ها را از کوچک به بزرگ بچین!"
        : "واگن‌ها را از بزرگ به کوچک بچین!";

    case "g1_balance_g1":
      return `کفه‌ی راست را با ${fa(question.target)} برابر کن!`;

    default: {
      const _exhaustive: never = question;
      return _exhaustive;
    }
  }
}
