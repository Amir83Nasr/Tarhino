import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import type { HealthCheckResponse } from "@tarhino/shared";

import { HealthService } from "./health.service";

@ApiTags("health")
@Controller("health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: "Service and database health status" })
  @ApiOkResponse({ description: "Current API health status" })
  getHealth(): Promise<HealthCheckResponse> {
    return this.healthService.getHealth();
  }
}
