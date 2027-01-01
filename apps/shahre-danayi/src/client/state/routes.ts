// ── CLIENT ROUTES ──────────────────────────────────────────
// Single source of truth for route parsing and URL builders. Generated
// links are always based on the app root, so they stay clean (`/`,
// `/world/`) and work on both the Bun server and static subpath hosts.

import { isWorldPathname, WORLD_PATH } from "../../routes";
import {
  getWorldSubject,
  type Grade,
  isGrade,
  isSubject,
  isWorldKey,
  normalizeSubject,
  normalizeWorldKey,
  type Subject,
  type WorldKey,
  WORLDS,
} from "../game/worlds";

export type Route =
  | { page: "hub"; grade?: Grade; subject?: Subject }
  | { page: "world"; worldKey: WorldKey; grade: Grade; subject: Subject };

export const APP_BASE_URL = new URL(".", import.meta.url);

function buildQuery(params: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `?${query}` : "";
}

export function createRouteUrls(baseUrl: URL) {
  return {
    hub(grade?: Grade, subject?: Subject): string {
      return new URL(`./${buildQuery({ grade, subject })}`, baseUrl).href;
    },
    world(worldKey: WorldKey, grade?: Grade): string {
      return new URL(`${WORLD_PATH.slice(1)}${buildQuery({ world: worldKey, grade })}`, baseUrl)
        .href;
    },
    asset(path: string): string {
      return new URL(path, baseUrl).href;
    },
  };
}

const appUrls = createRouteUrls(APP_BASE_URL);

export function hubHref(grade?: Grade, subject?: Subject): string {
  return appUrls.hub(grade, subject);
}

export function worldHref(worldKey: WorldKey, grade?: Grade): string {
  return appUrls.world(worldKey, grade);
}

export function assetUrl(path: string): string {
  return appUrls.asset(path);
}

export function parseRoute(url: URL): Route {
  const gradeParam = url.searchParams.get("grade");
  const subjectParam = url.searchParams.get("subject");
  const explicitGrade = isGrade(gradeParam) ? gradeParam : undefined;
  const explicitSubject = isSubject(subjectParam) ? subjectParam : undefined;
  if (isWorldPathname(url.pathname)) {
    const worldParam = url.searchParams.get("world");
    if (isWorldKey(worldParam)) {
      return {
        page: "world",
        worldKey: worldParam,
        grade: WORLDS[worldParam].grade,
        subject: getWorldSubject(worldParam),
      };
    }
    const grade = explicitGrade ?? "3";
    const subject = normalizeSubject(explicitSubject, grade);
    const worldKey = normalizeWorldKey(worldParam, grade, subject);
    return { page: "world", worldKey, grade, subject };
  }
  const hubRoute: Route = { page: "hub" };
  if (explicitGrade) hubRoute.grade = explicitGrade;
  if (explicitSubject) hubRoute.subject = explicitSubject;
  return hubRoute;
}

/**
 * Returns the canonical URL for a route: `/` for hub routes and
 * `/world/` for world routes, preserving query and hash. Legacy
 * `index.html` / `world.html` and unknown paths are normalized.
 */
export function canonicalRouteUrl(url: URL, baseUrl: URL = APP_BASE_URL): URL {
  const canonical = new URL(url.href);
  if (canonical.origin !== baseUrl.origin) return canonical;

  const basePath = baseUrl.pathname.endsWith("/") ? baseUrl.pathname : `${baseUrl.pathname}/`;
  const relative = canonical.pathname.startsWith(basePath)
    ? `/${canonical.pathname.slice(basePath.length)}`
    : "";
  canonical.pathname = relative && isWorldPathname(relative) ? `${basePath}world/` : basePath;
  return canonical;
}
