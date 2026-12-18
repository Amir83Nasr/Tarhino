import { describe, expect, test } from "bun:test";

import { renderToStaticMarkup } from "react-dom/server";

import { HubContent } from "./hub-content";
import {
  DEFAULT_GAME_URL,
  getProjects,
  LIBRARY_PATH,
  resolveGameUrl,
  TEACHER_PANEL_PATH,
  TEACHER_PLANNER_PATH,
} from "./projects";

describe("getProjects", () => {
  test("uses in-app paths and local game URL by default", () => {
    const projects = getProjects({});
    expect(projects.map((project) => [project.id, project.href])).toEqual([
      ["teacher-panel", TEACHER_PANEL_PATH],
      ["teacher-planner", TEACHER_PLANNER_PATH],
      ["library", LIBRARY_PATH],
      ["shahre-riazi", DEFAULT_GAME_URL],
    ]);
  });

  test("keeps internal paths even when legacy env URLs are set, and uses SHAHRE_RIAZI_URL for the game", () => {
    const projects = getProjects({
      TEACHER_PANEL_URL: "http://localhost:3999/class",
      TEACHER_PLANNER_URL: "http://localhost:3999/planner",
      TEACHER_LIBRARY_URL: "http://localhost:3999/library",
      SHAHRE_RIAZI_URL: "https://game.example.com",
    });
    expect(projects.map((project) => project.href)).toEqual([
      TEACHER_PANEL_PATH,
      TEACHER_PLANNER_PATH,
      LIBRARY_PATH,
      "https://game.example.com",
    ]);
  });

  test("rewrites a loopback game URL to the request host", () => {
    expect(resolveGameUrl("http://localhost:3002", new URL("http://192.168.1.10:3001/"))).toBe(
      "http://192.168.1.10:3002",
    );
    expect(resolveGameUrl("https://game.example.com", new URL("https://tarhino.ir/"))).toBe(
      "https://game.example.com",
    );
  });
});

describe("HubContent", () => {
  test("renders project cards without a header or logout action", () => {
    const html = renderToStaticMarkup(<HubContent projects={getProjects({})} />);
    expect(html).toContain("کلاس معلم");
    expect(html).toContain("برنامه‌ریز معلم");
    expect(html).toContain("شهر ریاضی");
    expect(html).toContain("کتابخانه معلم");
    expect(html).toContain('href="/class"');
    expect(html).toContain('href="/planner"');
    expect(html).toContain('href="/library"');
    expect(html).not.toContain("خروج");
    expect(html).not.toContain("<header");
  });
});
