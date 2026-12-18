// ── AUTH CORE ──────────────────────────────────────────────
// Runtime-neutral helpers (Web Crypto only) shared by the proxy, route
// handlers, and tests: password hashing, session token signing, path rules.

export const SESSION_COOKIE = "tarhino_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

const PASSWORD_ITERATIONS = 210_000;

const encoder = new TextEncoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) {
    diff |= (a[index] ?? 0) ^ (b[index] ?? 0);
  }
  return diff === 0;
}

async function pbkdf2(password: string, salt: Uint8Array, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: toArrayBuffer(salt),
      iterations,
    },
    key,
    256,
  );
  return new Uint8Array(bits);
}

export interface AuthConfig {
  /** Plain shared password from `APP_PASSWORD` (preferred). */
  password?: string;
  /** Legacy PBKDF2 hash from `APP_PASSWORD_HASH`. */
  passwordHash?: string;
  /** Session signing secret; derived from the password when `AUTH_SECRET` is unset. */
  secret: string;
}

async function sha256(value: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return new Uint8Array(digest);
}

/** Constant-time comparison of a plain password against the configured value. */
export async function verifyPlainPassword(password: string, expected: string): Promise<boolean> {
  if (!password || !expected) return false;
  const [actual, wanted] = await Promise.all([sha256(password), sha256(expected)]);
  return timingSafeEqual(actual, wanted);
}

/** Reads login/session configuration from the environment. */
export async function getAuthConfig(
  env: Record<string, string | undefined> = process.env,
): Promise<AuthConfig> {
  const password = env.APP_PASSWORD?.trim() || undefined;
  const passwordHash = env.APP_PASSWORD_HASH?.trim() || undefined;
  const configuredSecret = env.AUTH_SECRET?.trim();
  if (!password && !passwordHash) {
    return { password, passwordHash, secret: configuredSecret ?? "" };
  }
  const secret =
    configuredSecret || bytesToBase64Url(await sha256(`tarhino-auth:${password ?? passwordHash}`));
  return { password, passwordHash, secret };
}

export async function verifyConfiguredPassword(
  password: string,
  config: AuthConfig,
): Promise<boolean> {
  if (config.password) return verifyPlainPassword(password, config.password);
  if (config.passwordHash) return verifyPassword(password, config.passwordHash);
  return false;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, PASSWORD_ITERATIONS);
  return `pbkdf2$${PASSWORD_ITERATIONS}$${bytesToBase64Url(salt)}$${bytesToBase64Url(hash)}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number.parseInt(parts[1] ?? "", 10);
  if (!Number.isFinite(iterations) || iterations <= 0) return false;
  try {
    const salt = base64UrlToBytes(parts[2] ?? "");
    const expected = base64UrlToBytes(parts[3] ?? "");
    const actual = await pbkdf2(password, salt, iterations);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

async function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function sign(data: string, secret: string): Promise<string> {
  const key = await hmacKey(secret);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return bytesToBase64Url(new Uint8Array(signature));
}

export async function createSessionToken(
  secret: string,
  ttlSeconds: number = SESSION_TTL_SECONDS,
  now: number = Date.now(),
): Promise<string> {
  const payload = {
    iat: Math.floor(now / 1000),
    exp: Math.floor(now / 1000) + ttlSeconds,
    nonce: bytesToBase64Url(crypto.getRandomValues(new Uint8Array(16))),
  };
  const body = bytesToBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await sign(`v1.${body}`, secret);
  return `${body}.${signature}`;
}

export async function verifySessionToken(
  token: string,
  secret: string,
  now: number = Date.now(),
): Promise<boolean> {
  const [body, signature] = token.split(".");
  if (!body || !signature) return false;
  const expected = await sign(`v1.${body}`, secret);
  if (!timingSafeEqual(encoder.encode(expected), encoder.encode(signature))) return false;
  try {
    const payload = JSON.parse(new TextDecoder().decode(base64UrlToBytes(body))) as {
      exp?: unknown;
    };
    return typeof payload.exp === "number" && payload.exp > Math.floor(now / 1000);
  } catch {
    return false;
  }
}

const PUBLIC_EXACT_PATHS = new Set([
  "/",
  "/login",
  "/manifest.webmanifest",
  "/sw.js",
  "/favicon.ico",
  "/robots.txt",
  "/api/auth/login",
]);

const PUBLIC_PREFIXES = ["/_next/", "/icons/", "/fonts/"];

export function isPublicPath(pathname: string): boolean {
  return (
    PUBLIC_EXACT_PATHS.has(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  );
}
