import { describe, expect, it } from "bun:test";

import { renderToStaticMarkup } from "react-dom/server";

import { parseTimeValue, TimePicker } from "./time-picker";

describe("parseTimeValue", () => {
  it("parses 24-hour values and rejects out-of-range or empty input", () => {
    expect(parseTimeValue("08:30")).toEqual({ hour: "08", minute: "30" });
    expect(parseTimeValue("23:59")).toEqual({ hour: "23", minute: "59" });
    expect(parseTimeValue("8:05")).toEqual({ hour: "08", minute: "05" });
    expect(parseTimeValue("24:00")).toBeNull();
    expect(parseTimeValue("12:60")).toBeNull();
    expect(parseTimeValue("")).toBeNull();
  });
});

describe("<TimePicker />", () => {
  it("renders a Persian-digit 24-hour value without AM/PM", () => {
    const html = renderToStaticMarkup(
      <TimePicker value="08:30" onChange={() => {}} aria-label="ساعت زنگ" />,
    );
    const visibleText = html.replace(/<[^>]*>/g, " ");
    expect(html).toContain('aria-label="ساعت زنگ"');
    expect(visibleText).toContain("۰۸:۳۰");
    expect(visibleText).not.toMatch(/[0-9]/);
    expect(visibleText).not.toContain("AM");
    expect(visibleText).not.toContain("PM");
  });

  it("shows the ساعت placeholder when empty", () => {
    const html = renderToStaticMarkup(<TimePicker value="" onChange={() => {}} />);
    expect(html.replace(/<[^>]*>/g, " ")).toContain("ساعت");
  });
});
