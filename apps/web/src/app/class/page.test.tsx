import { describe, expect, it } from "bun:test";

import { renderToStaticMarkup } from "react-dom/server";

import ClassPage from "./page";

describe("ClassPage", () => {
  it("renders the teacher class shell with its four class-book tabs", () => {
    const html = renderToStaticMarkup(<ClassPage />);
    expect(html).toContain("کلاس معلم");
    expect(html).toContain("دانش‌آموزان");
    expect(html).toContain("حضور و غیاب");
    expect(html).toContain("ارزشیابی");
    expect(html).toContain("کارنامه");
    expect(html).not.toContain("طرح‌درس");
    expect(html).toContain("ناوبری اصلی");
    expect(html).not.toContain("تغییر تم");
  });
});
