import { describe, expect, it } from "bun:test";

import {
  createSessionToken,
  getAuthConfig,
  hashPassword,
  isPublicPath,
  verifyConfiguredPassword,
  verifyPassword,
  verifyPlainPassword,
  verifySessionToken,
} from "./auth";

describe("password hashing", () => {
  it("verifies the original password and rejects others", async () => {
    const hash = await hashPassword("secret-pass");
    expect(hash.startsWith("pbkdf2$")).toBe(true);
    expect(await verifyPassword("secret-pass", hash)).toBe(true);
    expect(await verifyPassword("wrong-pass", hash)).toBe(false);
  });

  it("rejects malformed stored hashes", async () => {
    expect(await verifyPassword("secret-pass", "not-a-hash")).toBe(false);
    expect(await verifyPassword("secret-pass", "pbkdf2$abc$salt$hash")).toBe(false);
  });
});

describe("plain password config", () => {
  it("accepts the configured APP_PASSWORD and rejects others", async () => {
    const config = await getAuthConfig({ APP_PASSWORD: "plain-pass" });
    expect(config.secret).not.toBe("");
    expect(await verifyConfiguredPassword("plain-pass", config)).toBe(true);
    expect(await verifyConfiguredPassword("wrong-pass", config)).toBe(false);
    expect(await verifyPlainPassword("plain-pass", "plain-pass")).toBe(true);
  });

  it("prefers APP_PASSWORD over APP_PASSWORD_HASH and supports the legacy hash alone", async () => {
    const hash = await hashPassword("hashed-pass");
    const both = await getAuthConfig({ APP_PASSWORD: "plain-pass", APP_PASSWORD_HASH: hash });
    expect(await verifyConfiguredPassword("plain-pass", both)).toBe(true);
    expect(await verifyConfiguredPassword("hashed-pass", both)).toBe(false);

    const legacy = await getAuthConfig({ APP_PASSWORD_HASH: hash });
    expect(await verifyConfiguredPassword("hashed-pass", legacy)).toBe(true);
    expect(legacy.secret).not.toBe("");
  });

  it("uses an explicit AUTH_SECRET and returns an empty secret when nothing is configured", async () => {
    const config = await getAuthConfig({ APP_PASSWORD: "plain-pass", AUTH_SECRET: "fixed-secret" });
    expect(config.secret).toBe("fixed-secret");
    const empty = await getAuthConfig({});
    expect(empty.secret).toBe("");
    expect(await verifyConfiguredPassword("anything", empty)).toBe(false);
  });
});

describe("session tokens", () => {
  const secret = "test-secret";

  it("accepts a valid unexpired token", async () => {
    const token = await createSessionToken(secret, 3600);
    expect(await verifySessionToken(token, secret)).toBe(true);
  });

  it("rejects expired, tampered, and wrong-secret tokens", async () => {
    const now = 1_750_000_000_000;
    const token = await createSessionToken(secret, 60, now);
    expect(await verifySessionToken(token, secret, now + 120_000)).toBe(false);
    expect(await verifySessionToken(`${token}x`, secret, now)).toBe(false);
    expect(await verifySessionToken(token, "other-secret", now)).toBe(false);
    expect(await verifySessionToken("garbage", secret, now)).toBe(false);
  });
});

describe("isPublicPath", () => {
  it("allows login, auth API, and static PWA assets", () => {
    expect(isPublicPath("/")).toBe(true);
    expect(isPublicPath("/login")).toBe(true);
    expect(isPublicPath("/api/auth/login")).toBe(true);
    expect(isPublicPath("/manifest.webmanifest")).toBe(true);
    expect(isPublicPath("/sw.js")).toBe(true);
    expect(isPublicPath("/icons/icon-192.png")).toBe(true);
    expect(isPublicPath("/_next/static/chunk.js")).toBe(true);
  });

  it("protects app pages and data APIs", () => {
    expect(isPublicPath("/class")).toBe(false);
    expect(isPublicPath("/planner")).toBe(false);
    expect(isPublicPath("/library")).toBe(false);
    expect(isPublicPath("/api/files")).toBe(false);
    expect(isPublicPath("/api/backup")).toBe(false);
    expect(isPublicPath("/files/abc")).toBe(false);
    expect(isPublicPath("/api/auth/logout")).toBe(false);
  });
});
