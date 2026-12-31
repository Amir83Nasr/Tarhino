import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createHandler, resolveStaticFile } from "./server";

let clientDir: string;
let handler: ReturnType<typeof createHandler>;

beforeAll(async () => {
  clientDir = await mkdtemp(join(tmpdir(), "shahre-riazi-"));
  await mkdir(join(clientDir, "assets", "audio"), { recursive: true });
  await writeFile(
    join(clientDir, "index.html"),
    "<!doctype html><html lang='fa'><body>شهر ریاضی</body></html>",
  );
  await writeFile(join(clientDir, "app.js"), "console.log('game');");
  await writeFile(join(clientDir, "styles.css"), "body { color: red; }");
  await writeFile(
    join(clientDir, "manifest.webmanifest"),
    JSON.stringify({ name: "شهر ریاضی", icons: [] }),
  );
  await mkdir(join(clientDir, "icons"), { recursive: true });
  await writeFile(join(clientDir, "icons", "icon-192.png"), new Uint8Array(16).fill(1));
  await writeFile(join(clientDir, "favicon.ico"), new Uint8Array(16).fill(2));
  await writeFile(join(clientDir, "assets", "audio", "bgm.mp3"), new Uint8Array(200).fill(7));
  handler = createHandler(clientDir);
});

afterAll(async () => {
  await rm(clientDir, { recursive: true, force: true });
});

describe("resolveStaticFile", () => {
  test("resolves files inside the client directory", () => {
    expect(resolveStaticFile("/srv/game/client", "/assets/audio/bgm.mp3")).toBe(
      join("/srv/game/client", "assets", "audio", "bgm.mp3"),
    );
  });

  test("rejects path traversal and malformed input", () => {
    expect(resolveStaticFile("/srv/game/client", "/../secret.txt")).toBeNull();
    expect(resolveStaticFile("/srv/game/client", "/%2e%2e/secret.txt")).toBeNull();
    expect(resolveStaticFile("/srv/game/client", "/%00.html")).toBeNull();
    expect(resolveStaticFile("/srv/game/client", "/%E0%A4%A")).toBeNull();
  });
});

describe("game server", () => {
  test("serves the SPA shell for hub and world routes", async () => {
    for (const path of [
      "/",
      "/index.html",
      "/world",
      "/world.html",
      "/world.html?world=multiplication",
      "/world?world=mixed",
    ]) {
      const response = await handler(new Request(`http://localhost${path}`));
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toContain("text/html");
      expect(await response.text()).toContain("شهر ریاضی");
    }
  });

  test("serves bundled scripts and styles with correct content types", async () => {
    const script = await handler(new Request("http://localhost/app.js"));
    expect(script.status).toBe(200);
    expect(script.headers.get("content-type")).toContain("javascript");

    const styles = await handler(new Request("http://localhost/styles.css"));
    expect(styles.status).toBe(200);
    expect(styles.headers.get("content-type")).toContain("text/css");

    const manifest = await handler(new Request("http://localhost/manifest.webmanifest"));
    expect(manifest.status).toBe(200);
    expect(manifest.headers.get("content-type")).toContain("application/manifest+json");

    const icon = await handler(new Request("http://localhost/icons/icon-192.png"));
    expect(icon.status).toBe(200);
    expect(icon.headers.get("content-type")).toContain("image/png");

    const favicon = await handler(new Request("http://localhost/favicon.ico"));
    expect(favicon.status).toBe(200);
    expect(favicon.headers.get("content-type")).toContain("image/x-icon");
  });

  test("supports HEAD requests and byte ranges for audio", async () => {
    const head = await handler(new Request("http://localhost/world.html", { method: "HEAD" }));
    expect(head.status).toBe(200);
    expect(await head.text()).toBe("");

    const response = await handler(
      new Request("http://localhost/assets/audio/bgm.mp3", {
        headers: { range: "bytes=0-99" },
      }),
    );
    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toBe("bytes 0-99/200");
    expect(response.headers.get("content-length")).toBe("100");

    const invalid = await handler(
      new Request("http://localhost/assets/audio/bgm.mp3", {
        headers: { range: "bytes=999999999-" },
      }),
    );
    expect(invalid.status).toBe(416);
    expect(invalid.headers.get("content-range")).toBe("bytes */200");
  });

  test("returns 404 for missing files and 405 for disallowed methods", async () => {
    expect((await handler(new Request("http://localhost/missing"))).status).toBe(404);
    expect((await handler(new Request("http://localhost/", { method: "POST" }))).status).toBe(405);
  });
});
