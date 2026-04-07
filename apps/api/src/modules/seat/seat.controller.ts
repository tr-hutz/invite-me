import { Body, Controller, Post } from '@nestjs/common';
import { SeatService } from './seat.service';

@Controller('seat')
export class SeatController {
  constructor(private readonly service: SeatService) {}

  @Post('select')
  select(@Body() body: any) {
    return this.service.selectSeat(body.eventId, body.code, body.invitationId);
  }
}
