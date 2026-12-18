import { describe, expect, it } from "bun:test";

import { renderToStaticMarkup } from "react-dom/server";

import ClassPage from "./page";

function activeTabButton(html: string): string {
  return html.match(/<button[^>]*aria-selected="true"[^>]*>[\s\S]*?<\/button>/)?.[0] ?? "";
}

describe("ClassPage", () => {
  it("renders the teacher class shell with its four class-book tabs", async () => {
    const html = renderToStaticMarkup(await ClassPage({ searchParams: Promise.resolve({}) }));
    expect(html).toContain("کلاس معلم");
    expect(html).toContain("دانش‌آموزان");
    expect(html).toContain("حضور و غیاب");
    expect(html).toContain("ارزشیابی");
    expect(html).toContain("کارنامه");
    expect(html).not.toContain("طرح‌درس");
    expect(html).toContain("ناوبری اصلی");
    expect(html).not.toContain("تغییر تم");
  });

  it("renders the requested tab active on the server without a first-tab flash", async () => {
    const html = renderToStaticMarkup(
      await ClassPage({ searchParams: Promise.resolve({ tab: "attendance" }) }),
    );
    expect(activeTabButton(html)).toContain("حضور و غیاب");
  });
});
