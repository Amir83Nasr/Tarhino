import { describe, expect, test } from "bun:test";
import { join, resolve } from "node:path";

import { createHandler, resolvePublicFile } from "./server";

const PUBLIC_DIR = resolve(import.meta.dir, "..", "public");
const handler = createHandler(PUBLIC_DIR);

describe("resolvePublicFile", () => {
  test("resolves files inside the public directory", () => {
    expect(resolvePublicFile("/srv/game/public", "/assets/js/app.js")).toBe(
      join("/srv/game/public", "assets", "js", "app.js"),
    );
  });

  test("rejects path traversal and malformed input", () => {
    expect(resolvePublicFile("/srv/game/public", "/../secret.txt")).toBeNull();
    expect(resolvePublicFile("/srv/game/public", "/%2e%2e/secret.txt")).toBeNull();
    expect(resolvePublicFile("/srv/game/public", "/%00.html")).toBeNull();
    expect(resolvePublicFile("/srv/game/public", "/%E0%A4%A")).toBeNull();
  });
});

describe("game handler", () => {
  test("serves the game home and world pages", async () => {
    const home = await handler(new Request("http://localhost/"));
    expect(home.status).toBe(200);
    expect(home.headers.get("content-type")).toContain("text/html");
    expect(await home.text()).toContain("شهر ریاضی");

    const world = await handler(new Request("http://localhost/world.html"));
    expect(world.status).toBe(200);
    expect(await world.text()).toContain("شهر ریاضی");
  });

  test("serves scripts and styles with correct content types", async () => {
    const script = await handler(new Request("http://localhost/assets/js/app.js"));
    expect(script.status).toBe(200);
    expect(script.headers.get("content-type")).toContain("javascript");

    const styles = await handler(new Request("http://localhost/assets/css/styles.css"));
    expect(styles.status).toBe(200);
    expect(styles.headers.get("content-type")).toContain("text/css");
  });

  test("supports range requests for audio", async () => {
    const response = await handler(
      new Request("http://localhost/assets/audio/bgm.mp3", {
        headers: { range: "bytes=0-99" },
      }),
    );
    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toMatch(/^bytes 0-99\/\d+$/);
    expect(response.headers.get("content-length")).toBe("100");

    const invalid = await handler(
      new Request("http://localhost/assets/audio/bgm.mp3", {
        headers: { range: "bytes=999999999-" },
      }),
    );
    expect(invalid.status).toBe(416);
  });

  test("returns 404 for missing files and disallowed methods", async () => {
    expect((await handler(new Request("http://localhost/missing"))).status).toBe(404);
    expect((await handler(new Request("http://localhost/", { method: "POST" }))).status).toBe(405);
  });
});
