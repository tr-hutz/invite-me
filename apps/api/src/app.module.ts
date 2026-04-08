import { Module } from '@nestjs/common';
import { SeatModule } from './modules/seat/seat.module';
import { AuthModule } from './modules/auth/auth.module';
import { RsvpModule } from './modules/rsvp/rsvp.module';
import { CheckinModule } from './modules/checkin/checkin.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';

@Module({
  imports: [AuthModule, AnalyticsModule, CheckinModule, RsvpModule, SeatModule],
})
export class AppModule { }
