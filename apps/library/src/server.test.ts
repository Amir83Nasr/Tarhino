import { afterAll, describe, expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { createHandler } from "./server";
import { kindFromMime, LibraryStore, sanitizeName } from "./store";

const PUBLIC_DIR = resolve(import.meta.dir, "..", "public");
const tempRoot = await mkdtemp(join(tmpdir(), "tarhino-library-test-"));

afterAll(async () => {
  await rm(tempRoot, { recursive: true, force: true });
});

async function setup(options: { maxUploadBytes?: number } = {}) {
  const dir = await mkdtemp(join(tempRoot, "store-"));
  const store = new LibraryStore(dir);
  const handler = createHandler(store, PUBLIC_DIR, options);
  return { store, handler };
}

function uploadRequest(files: File[]): Request {
  const form = new FormData();
  for (const file of files) {
    form.append("file", file, file.name);
  }
  return new Request("http://localhost/api/files", { method: "POST", body: form });
}

describe("store helpers", () => {
  test("detects file kinds from MIME type and extension", () => {
    expect(kindFromMime("video/mp4", "lesson.mp4")).toBe("video");
    expect(kindFromMime("audio/mpeg", "song.mp3")).toBe("audio");
    expect(kindFromMime("audio/mp4", "recording.m4a")).toBe("audio");
    expect(kindFromMime("", "آهنگ.mp3")).toBe("audio");
    expect(kindFromMime("audio/x-wav", "class.wav")).toBe("audio");
    expect(kindFromMime("application/pdf", "exam.pdf")).toBe("pdf");
    expect(kindFromMime("", "exam.PDF")).toBe("pdf");
    expect(kindFromMime("image/png", "board.png")).toBe("image");
    expect(kindFromMime("text/plain", "notes.txt")).toBe("other");
  });

  test("sanitizes uploaded file names", () => {
    expect(sanitizeName("../../etc/passwd")).toBe("passwd");
    expect(sanitizeName("C:\\temp\\آزمون.pdf")).toBe("آزمون.pdf");
    expect(sanitizeName("   ")).toBe("فایل");
    expect(sanitizeName("a\u0000b.txt")).toBe("ab.txt");
  });
});

describe("library handler", () => {
  test("renders the library page with shared assets", async () => {
    const { handler } = await setup();
    const page = await handler(new Request("http://localhost/"));
    const html = await page.text();
    expect(page.status).toBe(200);
    expect(html).toContain('lang="fa"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("کتابخانه معلم");
    expect(html).toContain('role="tablist"');
    expect(html).toContain('id="tab-upload"');
    expect(html).toContain('id="tab-files"');
    expect(html).toContain('aria-label="ناوبری اصلی"');
    expect(html).toContain("انتخاب فایل");
    expect(html).toContain('id="file-sheet"');
    expect(html).toContain('data-tab="files"');
    expect(html.indexOf('id="tab-files"')).toBeLessThan(html.indexOf('id="tab-upload"'));
    expect(html).toMatch(/id="tab-files"[^>]*aria-selected="true"/);
    expect(html).not.toContain('id="sheet-close"');
    expect(html).not.toContain('id="tab-file-count"');
    expect(html).not.toContain('id="file-count"');
    expect(html).toContain('id="summary-count"');
    expect(html).toContain('id="summary-size"');
    expect(html).toContain('aria-modal="true"');
    expect(html).not.toContain("<select");
    expect(html).toContain('id="sheet-open"');
    expect(html).toContain('id="preview-dialog"');
    expect(html).toContain('id="preview-close"');
    expect(html).toContain('href="/styles.css"');
    expect(html).toContain('src="/app.js"');

    const script = await handler(new Request("http://localhost/app.js"));
    expect(script.status).toBe(200);
    const scriptText = await script.text();
    expect(scriptText).toContain("/api/files");
    expect(scriptText).toContain("popstate");

    const styles = await handler(new Request("http://localhost/styles.css"));
    expect(styles.status).toBe(200);
    expect(await styles.text()).toContain("IRANYekanX");
  });

  test("uploads multiple files, lists them, and serves them with range support", async () => {
    const { handler } = await setup();
    const video = new File([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])], "درس اول.mp4", {
      type: "video/mp4",
    });
    const pdf = new File(["%PDF-1.4 test"], "آزمون.pdf", { type: "application/pdf" });

    const upload = await handler(uploadRequest([video, pdf]));
    expect(upload.status).toBe(201);
    const uploaded = (await upload.json()) as {
      files: Array<{ id: string; name: string; kind: string }>;
    };
    expect(uploaded.files.map((file) => [file.name, file.kind])).toEqual([
      ["درس اول.mp4", "video"],
      ["آزمون.pdf", "pdf"],
    ]);

    const list = (await (await handler(new Request("http://localhost/api/files"))).json()) as {
      files: Array<{ id: string; name: string }>;
    };
    expect(list.files).toHaveLength(2);

    const videoId = uploaded.files[0]!.id;
    const ranged = await handler(
      new Request(`http://localhost/files/${videoId}`, { headers: { range: "bytes=2-4" } }),
    );
    expect(ranged.status).toBe(206);
    expect(ranged.headers.get("content-range")).toBe("bytes 2-4/8");
    expect(ranged.headers.get("content-type")).toBe("video/mp4");
    expect(ranged.headers.get("content-disposition")).toContain("inline");
    expect(new Uint8Array(await ranged.arrayBuffer())).toEqual(new Uint8Array([3, 4, 5]));

    const download = await handler(
      new Request(`http://localhost/files/${videoId}?download=1`, { method: "HEAD" }),
    );
    expect(download.status).toBe(200);
    expect(download.headers.get("content-disposition")).toContain("attachment");
    expect(download.headers.get("content-length")).toBe("8");
    expect(download.headers.get("content-disposition")).toContain(
      encodeURIComponent("درس اول.mp4"),
    );
  });

  test("renames and deletes files", async () => {
    const { handler } = await setup();
    const upload = await handler(
      uploadRequest([new File(["hello"], "notes.txt", { type: "text/plain" })]),
    );
    const id = ((await upload.json()) as { files: Array<{ id: string }> }).files[0]!.id;

    const renamed = await handler(
      new Request(`http://localhost/api/files/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "جزوه کلاس.txt" }),
      }),
    );
    expect(renamed.status).toBe(200);
    expect(((await renamed.json()) as { file: { name: string } }).file.name).toBe("جزوه کلاس.txt");

    const emptyRename = await handler(
      new Request(`http://localhost/api/files/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: "   " }),
      }),
    );
    expect(emptyRename.status).toBe(400);

    const removed = await handler(
      new Request(`http://localhost/api/files/${id}`, { method: "DELETE" }),
    );
    expect(removed.status).toBe(200);
    expect((await handler(new Request(`http://localhost/files/${id}`))).status).toBe(404);
    expect(
      (await handler(new Request(`http://localhost/api/files/${id}`, { method: "DELETE" }))).status,
    ).toBe(404);
  });

  test("rejects invalid uploads and oversized files", async () => {
    const { handler } = await setup({ maxUploadBytes: 8 });

    const wrongType = await handler(
      new Request("http://localhost/api/files", { method: "POST", body: "nope" }),
    );
    expect(wrongType.status).toBe(415);

    const emptyForm = await handler(
      new Request("http://localhost/api/files", { method: "POST", body: new FormData() }),
    );
    expect(emptyForm.status).toBe(400);

    const emptyFile = await handler(
      uploadRequest([new File([], "empty.txt", { type: "text/plain" })]),
    );
    expect(emptyFile.status).toBe(400);

    const tooBig = await handler(
      uploadRequest([new File(["123456789"], "big.txt", { type: "text/plain" })]),
    );
    expect(tooBig.status).toBe(413);
    expect(
      (
        (await (await handler(new Request("http://localhost/api/files"))).json()) as {
          files: unknown[];
        }
      ).files,
    ).toHaveLength(0);
  });

  test("returns 404 for unknown IDs and rejects unsupported methods", async () => {
    const { handler } = await setup();
    expect((await handler(new Request("http://localhost/files/missing"))).status).toBe(404);
    expect(
      (
        await handler(
          new Request("http://localhost/api/files/missing", { method: "PATCH", body: "{}" }),
        )
      ).status,
    ).toBe(400);
    expect(
      (await handler(new Request("http://localhost/api/files", { method: "PUT" }))).status,
    ).toBe(405);
    expect((await handler(new Request("http://localhost/", { method: "POST" }))).status).toBe(405);
  });
});
