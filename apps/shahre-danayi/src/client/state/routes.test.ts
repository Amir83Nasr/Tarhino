import { describe, expect, test } from "bun:test";

import { canonicalRouteUrl, createRouteUrls, parseRoute } from "./routes";

const ROOT = new URL("http://localhost:3002/");
const PAGES = new URL("https://user.github.io/Tarhino/");

describe("createRouteUrls", () => {
  test("builds clean hub and world links at the root", () => {
    const urls = createRouteUrls(ROOT);
    expect(urls.hub("1", "farsi")).toBe("http://localhost:3002/?grade=1&subject=farsi");
    expect(urls.world("multiplication", "3")).toBe(
      "http://localhost:3002/world/?world=multiplication&grade=3",
    );
    expect(urls.asset("sw.js")).toBe("http://localhost:3002/sw.js");
  });

  test("keeps the app base path on static subpath hosts", () => {
    const urls = createRouteUrls(PAGES);
    expect(urls.hub("1", "math")).toBe("https://user.github.io/Tarhino/?grade=1&subject=math");
    expect(urls.world("mixed", "1")).toBe(
      "https://user.github.io/Tarhino/world/?world=mixed&grade=1",
    );
    expect(urls.asset("assets/audio/bgm.mp3")).toBe(
      "https://user.github.io/Tarhino/assets/audio/bgm.mp3",
    );
  });
});

describe("canonicalRouteUrl", () => {
  test("normalizes legacy and unknown routes at the root", () => {
    expect(
      canonicalRouteUrl(new URL("http://localhost:3002/index.html?grade=1&subject=farsi"), ROOT)
        .href,
    ).toBe("http://localhost:3002/?grade=1&subject=farsi");
    expect(
      canonicalRouteUrl(new URL("http://localhost:3002/world.html?world=mixed"), ROOT).href,
    ).toBe("http://localhost:3002/world/?world=mixed");
    expect(canonicalRouteUrl(new URL("http://localhost:3002/unknown"), ROOT).href).toBe(
      "http://localhost:3002/",
    );
  });

  test("normalizes legacy routes on static subpath hosts", () => {
    expect(
      canonicalRouteUrl(new URL("https://user.github.io/Tarhino/index.html?grade=3"), PAGES).href,
    ).toBe("https://user.github.io/Tarhino/?grade=3");
    expect(
      canonicalRouteUrl(new URL("https://user.github.io/Tarhino/world.html?world=mixed"), PAGES)
        .href,
    ).toBe("https://user.github.io/Tarhino/world/?world=mixed");
  });
});

describe("parseRoute", () => {
  test("parses hub grade and subject", () => {
    expect(parseRoute(new URL("http://localhost:3002/?grade=1&subject=farsi"))).toEqual({
      page: "hub",
      grade: "1",
      subject: "farsi",
    });
  });

  test("parses canonical world routes at the root and under a base path", () => {
    expect(
      parseRoute(new URL("http://localhost:3002/world/?world=multiplication&grade=3")),
    ).toMatchObject({ page: "world", worldKey: "multiplication" });
    expect(
      parseRoute(new URL("https://user.github.io/Tarhino/world/?world=mixed&grade=1")),
    ).toMatchObject({ page: "world", worldKey: "mixed" });
    expect(parseRoute(new URL("http://localhost:3002/world/?world=g3f_words&grade=1"))).toEqual({
      page: "world",
      worldKey: "g3f_words",
      grade: "3",
      subject: "farsi",
    });
  });

  test("falls back to the subject default world for unknown or missing world keys", () => {
    expect(
      parseRoute(new URL("http://localhost:3002/world/?world=unknown&grade=3&subject=farsi")),
    ).toEqual({ page: "world", worldKey: "g3f_words", grade: "3", subject: "farsi" });
    expect(parseRoute(new URL("http://localhost:3002/world/?grade=1&subject=farsi"))).toEqual({
      page: "world",
      worldKey: "farsi_letters",
      grade: "1",
      subject: "farsi",
    });
  });
});
