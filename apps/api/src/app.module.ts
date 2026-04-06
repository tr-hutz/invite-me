
import { Module } from '@nestjs/common';
import { SeatModule } from './modules/seat/seat.module';
import { AuthModule } from './modules/auth/auth.module';

@Module({
  imports: [AuthModule, SeatModule]
})
export class AppModule {}
