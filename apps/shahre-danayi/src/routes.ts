// ── ROUTE PATHS ────────────────────────────────────────────
// Shared path definitions used by the client router, static server,
// client build, and service worker. Paths are relative to the app root,
// so the same rules work at `/` and on GitHub Pages subpaths.

export const INDEX_PATH = "/index.html";
export const HUB_PATH = "/";
export const WORLD_PATH = "/world/";
export const LEGACY_WORLD_PATH = "/world.html";

// Matches canonical `/world/` plus legacy `/world` and `/world.html`,
// including when mounted under a base path such as `/tarhino/...`.
export const WORLD_PATH_PATTERN = /\/world(?:\.html)?\/?$/;
export const WORLD_PATH_PATTERN_SOURCE = WORLD_PATH_PATTERN.source;

export function isWorldPathname(pathname: string): boolean {
  return WORLD_PATH_PATTERN.test(pathname);
}

export function isHubPathname(pathname: string): boolean {
  return pathname === HUB_PATH || pathname.endsWith(INDEX_PATH);
}
