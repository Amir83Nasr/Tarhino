import { describe, expect, it } from "bun:test";

import { renderToStaticMarkup } from "react-dom/server";

import HomePage from "./page";

describe("HomePage", () => {
  it("renders the shared logo and heading in RTL-ready markup", () => {
    const html = renderToStaticMarkup(<HomePage />);
    expect(html).toContain("طرحینو");
    expect(html).toContain("معلم");
    expect(html).not.toContain("تغییر تم");
  });
});
