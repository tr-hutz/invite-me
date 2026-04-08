import { Worker } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis(process.env.REDIS_URL);

export const notificationWoker = new Worker(
  'notification',
  async job => {
    switch (job.name) {
      case 'send_whatsapp':
        console.log('Send WA:', job.data);
        break;
      case 'send_email':
        console.log('Send Email:', job.data);
        break;
    }
  },
  { connection },
);