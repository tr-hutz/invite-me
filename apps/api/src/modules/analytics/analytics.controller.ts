import { Controller, Get, Param, Req } from "@nestjs/common";
import { AnalyticsService } from "./analytics.service";

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly service: AnalyticsService) { }

  @Get(':eventId')
  getStats(@Param('eventId') eventId: string, @Req() req: any) {
    const tenantId = req.user.tenantId;
    return this.service.getEventStats(Number(eventId), tenantId);
  }
}