import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

setInterval(async () => {
  await prisma.seat.updateMany({
    where: {
      status: 'RESERVED',
      reservedUntil: {
        lt: new Date(),
      },
    },
    data: {
      status: 'AVAILABLE',
      invitationId: null,
      reservedUntil: null,
    },
  });

  console.log('Expired seats released');
}, 30000);
