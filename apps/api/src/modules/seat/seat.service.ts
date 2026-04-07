import { Injectable } from '@nestjs/common';
@Injectable()
export class SeatService {
  select() {
    return { ok: true };
  }
}
