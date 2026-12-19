import { describe, expect, test } from "bun:test";

import { isLibraryEnabled, isLibraryPath } from "./features";

const S3_ENV = {
  S3_ENDPOINT: "https://s3.example.com",
  S3_BUCKET: "tarhino",
  S3_ACCESS_KEY_ID: "key",
  S3_SECRET_ACCESS_KEY: "secret",
};

describe("isLibraryEnabled", () => {
  test("is always enabled in dev", () => {
    expect(isLibraryEnabled({ NODE_ENV: "development" })).toBe(true);
    expect(isLibraryEnabled({})).toBe(true);
  });

  test("is enabled in production when object storage is configured", () => {
    expect(isLibraryEnabled({ NODE_ENV: "production", ...S3_ENV })).toBe(true);
  });

  test("is disabled in production when any S3 variable is missing", () => {
    expect(isLibraryEnabled({ NODE_ENV: "production" })).toBe(false);
    for (const key of Object.keys(S3_ENV)) {
      const env: Record<string, string | undefined> = { NODE_ENV: "production", ...S3_ENV };
      delete env[key];
      expect(isLibraryEnabled(env)).toBe(false);
      expect(isLibraryEnabled({ NODE_ENV: "production", ...S3_ENV, [key]: "  " })).toBe(false);
    }
  });
});

describe("isLibraryPath", () => {
  test("matches library page, APIs, and local files", () => {
    expect(isLibraryPath("/library")).toBe(true);
    expect(isLibraryPath("/library/")).toBe(true);
    expect(isLibraryPath("/library/app.js")).toBe(true);
    expect(isLibraryPath("/api/files")).toBe(true);
    expect(isLibraryPath("/api/files/presign")).toBe(true);
    expect(isLibraryPath("/api/files/upload")).toBe(true);
    expect(isLibraryPath("/api/files/abc")).toBe(true);
    expect(isLibraryPath("/files/abc")).toBe(true);
  });

  test("does not match other routes", () => {
    expect(isLibraryPath("/")).toBe(false);
    expect(isLibraryPath("/class")).toBe(false);
    expect(isLibraryPath("/planner")).toBe(false);
    expect(isLibraryPath("/libraries")).toBe(false);
    expect(isLibraryPath("/api/teacher-data")).toBe(false);
  });
});
