import { Injectable } from "@nestjs/common";
import { PrismaClient } from "@prisma/client/extension";
import { SeatGateway } from "../seat/seat.gateway";
import { notificationQueue } from "../../common/queue/queue";
import { redis } from "../../common/redis";
import { tenantScope } from "../../common/tenant";

const prisma = new PrismaClient();

@Injectable()
export class CheckinService {
  constructor(private readonly gateway: SeatGateway) { }

  async checkin(code: string, tenantId: number) {
    // get invitation + seats
    const invitation = await prisma.invitation.findUnique({
      where: {
        code,
        ...tenantScope(tenantId)
      },
      include: { seats: true },
    })

    if (!invitation) {
      throw new Error('Invalid invitation');
    }

    if (invitation.status === 'CHECKED_IN') {
      throw new Error('Already checked in');
    }

    if (invitation.status !== 'CONFIRMED') {
      throw new Error('Not confirmed');
    }

    // update seats
    await prisma.seat.updateMany({
      where: { invitationId: invitation.id },
      data: { status: 'OCCUPIED' },
    });

    // update invitation
    const updated = prisma.invitation.update({
      where: { code },
      data: {
        status: 'CHECKED_IN',
      }
    });

    // realtime broadcast
    for (const seat of invitation.seats) {
      this.gateway.broadcastSeatUpdate(invitation.eventId, {
        code: seat.code,
        status: 'OCCUPIED',
        invitation: invitation.id,
      });
    }

    // broadcast summary check-in
    this.gateway.broadcastSeatUpdate(invitation.eventId, {
      invitationId: invitation.id,
      status: 'CHECKED_IN'
    });

    // send notification
    await notificationQueue.add('send_whatsapp', {
      type: 'CHECKED_IN',
      invitationId: invitation.id
    });

    // send analytic
    this.gateway.server.emit(`analytics:update:${invitation.eventId}`, {
      type: 'CHECKIN'
    });

    // invalidate cache
    await redis.del(`analytics:${invitation.eventId}`);

    return updated;
  }
}
