import { Injectable } from "@nestjs/common";
import { PrismaClient } from "@prisma/client/extension";

const prisma = new PrismaClient();

@Injectable()
export class CheckinService {
  async checkin(code: string) {
    const invitation = await prisma.invitation.findUnique({
      where: { code },
      include: { seats: true },
    })

    if (!invitation) throw new Error('Invalid invitation');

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

    return prisma.invitation.update({
      where: { code },
      data: {
        status: 'CHECKED_IN',
      }
    });
  }
}
