import { describe, expect, it } from "bun:test";

import { renderToStaticMarkup } from "react-dom/server";

import { ClassPanel } from "./class-book";
import { addAssessment, addStudent, createEmptyData, setEvaluationLevel } from "./data";

describe("ClassPanel students view", () => {
  it("renders a floating add button, alphabetical order, and Persian row numbers", () => {
    let data = createEmptyData();
    data = addStudent(data, "شهریار", "فدایی");
    data = addStudent(data, "عباس", "بوعذار");
    data = addStudent(data, "پوریا", "جعفری");

    const html = renderToStaticMarkup(<ClassPanel view="students" data={data} update={() => {}} />);

    expect(html).toContain('aria-label="افزودن دانش‌آموز"');
    expect(html).not.toContain('placeholder="نام"');

    const boozar = html.indexOf("عباس بوعذار");
    const jafari = html.indexOf("پوریا جعفری");
    const fadaei = html.indexOf("شهریار فدایی");
    expect(boozar).toBeGreaterThan(-1);
    expect(jafari).toBeGreaterThan(boozar);
    expect(fadaei).toBeGreaterThan(jafari);

    expect(html).toContain(">۱<");
    expect(html).toContain(">۲<");
    expect(html).toContain(">۳<");
  });
});

describe("ClassPanel attendance view", () => {
  it("renders the floating weekly print button and a weekly attendance sheet", () => {
    let data = createEmptyData();
    data = addStudent(data, "شهریار", "فدایی");

    const html = renderToStaticMarkup(
      <ClassPanel view="attendance" data={data} update={() => {}} />,
    );

    expect(html).toContain('aria-label="چاپ لیست حضور و غیاب هفته‌ی اخیر"');
    expect(html).toContain("لیست حضور و غیاب هفتگی");
    expect(html).toContain("نام دانش‌آموز");
  });
});

describe("ClassPanel evaluation and report views", () => {
  it("renders subject selection and every evaluation in the report card", () => {
    let data = addStudent(createEmptyData(), "سارا", "محمدی");
    const studentId = data.students[0]!.id;
    data = addAssessment(data, { subjectId: "farsi", title: "روخوانی", day: "1405-09-27" });
    data = addAssessment(data, { subjectId: "farsi", title: "املا", day: "1405-10-03" });
    const [reading, dictation] = data.assessments;
    if (!reading || !dictation) throw new Error("assessments missing");
    data = setEvaluationLevel(data, studentId, reading.id, "good");
    data = setEvaluationLevel(data, studentId, dictation.id, "very-good");

    const evaluationHtml = renderToStaticMarkup(
      <ClassPanel view="evaluation" data={data} update={() => {}} />,
    );
    expect(evaluationHtml).toContain('aria-label="انتخاب درس"');
    expect(evaluationHtml).toContain("افزودن ارزشیابی");
    expect(evaluationHtml).toContain("روخوانی");

    const reportHtml = renderToStaticMarkup(
      <ClassPanel view="report" data={data} update={() => {}} />,
    );
    expect(reportHtml).toContain("روخوانی");
    expect(reportHtml).toContain("املا");
    expect(reportHtml).toContain("جمع‌بندی ۲ ارزشیابی");
    expect(reportHtml).toContain("خیلی خوب");
  });
});
