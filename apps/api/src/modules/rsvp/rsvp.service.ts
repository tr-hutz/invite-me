import { Injectable } from "@nestjs/common";
import { PrismaClient } from "@prisma/client/extension";

const prisma = new PrismaClient();

@Injectable()
export class RsvpService {
  async confirm(code: string, guests: number) {
    const invitation = await prisma.invitation.findUnique({
      where: { code },
    });

    if (!invitation) throw new Error('Invitation not found');

    if (guests > invitation.maxGuests) {
      throw new Error('Guest limit exceeded');
    }

    return prisma.invitation.update({
      where: { code },
      data: {
        guests,
        status: 'CONFIRMED'
      }
    });
  }
}
