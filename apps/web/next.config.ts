import { existsSync, readFileSync } from "node:fs";
import { networkInterfaces } from "node:os";
import { resolve } from "node:path";

import type { NextConfig } from "next";

// Load the repository-root .env so local `next dev` / `next start` (run from
// apps/web) sees the same variables as the other scripts. Existing process
// env vars always win.
function loadRootEnv(): void {
  const envPath = resolve(process.cwd(), "../../.env");
  if (!existsSync(envPath)) return;
  for (const rawLine of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const equals = line.indexOf("=");
    if (equals <= 0) continue;
    const key = line.slice(0, equals).trim();
    let value = line.slice(equals + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadRootEnv();

// Next.js blocks dev assets (including the HMR WebSocket) from hosts other than
// the hostname it was started with. Allow loopback, mDNS (.local) and this
// machine's LAN IPv4 addresses so browsers and phones on the same network
// always receive hot updates.
const ALWAYS_ALLOWED_DEV_HOSTS = ["127.0.0.1", "[::1]", "*.local"];

function getLanOrigins(): string[] {
  return Object.values(networkInterfaces())
    .flatMap((entries) => entries ?? [])
    .filter((entry) => entry.family === "IPv4" && !entry.internal)
    .map((entry) => entry.address);
}

const nextConfig: NextConfig = {
  transpilePackages: ["@tarhino/db", "@tarhino/shared", "@tarhino/ui"],
  reactStrictMode: true,
  allowedDevOrigins: [...ALWAYS_ALLOWED_DEV_HOSTS, ...getLanOrigins()],
};

export default nextConfig;
