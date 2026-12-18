export interface AppEnv {
  nodeEnv: "development" | "production" | "test";
  port: number;
  corsOrigin: string[];
  databaseUrl?: string;
}

export function loadEnv(): AppEnv {
  const rawNodeEnv = process.env.NODE_ENV ?? "development";
  const nodeEnv = rawNodeEnv === "production" || rawNodeEnv === "test" ? rawNodeEnv : "development";

  const rawPort = Number(process.env.API_PORT ?? process.env.PORT ?? 4000);
  const port = Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 4000;

  const corsOrigin = (process.env.CORS_ORIGIN ?? "http://localhost:3001")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    nodeEnv,
    port,
    corsOrigin,
    databaseUrl: process.env.DATABASE_URL,
  };
}
