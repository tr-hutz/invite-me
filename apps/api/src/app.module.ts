import { Module } from '@nestjs/common';
import { SeatModule } from './modules/seat/seat.module';
import { AuthModule } from './modules/auth/auth.module';
import { RsvpModule } from './modules/rsvp/rsvp.module';
import { CheckinModule } from './modules/checkin/checkin.module';

@Module({
  imports: [AuthModule, CheckinModule, RsvpModule, SeatModule],
})
export class AppModule { }
