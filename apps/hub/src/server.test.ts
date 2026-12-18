import { describe, expect, test } from "bun:test";
import { resolve } from "node:path";

import {
  DEFAULT_GAME_URL,
  DEFAULT_LIBRARY_URL,
  DEFAULT_TEACHER_PANEL_URL,
  DEFAULT_TEACHER_PLANNER_URL,
  getProjects,
} from "./projects";
import { renderIndex } from "./render";
import { createHandler, resolvePublicFile } from "./server";

const PUBLIC_DIR = resolve(import.meta.dir, "..", "public");
const handler = createHandler(PUBLIC_DIR, getProjects({}));

describe("getProjects", () => {
  test("uses local defaults when env vars are not set", () => {
    const projects = getProjects({});

    expect(projects.map((project) => [project.id, project.href])).toEqual([
      ["teacher-panel", DEFAULT_TEACHER_PANEL_URL],
      ["teacher-planner", DEFAULT_TEACHER_PLANNER_URL],
      ["library", DEFAULT_LIBRARY_URL],
      ["shahre-riazi", DEFAULT_GAME_URL],
    ]);
  });

  test("uses env URLs when configured", () => {
    const projects = getProjects({
      TEACHER_PANEL_URL: "https://tarhino.example.com",
      TEACHER_PLANNER_URL: "https://planner.example.com",
      SHAHRE_RIAZI_URL: "https://game.example.com",
      TEACHER_LIBRARY_URL: "https://library.example.com",
    });

    expect(projects.map((project) => project.href)).toEqual([
      "https://tarhino.example.com",
      "https://planner.example.com",
      "https://library.example.com",
      "https://game.example.com",
    ]);
  });
});

describe("resolvePublicFile", () => {
  test("resolves files inside the public directory", () => {
    expect(resolvePublicFile("/srv/hub/public", "/styles.css")).toBe("/srv/hub/public/styles.css");
  });

  test("rejects path traversal and malformed input", () => {
    expect(resolvePublicFile("/srv/hub/public", "/../secret.txt")).toBeNull();
    expect(resolvePublicFile("/srv/hub/public", "/%2e%2e/secret.txt")).toBeNull();
    expect(resolvePublicFile("/srv/hub/public", "/%00.html")).toBeNull();
    expect(resolvePublicFile("/srv/hub/public", "/%E0%A4%A")).toBeNull();
  });
});

describe("hub handler", () => {
  test("renders project cards from configured URLs", async () => {
    const customHandler = createHandler(
      PUBLIC_DIR,
      getProjects({
        TEACHER_PANEL_URL: "https://tarhino.example.com",
        TEACHER_PLANNER_URL: "https://planner.example.com",
        SHAHRE_RIAZI_URL: "https://game.example.com",
        TEACHER_LIBRARY_URL: "https://library.example.com",
      }),
    );
    const response = await customHandler(new Request("http://localhost/"));
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/html");
    expect(html).toContain('lang="fa"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('href="https://tarhino.example.com"');
    expect(html).toContain('href="https://planner.example.com"');
    expect(html).toContain('href="https://game.example.com"');
    expect(html).toContain('href="https://library.example.com"');
    expect(html).toContain("کلاس معلم");
    expect(html).toContain("برنامه‌ریز معلم");
    expect(html).toContain("شهر ریاضی");
    expect(html).toContain("کتابخانه معلم");
    expect(html).toContain("<title>طرحینو</title>");
    expect(html).not.toContain("data-theme-toggle");
    expect(html).not.toContain("Tarhino Hub");
    expect(html).toContain('href="/styles.css"');
    expect(html).toContain('href="/favicon.ico"');
    expect(html).toContain('href="/manifest.webmanifest"');
    expect(html).toContain('name="apple-mobile-web-app-title" content="Tarhino"');
    expect(html).toContain("/sw.js");
    expect(html).not.toContain("{{PROJECTS}}");
  });

  test("rewrites localhost links to the request host for LAN access", async () => {
    const localHandler = createHandler(PUBLIC_DIR, getProjects({}));
    const response = await localHandler(new Request("http://192.168.1.10:3000/"));
    const html = await response.text();

    expect(html).toContain('href="http://192.168.1.10:3001"');
    expect(html).toContain('href="http://192.168.1.10:3001/planner"');
    expect(html).toContain('href="http://192.168.1.10:3002"');
    expect(html).toContain('href="http://192.168.1.10:3003"');
  });

  test("escapes project fields in rendered HTML", () => {
    const html = renderIndex([
      {
        id: "x",
        title: "a<b>",
        badge: "b",
        description: 'a"b<c>&',
        cta: "go",
        href: "https://example.com/?a=1&b=2",
        icon: "teacher",
      },
    ]);

    expect(html).toContain("a&lt;b&gt;");
    expect(html).toContain("a&quot;b&lt;c&gt;&amp;");
  });

  test("serves compiled shared styles and IRANYekanX fonts", async () => {
    const styles = await handler(new Request("http://localhost/styles.css"));
    expect(styles.status).toBe(200);
    expect(styles.headers.get("content-type")).toContain("text/css");
    const css = await styles.text();
    expect(css).toContain("IRANYekanX");
    expect(css).toMatch(/--font-sans:\s*"Tarhino Sans"/);
    expect(css).toMatch(/@font-face\{font-family:"?Tarhino Sans"?;/);
    expect(css).toContain("--background");

    const font = await handler(new Request("http://localhost/fonts/IRANYekanX-Regular.woff2"));
    expect(font.status).toBe(200);
    expect(font.headers.get("content-type")).toBe("font/woff2");
    expect((await font.arrayBuffer()).byteLength).toBeGreaterThan(1000);

    const favicon = await handler(new Request("http://localhost/favicon.ico"));
    expect(favicon.status).toBe(200);
    expect(favicon.headers.get("content-type")).toContain("image/");

    const icon = await handler(new Request("http://localhost/icons/icon-192.png"));
    expect(icon.status).toBe(200);
    expect(icon.headers.get("content-type")).toBe("image/png");
    expect((await icon.arrayBuffer()).byteLength).toBeGreaterThan(1000);

    const manifestResponse = await handler(new Request("http://localhost/manifest.webmanifest"));
    expect(manifestResponse.status).toBe(200);
    expect(manifestResponse.headers.get("content-type")).toContain("application/manifest+json");
    expect(manifestResponse.headers.get("cache-control")).toBe("no-cache");
    const manifest = (await manifestResponse.json()) as { name: string; short_name: string };
    expect(manifest.name).toBe("Tarhino");
    expect(manifest.short_name).toBe("Tarhino");

    const sw = await handler(new Request("http://localhost/sw.js"));
    expect(sw.status).toBe(200);
    expect(sw.headers.get("content-type")).toContain("text/javascript");
    expect(sw.headers.get("cache-control")).toBe("no-cache");

    expect((await handler(new Request("http://localhost/fonts/../package.json"))).status).toBe(404);
    expect((await handler(new Request("http://localhost/game/"))).status).toBe(404);
  });

  test("returns 404 for missing files and disallowed methods", async () => {
    expect((await handler(new Request("http://localhost/missing"))).status).toBe(404);
    expect((await handler(new Request("http://localhost/", { method: "POST" }))).status).toBe(405);
  });
});
