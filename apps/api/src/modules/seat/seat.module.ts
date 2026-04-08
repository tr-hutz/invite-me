import { Module } from '@nestjs/common';
import { SeatService } from './seat.service';
import { SeatController } from './seat.controller';
import { SeatGateway } from './seat.gateway';
import { SeatSubscriber } from './seat.subscriber';

@Module({
  providers: [SeatService, SeatGateway, SeatSubscriber],
  controllers: [SeatController],
})
export class SeatModule { }
