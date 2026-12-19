// ── FEATURE FLAGS ──────────────────────────────────────────
// Runtime switches for features that depend on external infrastructure.

/** Teacher library requires object storage in production, but is always on in dev. */
export function isLibraryEnabled(env: Record<string, string | undefined> = process.env): boolean {
  if (env.NODE_ENV !== "production") return true;
  return (
    Boolean(env.S3_ENDPOINT?.trim()) &&
    Boolean(env.S3_BUCKET?.trim()) &&
    Boolean(env.S3_ACCESS_KEY_ID?.trim()) &&
    Boolean(env.S3_SECRET_ACCESS_KEY?.trim())
  );
}

/** Paths owned by the teacher library (page, APIs, and local blob streaming). */
export function isLibraryPath(pathname: string): boolean {
  return (
    pathname === "/library" ||
    pathname.startsWith("/library/") ||
    pathname === "/api/files" ||
    pathname.startsWith("/api/files/") ||
    pathname === "/files" ||
    pathname.startsWith("/files/")
  );
}
