import { Body, Controller, Post } from "@nestjs/common";
import { CheckinService } from "./checkin.service";

@Controller('checkin')
export class CheckinController {
  constructor(private readonly service: CheckinService) { }

  @Post()
  checkin(@Body() body: any) {
    return this.service.checkin(body.code);
  }
}