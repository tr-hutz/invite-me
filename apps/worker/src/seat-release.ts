import { PrismaClient } from '@prisma/client';
import Redis from 'ioredis';

const prisma = new PrismaClient();
const redis = new Redis();

setInterval(async () => {
  // get expired seat
  const expiredSeats = await prisma.seat.findMany({
    where: {
      status: 'RESERVED',
      reseveredUntil: {
        lt: new Date(),
      },
    },
  });
  if (expiredSeats.length === 0) return;

  // update db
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

  // realtime publish
  for (const seat of expiredSeats) {
    await redis.publish(
      'seat_release',
      JSON.stringify({
        evenId: seat.eventId,
        code: seat.code
      }),
    );
  }

  console.log(`Released ${expiredSeats.length} seats`);
}, 30000);
