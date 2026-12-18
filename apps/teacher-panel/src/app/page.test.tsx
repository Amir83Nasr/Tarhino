import { describe, expect, it } from "bun:test";

import { renderToStaticMarkup } from "react-dom/server";

import HomePage from "./page";

describe("HomePage", () => {
  it("renders the mom-teacher shell in RTL-ready markup", () => {
    const html = renderToStaticMarkup(<HomePage />);
    expect(html).toContain("مامان‌معلم");
    expect(html).toContain("دفتر معلم");
    expect(html).toContain("برنامه‌ریز");
    expect(html).toContain("طرح‌درس");
    expect(html).toContain("ناوبری اصلی");
    expect(html).not.toContain("تغییر تم");
  });
});
