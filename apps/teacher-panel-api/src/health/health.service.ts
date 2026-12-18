import { Injectable } from "@nestjs/common";
import { createHealthResponse, type HealthCheckResponse } from "@tarhino/shared";

import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async getHealth(): Promise<HealthCheckResponse> {
    const dbStatus = await this.prisma.checkConnection();

    return createHealthResponse({
      status: dbStatus === "disconnected" ? "degraded" : "ok",
      service: "tarhino-api",
      version: "0.1.0",
      uptimeSeconds: Math.floor(process.uptime()),
      database: {
        status: dbStatus,
      },
    });
  }
}
