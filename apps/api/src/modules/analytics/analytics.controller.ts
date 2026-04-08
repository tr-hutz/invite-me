import { Controller, Get, Param } from "@nestjs/common";
import { AnalyticsService } from "./analytics.service";

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly service: AnalyticsService) { }

  @Get(':eventId')
  getStats(@Param('eventId') eventId: string) {
    return this.service.getEventStats(eventId);
  }
}