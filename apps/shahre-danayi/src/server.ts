import { stat } from "node:fs/promises";
import { join, normalize, resolve, sep } from "node:path";

import { HUB_PATH, INDEX_PATH, LEGACY_WORLD_PATH, WORLD_PATH } from "./routes";

const DEFAULT_PORT = 3002;
const DEFAULT_CLIENT_DIR = resolve(import.meta.dir, "..", "dist", "client");

const LEGACY_REDIRECTS = new Map<string, string>([
  [INDEX_PATH, HUB_PATH],
  [LEGACY_WORLD_PATH, WORLD_PATH],
]);

export function resolveStaticFile(clientDir: string, pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }

  if (decoded.includes("\0")) {
    return null;
  }

  const root = normalize(clientDir);
  const target = normalize(join(root, decoded.replace(/^\/+/, "")));

  if (target !== root && !target.startsWith(`${root}${sep}`)) {
    return null;
  }

  return target;
}

function resolveRequestPath(pathname: string): string {
  return pathname === HUB_PATH ? INDEX_PATH : pathname;
}

function fileResponse(filePath: string, method: string, request: Request): Response {
  const file = Bun.file(filePath);
  const isNoCache = file.type.startsWith("text/html") || filePath.endsWith(`${sep}sw.js`);
  const headers = new Headers({
    "accept-ranges": "bytes",
    "cache-control": isNoCache ? "no-cache" : "public, max-age=3600",
    "content-type": file.type || "application/octet-stream",
  });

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
        return new Response(method === "HEAD" ? null : file.slice(start, end + 1), {
          status: 206,
          headers,
        });
      }

      headers.set("content-range", `bytes */${size}`);
      return new Response(null, { status: 416, headers });
    }
  }

  headers.set("content-length", String(file.size));
  return new Response(method === "HEAD" ? null : file, { headers });
}

export function createHandler(clientDir: string) {
  return async (request: Request): Promise<Response> => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { allow: "GET, HEAD" },
      });
    }

    const url = new URL(request.url);
    const pathname = url.pathname;
    const redirectTarget = LEGACY_REDIRECTS.get(pathname);
    if (redirectTarget) {
      return new Response(null, {
        status: 302,
        headers: { location: `${redirectTarget}${url.search}` },
      });
    }

    const target = resolveStaticFile(clientDir, resolveRequestPath(pathname));
    if (!target) {
      return new Response("Not Found", { status: 404 });
    }

    let stats;
    try {
      stats = await stat(target);
    } catch {
      return new Response("Not Found", { status: 404 });
    }

    if (stats.isDirectory()) {
      if (!pathname.endsWith("/")) {
        return new Response(null, {
          status: 302,
          headers: { location: `${pathname}/${url.search}` },
        });
      }
      const indexFile = join(target, "index.html");
      try {
        await stat(indexFile);
      } catch {
        return new Response("Not Found", { status: 404 });
      }
      return fileResponse(indexFile, request.method, request);
    }

    if (!stats.isFile()) {
      return new Response("Not Found", { status: 404 });
    }

    return fileResponse(target, request.method, request);
  };
}

if (import.meta.main) {
  const port = Number.parseInt(process.env.GAME_PORT ?? "", 10) || DEFAULT_PORT;
  const clientDir = process.env.GAME_CLIENT_DIR
    ? resolve(process.env.GAME_CLIENT_DIR)
    : DEFAULT_CLIENT_DIR;
  const server = Bun.serve({
    port,
    fetch: createHandler(clientDir),
  });
  console.log(`Shahr Danayi game running on http://localhost:${server.port}`);
}
