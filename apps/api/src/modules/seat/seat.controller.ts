import { Body, Controller, Post, Req } from '@nestjs/common';
import { SeatService } from './seat.service';

@Controller('seat')
export class SeatController {
  constructor(private readonly service: SeatService) { }

  @Post('select')
  select(@Body() body: any, @Req() req: any) {
    return this.service.selectSeat(body.eventId, body.code, body.invitationId, req.user.tenantId);
  }
}
