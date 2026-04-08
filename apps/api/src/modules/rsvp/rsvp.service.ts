import { Injectable } from "@nestjs/common";
import { PrismaClient } from "@prisma/client/extension";
import { notificationQueue } from "../../common/queue/queue";
import { redis } from "../../common/redis";
import { tenantScope } from "../../common/tenant";

const prisma = new PrismaClient();

@Injectable()
export class RsvpService {
  async confirm(code: string, guests: number, tenantId: number) {
    const invitation = await prisma.invitation.findUnique({
      where: {
        code,
        ...tenantScope(tenantId)
      },
    });

    if (!invitation) throw new Error('Invitation not found');

    if (guests > invitation.maxGuests) {
      throw new Error('Guest limit exceeded');
    }

    const result = prisma.invitation.update({
      where: {
        code,
        ...tenantScope(tenantId)
      },
      data: {
        guests,
        status: 'CONFIRMED'
      }
    });

    // notification queue
    await notificationQueue.add('send_whatsapp', {
      type: 'RSVP_CONFIRMED',
      invitationId: result.id,
      guests: result.guests
    });

    // invalidate cache
    await redis.del(`analytics:${invitation.eventId}`);

    return result;
  }
}
