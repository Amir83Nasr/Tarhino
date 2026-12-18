import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from "@nestjs/common";
import { createPrismaClient, type PrismaClient } from "@tarhino/db";

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private client: PrismaClient | null = null;

  get instance(): PrismaClient {
    if (!this.client) {
      this.client = createPrismaClient();
    }
    return this.client;
  }

  get isConfigured(): boolean {
    return Boolean(process.env.DATABASE_URL);
  }

  async onModuleInit(): Promise<void> {
    if (!this.isConfigured) {
      this.logger.warn(
        "DATABASE_URL is not configured; Prisma connection deferred until database is configured.",
      );
      return;
    }

    try {
      await this.instance.$connect();
      this.logger.log("Connected to PostgreSQL via Prisma.");
    } catch (error) {
      this.logger.warn(
        `Initial database connection failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client) {
      await this.client.$disconnect();
    }
  }

  async checkConnection(): Promise<"connected" | "disconnected" | "unconfigured"> {
    if (!this.isConfigured) {
      return "unconfigured";
    }

    try {
      await this.instance.$queryRaw`SELECT 1`;
      return "connected";
    } catch {
      return "disconnected";
    }
  }
}
