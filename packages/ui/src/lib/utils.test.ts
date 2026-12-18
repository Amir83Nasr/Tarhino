import { describe, expect, it } from "bun:test";

import { cn } from "./utils";

describe("cn", () => {
  it("merges Tailwind classes cleanly", () => {
    expect(cn("px-2 py-2", "px-4")).toBe("py-2 px-4");
  });
});
