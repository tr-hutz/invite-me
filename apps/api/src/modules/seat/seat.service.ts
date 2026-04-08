import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { acquireLock, releaseLock } from '../../common/lock.service';
import { SeatGateway } from './seat.gateway';
import { notificationQueue, seatQueue } from '../../common/queue/queue';
import { redis } from '../../common/redis';
import { tenantScope } from '../../common/tenant';

const prisma = new PrismaClient();

@Injectable()
export class SeatService {
  constructor(private readonly gateway: SeatGateway) { }

  async selectSeat(eventId: number, code: string, invitationId: number, tenantId: number) {
    const lockKey = `seat:${eventId}:${code}`;

    // check invitation confirmation
    const invitation = await prisma.invitation.findFirst({
      where: {
        id: invitationId,
        eventId,
        ...tenantScope(tenantId)
      }
    });

    if (!invitation || invitation.status !== 'CONFIRMED') {
      throw new Error('Please RSVP first');
    }

    // acquire distributed lock + get unique value
    const locked = await acquireLock(lockKey, 5000);
    if (!locked) {
      throw new Error('Seat is being selected by another user');
    }

    // check limit
    const currentSeats = await prisma.seat.count({
      where: {
        invitationId,
        ...tenantScope(tenantId)
      }
    });
    if (currentSeats >= (invitation.guests ?? 0)) {
      throw new Error('Seat limit exceeded');
    }

    // update seat
    try {
      const result = await prisma.seat.updateMany({
        where: {
          eventId,
          code,
          status: 'AVAILABLE',
          ...tenantScope(tenantId)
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

      // realtime broadcast
      this.gateway.broadcastSeatUpdate(eventId, {
        code,
        status: 'RESERVED',
        invitationId,
      });

      // queue: seat event
      await seatQueue.add('seat_reserved', {
        eventId,
        code,
        invitationId
      });

      // queue delay: auto release seat (replace setInterval)
      await seatQueue.add('release_seat',
        { eventId, code },
        { delay: 5 * 60 * 1000, } // 5 minutes
      );

      // queue: notification
      await notificationQueue.add('send_whatsapp', {
        type: 'SEAT_RESERVED',
        eventId,
        code,
        invitationId
      });

      // send analytic
      this.gateway.server.emit(`analytics:update:${eventId}`, {
        type: 'SEAT_RESERVED'
      });

      // invalidate cache
      await redis.del(`analytics:${eventId}`);

      return { success: true };
    } finally {
      // safe release lock
      await releaseLock(lockKey, locked);
    }
  }
}
