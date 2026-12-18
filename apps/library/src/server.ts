import { stat } from "node:fs/promises";
import { join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { renderLibraryIndex } from "./render";
import { LibraryStore } from "./store";

const DEFAULT_PORT = 3003;
const DEFAULT_MAX_UPLOAD_MB = 1024;
const PUBLIC_DIR = resolve(import.meta.dir, "..", "public");
const REPO_ROOT = resolve(import.meta.dir, "..", "..", "..");
const DATA_DIR = resolve(import.meta.dir, "..", "data");
const COMPILED_STYLES_PATH = fileURLToPath(import.meta.resolve("@tarhino/ui/compiled.css"));

const FONT_FILES = new Set([
  "IRANYekanX-Light.woff2",
  "IRANYekanX-Regular.woff2",
  "IRANYekanX-Medium.woff2",
  "IRANYekanX-DemiBold.woff2",
  "IRANYekanX-Bold.woff2",
  "IRANYekanX-ExtraBold.woff2",
]);

export interface HandlerOptions {
  maxUploadBytes?: number;
}

function decodeSegment(value: string): string | null {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "cache-control": "no-store",
      "content-type": "application/json; charset=utf-8",
    },
  });
}

function errorResponse(message: string, status: number): Response {
  return json({ error: message }, status);
}

function resolvePublicFile(publicDir: string, pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  if (decoded.includes("\0")) {
    return null;
  }

  const root = normalize(publicDir);
  const target = normalize(join(root, decoded.replace(/^\/+/, "")));

  if (target !== root && !target.startsWith(`${root}${sep}`)) {
    return null;
  }

  return target;
}

function resolveFontFile(name: string): string | null {
  if (!FONT_FILES.has(name)) {
    return null;
  }
  return fileURLToPath(import.meta.resolve(`@tarhino/ui/fonts/${name}`));
}

async function serveFile(
  request: Request,
  target: string,
  contentType: string,
  cacheControl: string,
): Promise<Response> {
  const file = Bun.file(target);
  if (!(await file.exists())) {
    return new Response("Not Found", { status: 404 });
  }

  return new Response(request.method === "HEAD" ? null : file, {
    headers: {
      "cache-control": cacheControl,
      "content-type": contentType,
    },
  });
}

function contentDisposition(name: string, download: boolean): string {
  const fallback = name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  const type = download ? "attachment" : "inline";
  return `${type}; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(name)}`;
}

async function serveStoredFile(
  request: Request,
  store: LibraryStore,
  id: string,
  download: boolean,
): Promise<Response> {
  const meta = await store.get(id);
  if (!meta) {
    return new Response("Not Found", { status: 404 });
  }

  const file = Bun.file(store.blobPath(id));
  if (!(await file.exists())) {
    return new Response("Not Found", { status: 404 });
  }

  const headers = new Headers({
    "accept-ranges": "bytes",
    "cache-control": "private, max-age=3600",
    "content-disposition": contentDisposition(meta.name, download),
    "content-type": meta.mime || "application/octet-stream",
    "x-content-type-options": "nosniff",
  });

  if (download) {
    headers.set("content-length", String(file.size));
    return new Response(request.method === "HEAD" ? null : file, { headers });
  }

  const range = request.headers.get("range");
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (match) {
      const size = file.size;
      const startText = match[1] ?? "";
      const endText = match[2] ?? "";
      const start = startText === "" ? Math.max(size - Number(endText), 0) : Number(startText);
      const end =
        startText === "" || endText === "" ? size - 1 : Math.min(Number(endText), size - 1);

      if (
        Number.isFinite(start) &&
        Number.isFinite(end) &&
        start >= 0 &&
        start <= end &&
        start < size
      ) {
        headers.set("content-range", `bytes ${start}-${end}/${size}`);
        headers.set("content-length", String(end - start + 1));
        return new Response(request.method === "HEAD" ? null : file.slice(start, end + 1), {
          status: 206,
          headers,
        });
      }

      headers.set("content-range", `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
  }

  headers.set("content-length", String(file.size));
  return new Response(request.method === "HEAD" ? null : file, { headers });
}

async function handleUpload(
  request: Request,
  store: LibraryStore,
  maxUploadBytes: number,
): Promise<Response> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
    return errorResponse("فایل‌ها باید با فرم multipart ارسال شوند.", 415);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse("فرم آپلود نامعتبر است.", 400);
  }

  const uploads = form.getAll("file").filter((entry): entry is File => entry instanceof File);
  if (uploads.length === 0) {
    return errorResponse("هیچ فایلی انتخاب نشده است.", 400);
  }

  for (const upload of uploads) {
    if (upload.size === 0) {
      return errorResponse(`فایل «${upload.name}» خالی است.`, 400);
    }
    if (upload.size > maxUploadBytes) {
      return errorResponse(
        `حجم فایل «${upload.name}» بیشتر از حد مجاز (${Math.round(maxUploadBytes / (1024 * 1024))} مگابایت) است.`,
        413,
      );
    }
  }

  const added = [];
  for (const upload of uploads) {
    const file = await store.add({
      name: upload.name,
      mime: upload.type,
      data: await upload.arrayBuffer(),
    });
    added.push(file);
  }

  return json({ files: added }, 201);
}

export function createHandler(
  store: LibraryStore,
  publicDir: string = PUBLIC_DIR,
  options: HandlerOptions = {},
) {
  const maxUploadBytes = options.maxUploadBytes ?? DEFAULT_MAX_UPLOAD_MB * 1024 * 1024;

  return async (request: Request): Promise<Response> => {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const method = request.method;

    if (pathname === "/api/files") {
      if (method === "GET" || method === "HEAD") {
        return json({ files: await store.list() });
      }
      if (method === "POST") {
        return handleUpload(request, store, maxUploadBytes);
      }
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { allow: "GET, HEAD, POST" },
      });
    }

    const apiFileMatch = /^\/api\/files\/([^/]+)$/.exec(pathname);
    if (apiFileMatch) {
      const id = decodeSegment(apiFileMatch[1] ?? "");
      if (!id) {
        return errorResponse("شناسه‌ی فایل نامعتبر است.", 400);
      }
      if (method === "PATCH") {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return errorResponse("بدنه‌ی درخواست نامعتبر است.", 400);
        }
        const name = (body as { name?: unknown } | null)?.name;
        if (typeof name !== "string" || name.trim() === "") {
          return errorResponse("نام فایل نمی‌تواند خالی باشد.", 400);
        }
        if (name.trim().length > 200) {
          return errorResponse("نام فایل طولانی‌تر از حد مجاز است.", 400);
        }
        const file = await store.rename(id, name);
        if (!file) {
          return errorResponse("فایل پیدا نشد.", 404);
        }
        return json({ file });
      }
      if (method === "DELETE") {
        const removed = await store.remove(id);
        if (!removed) {
          return errorResponse("فایل پیدا نشد.", 404);
        }
        return json({ ok: true });
      }
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { allow: "PATCH, DELETE" },
      });
    }

    const fileMatch = /^\/files\/([^/]+)$/.exec(pathname);
    if (fileMatch) {
      if (method !== "GET" && method !== "HEAD") {
        return new Response("Method Not Allowed", {
          status: 405,
          headers: { allow: "GET, HEAD" },
        });
      }
      const id = decodeSegment(fileMatch[1] ?? "");
      if (!id) {
        return new Response("Not Found", { status: 404 });
      }
      return serveStoredFile(request, store, id, url.searchParams.get("download") === "1");
    }

    if (method !== "GET" && method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { allow: "GET, HEAD" },
      });
    }

    if (pathname === "/" || pathname === "/index.html") {
      const html = renderLibraryIndex();
      return new Response(method === "HEAD" ? null : html, {
        headers: {
          "cache-control": "no-cache",
          "content-type": "text/html; charset=utf-8",
        },
      });
    }

    if (pathname === "/styles.css") {
      return serveFile(request, COMPILED_STYLES_PATH, "text/css; charset=utf-8", "no-cache");
    }

    if (pathname.startsWith("/fonts/")) {
      const fontFile = resolveFontFile(pathname.slice("/fonts/".length));
      if (!fontFile) {
        return new Response("Not Found", { status: 404 });
      }
      return serveFile(request, fontFile, "font/woff2", "public, max-age=31536000, immutable");
    }

    const target = resolvePublicFile(publicDir, pathname);
    if (!target) {
      return new Response("Not Found", { status: 404 });
    }

    let stats;
    try {
      stats = await stat(target);
    } catch {
      return new Response("Not Found", { status: 404 });
    }

    if (!stats.isFile()) {
      return new Response("Not Found", { status: 404 });
    }

    const file = Bun.file(target);
    return new Response(method === "HEAD" ? null : file, {
      headers: {
        "cache-control": "no-cache",
        "content-type": file.type || "application/octet-stream",
      },
    });
  };
}

if (import.meta.main) {
  const port = Number.parseInt(process.env.LIBRARY_PORT ?? "", 10) || DEFAULT_PORT;
  const maxUploadMb =
    Number.parseInt(process.env.LIBRARY_MAX_UPLOAD_MB ?? "", 10) || DEFAULT_MAX_UPLOAD_MB;
  const dataDir = process.env.LIBRARY_DATA_DIR
    ? resolve(REPO_ROOT, process.env.LIBRARY_DATA_DIR)
    : DATA_DIR;
  const store = new LibraryStore(dataDir);
  const server = Bun.serve({
    port,
    maxRequestBodySize: maxUploadMb * 1024 * 1024 + 1024 * 1024,
    fetch: createHandler(store, PUBLIC_DIR, { maxUploadBytes: maxUploadMb * 1024 * 1024 }),
  });
  console.log(`Tarhino Library running on http://localhost:${server.port} (data: ${dataDir})`);
}
