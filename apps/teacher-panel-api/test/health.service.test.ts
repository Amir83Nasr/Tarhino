import { describe, expect, it } from "bun:test";

import { HealthService } from "../src/health/health.service";
import type { PrismaService } from "../src/prisma/prisma.service";

describe("HealthService", () => {
  it("returns ok when database is connected", async () => {
    const mockPrisma = {
      checkConnection: async () => "connected" as const,
    } as PrismaService;

    const service = new HealthService(mockPrisma);
    const result = await service.getHealth();

    expect(result.status).toBe("ok");
    expect(result.service).toBe("tarhino-api");
    expect(result.database.status).toBe("connected");
  });

  it("returns degraded when database is disconnected", async () => {
    const mockPrisma = {
      checkConnection: async () => "disconnected" as const,
    } as PrismaService;

    const service = new HealthService(mockPrisma);
    const result = await service.getHealth();

    expect(result.status).toBe("degraded");
    expect(result.database.status).toBe("disconnected");
  });
});
