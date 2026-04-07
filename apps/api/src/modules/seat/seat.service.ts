import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { acquireLock, releaseLock } from '../../common/lock.service';

const prisma = new PrismaClient();

@Injectable()
export class SeatService {
  async selectSeat(eventId: number, code: string, invitationId: number) {
    const lockKey = `seat:${eventId}:${code}`;

    // acquire lock + get unique value
    const locked = await acquireLock(lockKey, 5000);
    if (!locked) {
      throw new Error('Seat is being selected by another user');
    }

    try {
      const result = await prisma.seat.updateMany({
        where: {
          eventId,
          code,
          status: 'AVAILABLE',
        },
        data: {
          status: 'RESERVED',
          invitationId,
          reservedUntil: new Date(Date.now() + 5 * 60 * 1000),
        },
      });

      if (result.count === 0) {
        throw new Error('Seat already taken');
      }

      return { success: true };
    } finally {
      await releaseLock(lockKey, locked);
    }
  }
}
