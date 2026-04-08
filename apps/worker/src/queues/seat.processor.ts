import { PrismaClient } from "@prisma/client/extension";
import { Worker } from "bullmq";
import IORedis from 'ioredis';

const prisma = new PrismaClient();
const connection = new IORedis(process.env.REDIS_URL);

export const seatWorker = new Worker(
  'seat',
  async job => {
    switch (job.name) {
      case 'seat_reserved':
        console.log('Seat reserved:', job.data);
        break;
      case 'release_seat':
        await prisma.seat.updateMany({
          where: {
            eventId: job.data.eventId,
            code: job.data.code,
            status: 'RESERVED'
          },
          data: {
            status: 'AVAILABLE',
            invitationId: null,
            reservedUntil: null,
          }
        })
        break;
    }
  },
  { connection, concurrency: 50 },
);