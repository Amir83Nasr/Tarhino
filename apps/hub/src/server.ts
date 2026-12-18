import { stat } from "node:fs/promises";
import { join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { getProjects, type HubProject, withRequestHost } from "./projects";
import { renderIndex } from "./render";

const DEFAULT_PORT = 3000;
const PUBLIC_DIR = resolve(import.meta.dir, "..", "public");
const COMPILED_STYLES_PATH = fileURLToPath(import.meta.resolve("@tarhino/ui/compiled.css"));

const FONT_FILES = new Set([
  "IRANYekanX-Light.woff2",
  "IRANYekanX-Regular.woff2",
  "IRANYekanX-Medium.woff2",
  "IRANYekanX-DemiBold.woff2",
  "IRANYekanX-Bold.woff2",
  "IRANYekanX-ExtraBold.woff2",
]);

export function resolvePublicFile(publicDir: string, pathname: string): string | null {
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

export function createHandler(publicDir: string, projects: HubProject[]) {
  return async (request: Request): Promise<Response> => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { allow: "GET, HEAD" },
      });
    }

    const url = new URL(request.url);
    const pathname = url.pathname;

    if (pathname === "/" || pathname === "/index.html") {
      const html = renderIndex(withRequestHost(projects, url));
      return new Response(request.method === "HEAD" ? null : html, {
        headers: {
          "cache-control": "no-cache",
          "content-type": "text/html; charset=utf-8",
        },
      });
    }

    if (pathname === "/styles.css") {
      return serveFile(
        request,
        COMPILED_STYLES_PATH,
        "text/css; charset=utf-8",
        // The stylesheet URL is unhashed and changes with the shared design
        // system; always revalidate so dev/build changes show immediately.
        "no-cache",
      );
    }

    if (pathname.startsWith("/fonts/")) {
      const fontFile = resolveFontFile(pathname.slice("/fonts/".length));
      if (!fontFile) {
        return new Response("Not Found", { status: 404 });
      }
      return serveFile(request, fontFile, "font/woff2", "public, max-age=31536000, immutable");
    }

    if (pathname === "/manifest.webmanifest") {
      return serveFile(
        request,
        join(publicDir, "manifest.webmanifest"),
        "application/manifest+json; charset=utf-8",
        "no-cache",
      );
    }

    if (pathname === "/sw.js") {
      return serveFile(
        request,
        join(publicDir, "sw.js"),
        "text/javascript; charset=utf-8",
        "no-cache",
      );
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
    return new Response(request.method === "HEAD" ? null : file, {
      headers: {
        "cache-control": file.type.startsWith("text/html") ? "no-cache" : "public, max-age=3600",
        "content-type": file.type || "application/octet-stream",
      },
    });
  };
}

if (import.meta.main) {
  const port = Number.parseInt(process.env.HUB_PORT ?? "", 10) || DEFAULT_PORT;
  const server = Bun.serve({
    port,
    fetch: createHandler(PUBLIC_DIR, getProjects()),
  });
  console.log(`Tarhino Hub running on http://localhost:${server.port}`);
}
