import { Module } from '@nestjs/common';
import { SeatModule } from './modules/seat/seat.module';

@Module({
  imports: [SeatModule],
})
export class AppModule {}
