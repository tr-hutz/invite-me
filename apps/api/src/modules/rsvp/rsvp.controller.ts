import { Body, Controller, Post } from "@nestjs/common";
import { RsvpService } from "./rsvp.service";

@Controller('rsvp')
export class RsvpController {
  constructor(private readonly service: RsvpService) { }

  @Post('confirm')
  confirm(@Body() body: any) {
    return this.service.confirm(body.code, body.guests);
  }
}
