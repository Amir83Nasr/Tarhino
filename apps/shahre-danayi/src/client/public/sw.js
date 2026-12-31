// ── OFFLINE SERVICE WORKER ─────────────────────────────────
// Precaches the complete static game bundle (HTML, JS, CSS, fonts, icons,
// manifest, audio) so Shahr Danayi works fully offline after the first load.
// Relative paths keep this working both at `/` and on GitHub Pages subpaths.

const CACHE_PREFIX = "shahre-danayi-";
const CACHE_NAME = `${CACHE_PREFIX}__CACHE_VERSION__`;
const PRECACHE_ASSETS = __PRECACHE_ASSETS__;
const WORLD_PATH_PATTERN = new RegExp(__WORLD_PATH_PATTERN__);

function resolveUrl(relativePath) {
  return new URL(relativePath, self.registration.scope).href;
}

function buildRangeResponse(response, rangeHeader) {
  return response.arrayBuffer().then((buffer) => {
    const size = buffer.byteLength;
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
    if (!match) return response;

    const startText = match[1] ?? "";
    const endText = match[2] ?? "";
    const start = startText === "" ? Math.max(size - Number(endText), 0) : Number(startText);
    const end = startText === "" || endText === "" ? size - 1 : Math.min(Number(endText), size - 1);

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      start > end ||
      start >= size
    ) {
      return new Response(null, {
        status: 416,
        headers: { "content-range": `bytes */${size}` },
      });
    }

    const headers = new Headers(response.headers);
    headers.set("content-range", `bytes ${start}-${end}/${size}`);
    headers.set("content-length", String(end - start + 1));
    headers.set("accept-ranges", "bytes");

    return new Response(buffer.slice(start, end + 1), {
      status: 206,
      statusText: "Partial Content",
      headers,
    });
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.all(
        PRECACHE_ASSETS.map(async (asset) => {
          const url = resolveUrl(asset);
          try {
            const response = await fetch(url, { cache: "reload" });
            if (response.ok) {
              await cache.put(url, response);
            }
          } catch {
            // A single transient asset failure must not block installation.
          }
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache sw.js itself so browsers always check for updates.
  if (url.pathname.endsWith("/sw.js")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const response = await fetch(request);
          if (response.ok) {
            await cache.put(url.href, response.clone());
          }
          return response;
        } catch {
          const indexUrl = resolveUrl("./index.html");
          const worldUrl = resolveUrl("./world/index.html");
          const fallbackUrl = WORLD_PATH_PATTERN.test(url.pathname) ? worldUrl : indexUrl;
          const cached =
            (await cache.match(url.href)) ??
            (await cache.match(fallbackUrl)) ??
            (await cache.match(indexUrl)) ??
            (await cache.match(resolveUrl("./")));
          if (cached) return cached;
          return new Response("این صفحه آفلاین در دسترس نیست.", {
            status: 503,
            headers: { "content-type": "text/plain; charset=utf-8" },
          });
        }
      })(),
    );
    return;
  }

  // Cache-first for static assets (versioned per build via CACHE_NAME).
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const rangeHeader = request.headers.get("range");
      const cached = await cache.match(url.href);
      if (cached) {
        return rangeHeader ? buildRangeResponse(cached, rangeHeader) : cached;
      }

      try {
        const response = await fetch(request);
        if (response.ok && response.status === 200) {
          await cache.put(url.href, response.clone());
        }
        return response;
      } catch {
        return new Response("", { status: 504 });
      }
    })(),
  );
});
