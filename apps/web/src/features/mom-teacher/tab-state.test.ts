import { describe, expect, it } from "bun:test";

import { parseTab, tabUrl } from "@/lib/tab-url";

const TABS = ["students", "attendance", "evaluation", "report"] as const;

describe("tab state", () => {
  it("parses known tabs and falls back for missing or unknown values", () => {
    expect(parseTab(TABS, "attendance", "students")).toBe("attendance");
    expect(parseTab(TABS, "unknown", "students")).toBe("students");
    expect(parseTab(TABS, null, "students")).toBe("students");
    expect(parseTab(TABS, ["attendance"], "students")).toBe("students");
  });

  it("writes the active tab into the query string and preserves other params and hash", () => {
    expect(tabUrl("https://example.com/class?tab=attendance&x=1#top", "report", "students")).toBe(
      "/class?tab=report&x=1#top",
    );
    expect(tabUrl("https://example.com/class?tab=report&x=1#top", "students", "students")).toBe(
      "/class?x=1#top",
    );
  });
});
