import { networkInterfaces } from "node:os";

import type { NextConfig } from "next";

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
  transpilePackages: ["@tarhino/shared", "@tarhino/ui"],
  reactStrictMode: true,
  allowedDevOrigins: [...ALWAYS_ALLOWED_DEV_HOSTS, ...getLanOrigins()],
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
